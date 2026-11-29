import React, { useEffect, useMemo, useState } from "react";
import { createExam, getExamById, editExamById, getAllQuestionBanks, getExamQuestionBankCourses } from "../../../services/OrgAdminService";
import { useAuth } from "../../../context/AuthContext";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import searchIcon from "../../../assets/search.svg";
import SearchableSelect from "../../common-components/SearchableSelect";
import { getWordCount } from "../../../utils/textUtils";

function ExamCreationPage() {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams(); // for /:eid/edit fallback

  // if navigated from ExamPage
  const navExam = location.state?.exam || null;
  const navMode = location.state?.mode || "create";
  const navExamId = location.state?.examId || null;

  // edit detection (either via state or param route)
  const eidFromParam = params?.eid ? Number(params.eid) : null;
  const isEdit = navMode === "edit" || Boolean(eidFromParam);

  const [loading, setLoading] = useState(true);

  const [courses, setCourses] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([""]);
  const [fetchedQuestionBanks, setFetchedQuestionBanks] = useState([]);
  const [selectedQuestionBankIds, setSelectedQuestionBankIds] = useState([]);
  const [bankSearchQuery, setBankSearchQuery] = useState("");

  const displayedQuestionBanks = useMemo(() => {
    if (!bankSearchQuery.trim()) return fetchedQuestionBanks;
    return fetchedQuestionBanks.filter(
      (bank) =>
        bank.name?.toLowerCase().includes(bankSearchQuery.toLowerCase()) ||
        bank.description?.toLowerCase().includes(bankSearchQuery.toLowerCase())
    );
  }, [fetchedQuestionBanks, bankSearchQuery]);

  const handleQuestionBankToggle = (bank, isChecked) => {
    if (isChecked) {
      setSelectedQuestionBankIds((prev) => {
        if (prev.includes(bank.id)) return prev;
        return [...prev, bank.id];
      });

      setSelectedQuestions((prev) => {
        const newQuestions = [...prev];
        if (bank.questions) {
          bank.questions.forEach((q) => {
            if (!newQuestions.some((sq) => sq.questionId === q.id)) {
              newQuestions.push({
                questionId: q.id,
                marks: Number(q.marks || 1),
                questionOrder: newQuestions.length + 1,
              });
            }
          });
        }
        return resequence(newQuestions);
      });
    } else {
      setSelectedQuestionBankIds((prev) => prev.filter((id) => id !== bank.id));

      if (bank.questions) {
        const questionIdsToRemove = bank.questions.map((q) => q.id);
        setSelectedQuestions((prev) =>
          resequence(prev.filter((sq) => !questionIdsToRemove.includes(sq.questionId)))
        );
      }
    }
  };

  const [examData, setExamData] = useState({
    title: "",
    description: "",
    instructions: "",
    type: "DAILY_TEST",
    examMode: "SCHEDULED",
    visibility: "PUBLIC",
    totalMarks: 0,
    passingPercentage: 40,
    allowTabSwitching: false,
    tabSwitchLimit: 3,
    proctoringEnabled: false,
    showReportsToStudent: false,
    startTime: "",
    endTime: "",
    dueDateTime: "",
    durationMinutes: 60,
    maxAttempts: 1,
    allowReattempt: false,
    createdBy: auth.organizationId,
    courseId: "",
    xp: 100,
  });

  // [{ questionId, marks, questionOrder }]
  const [selectedQuestions, setSelectedQuestions] = useState([]);

  // ---------- helpers ----------
  const setField = (name, value) =>
    setExamData((prev) => ({ ...prev, [name]: value }));

  const handleExamDataChange = (e) => {
    // event or synthetic
    const { name, value, type, checked } = e.target || {};
    setField(name, type === "checkbox" ? checked : value);
  };

  const setBoolean = (name, value) => setField(name, !!value);

  // Keep questionOrder compact after any change
  const resequence = (arr) =>
    arr
      .slice()
      .sort((a, b) => (a.questionOrder || 0) - (b.questionOrder || 0))
      .map((q, idx) => ({ ...q, questionOrder: idx + 1 }));

  // ---------- prefill for EDIT ----------
  const formatDateTimeLocal = (dateStr) => {
    if (!dateStr) return "";
    return dateStr.substring(0, 16);
  };

  const prefillFromExam = (exam) => {
    if (!exam) return;

    setExamData({
      title: exam.title || "",
      description: exam.description || "",
      instructions: exam.instructions || "",
      type: exam.type || "DAILY_TEST",
      examMode: exam.examMode || "SCHEDULED",
      visibility: exam.visibility || "PUBLIC",
      totalMarks: Number(exam.totalMarks || 0),
      passingPercentage: Number(exam.passingPercentage ?? 40),
      allowTabSwitching: !!exam.allowTabSwitching,
      tabSwitchLimit: Number(exam.tabSwitchLimit ?? 3),
      proctoringEnabled: !!exam.proctoringEnabled,
      showReportsToStudent: !!exam.showReportsToStudent,
      startTime: formatDateTimeLocal(exam.startTime),
      endTime: formatDateTimeLocal(exam.endTime),
      dueDateTime: formatDateTimeLocal(exam.dueDateTime),
      durationMinutes: Number(exam.durationMinutes || 60),
      maxAttempts: Number(exam.maxAttempts || 1),
      allowReattempt: !!exam.allowReattempt,
      createdBy: exam.createdBy ?? auth.organizationId,
      courseId: exam.courseId || "",
      xp: Number(exam.xp ?? 100),
    });

    if (exam.courseId) {
      setSelectedCourses([exam.courseId]);
    }

    const sq =
      (exam.questions || []).map((q, idx) => ({
        // tolerate different shapes
        questionId: q.questionId ?? q.id ?? q.question?.id,
        marks: Number(q.marks ?? q.score ?? 0),
        questionOrder: Number(q.questionOrder ?? idx + 1),
      })) || [];

    setSelectedQuestions(resequence(sq));
  };

  const loadForEditIfNeeded = async () => {
    try {
      if (navExam) {
        prefillFromExam(navExam);
        return;
      }
      if (eidFromParam || navExamId) {
        const id = Number(eidFromParam || navExamId);
        const { data } = await getExamById(id);
        prefillFromExam(data);
      }
    } catch (err) {
      console.error("Failed to prefill exam", err);
      toast.error("Failed to load exam for editing");
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await getExamQuestionBankCourses();
      const banksRes = await getAllQuestionBanks();
      const banks = banksRes.data || [];
      const coursesWithQuestions = new Set(
        banks.filter(b => b.questions && b.questions.length > 0).map(b => b.courseId)
      );
      
      const filtered = (res.data || []).filter(c => 
        coursesWithQuestions.has(c.id) || (examData && c.id === examData.courseId)
      );
      setCourses(filtered);
    } catch (err) {
      console.error("Error fetching courses", err);
    }
  };

  useEffect(() => {
    const fetchBanks = async () => {
      const uniqueCourses = [...new Set(selectedCourses)].filter(Boolean);
      if (uniqueCourses.length > 0) {
        try {
          const res = await getAllQuestionBanks({ courseIds: uniqueCourses.join(",") });
          const banks = res.data || [];
          setFetchedQuestionBanks(banks);

          setSelectedQuestionBankIds((prev) => {
            const next = [...prev];
            banks.forEach((bank) => {
              if (bank.questions && bank.questions.length > 0) {
                const allSelected = bank.questions.every((bq) =>
                  selectedQuestions.some((sq) => sq.questionId === bq.id)
                );
                if (allSelected && !next.includes(bank.id)) {
                  next.push(bank.id);
                }
              }
            });
            return next;
          });
        } catch (err) {
          console.error("Error fetching question banks", err);
          toast.error("Failed to fetch question banks");
        }
      } else {
        setFetchedQuestionBanks([]);
      }
    };
    fetchBanks();
  }, [selectedCourses.join(",")]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([
        fetchCourses(),
        isEdit ? loadForEditIfNeeded() : Promise.resolve()
      ]);
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- submit ----------
  const handleSubmit = async () => {
    if (!examData.title?.trim()) return toast.error("Title is required");
    if (!examData.description?.trim()) return toast.error("Description is required");
    const descWordCount = getWordCount(examData.description);
    if (descWordCount > 250) {
      return toast.error(`Description cannot exceed 250 words (currently ${descWordCount} words)`);
    }
    if (selectedQuestions.length === 0) return toast.error("Select at least one question");

    const totalMarks = selectedQuestions.reduce((acc, q) => acc + (Number(q.marks) || 0), 0);

    const payload = {
      ...examData,
      totalMarks,
      passingPercentage: Number(examData.passingPercentage) || 40,
      durationMinutes: Number(examData.durationMinutes) || 60,
      maxAttempts: Number(examData.maxAttempts) || 1,
      xp: Number(examData.xp) || 100,
      questions: resequence(selectedQuestions).map((q) => ({
        questionId: q.questionId,
        marks: Number(q.marks) || 0,
        questionOrder: Number(q.questionOrder) || 0,
      })),
    };

    try {
      if (isEdit) {
        const id = Number(navExamId || eidFromParam);
        await editExamById(id, payload);
        toast.success("Exam updated successfully");
      } else {
        await createExam(payload);
        toast.success("Exam created successfully");
      }
      navigate("/orgadmin/exams");
    } catch (err) {
      console.error(err);
      toast.error(isEdit ? "Error updating exam" : "Error creating exam");
    }
  };

  // ---------- UI ----------
  function Toggle({ checked, onChange }) {
    return (
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`w-12 h-6 flex items-center border rounded-full cursor-pointer transition-colors duration-300 ${
          checked ? "bg-primary pr-0.5" : "bg-white pl-0.5"
        }`}
      >
        <div
          className={`w-5 h-5 rounded-full shadow-md transform transition-transform duration-300 ${
            checked ? "translate-x-6 bg-white" : "translate-x-0 bg-primary"
          }`}
        />
      </button>
    );
  }

  if (loading) {
    return (
      <div className="py-5 px-4 md:px-8 lg:px-10 w-full min-h-screen flex flex-col font-inter bg-transparent text-[#2D3748] space-y-6">
        <div className="brand-card p-6 space-y-6 animate-pulse">
          <div className="h-8 w-48 bg-gray-100 rounded" />
          <div className="h-24 bg-gray-100 rounded" />
          <div className="h-64 bg-gray-100 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="py-5 px-4 md:px-8 lg:px-10 w-full min-h-screen flex flex-col font-inter bg-transparent text-[#2D3748] space-y-6">
      {/* Title */}
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-gray-800">
          {isEdit ? "Edit Exam" : "Create New Exam"}
        </h1>
        <p className="text-gray-500 text-sm">Fill in the details below to configure and publish your exam template.</p>
      </div>

      {/* Exam Details Card */}
      <div className="brand-card p-6 flex flex-col gap-5">
        <h3 className="text-lg font-bold text-gray-850">Exam Details</h3>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-500">EXAM TITLE</label>
          <input
            name="title"
            value={examData.title}
            placeholder="Enter the title of the Exam"
            onChange={handleExamDataChange}
            className="brand-input"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-500">EXAM DESCRIPTION</label>
          <textarea
            name="description"
            value={examData.description}
            placeholder="Provide a brief description of the exam content and topics covered"
            onChange={handleExamDataChange}
            rows={3}
            className="brand-input resize-none"
          />
          <div className={`text-xs mt-1 font-semibold ${getWordCount(examData.description) > 250 ? "text-red-500" : "text-slate-450"}`}>
            Word count: {getWordCount(examData.description)} / 250
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-gray-500">INSTRUCTIONS</label>
          <textarea
            name="instructions"
            value={examData.instructions}
            placeholder="Enter guidelines for students (e.g. grading, tab switching limits, etc.)"
            onChange={handleExamDataChange}
            rows={3}
            className="brand-input resize-none"
          />
        </div>
      </div>

      {/* Settings Card */}
      <div className="brand-card p-6 flex flex-col gap-6 !overflow-visible z-30 relative">
        <h3 className="text-lg font-bold text-gray-850">Configuration Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500" htmlFor="type">
              EXAM TYPE
            </label>
            <SearchableSelect
              value={examData.type}
              onChange={(val) => setExamData((prev) => ({ ...prev, type: val }))}
              placeholder="Select Exam Type"
              options={[
                { value: "DAILY_TEST", label: "Daily Test" },
                { value: "WEEKLY_TEST", label: "Weekly Test" },
                { value: "MONTHLY_TEST", label: "Monthly Test" },
                { value: "FINAL_EXAM", label: "Final Exam" }
              ]}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500" htmlFor="passingPercentage">
              PASSING PERCENTAGE (%)
            </label>
            <input
              type="number"
              name="passingPercentage"
              value={examData.passingPercentage}
              placeholder="Passing %"
              onChange={handleExamDataChange}
              className="brand-input"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500" htmlFor="durationMinutes">
              DURATION (MINUTES)
            </label>
            <input
              type="number"
              name="durationMinutes"
              value={examData.durationMinutes}
              placeholder="Duration (minutes)"
              onChange={handleExamDataChange}
              className="brand-input"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500" htmlFor="xp">
              XP POINTS
            </label>
            <input
              type="number"
              name="xp"
              value={examData.xp}
              placeholder="XP points"
              onChange={handleExamDataChange}
              className="brand-input"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500" htmlFor="dueDateTime">
              DUE DATE & TIME
            </label>
            <input
              type="datetime-local"
              name="dueDateTime"
              value={examData.dueDateTime || ""}
              onChange={handleExamDataChange}
              className="brand-input"
            />
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between w-full gap-6 pt-4 col-span-1 md:col-span-3 border-t border-gray-100/60 mt-2">
            <div className="flex items-center justify-between gap-4 w-full md:w-auto">
              <span className="text-sm font-semibold text-gray-700">Allow Tab Switching</span>
              <Toggle
                checked={examData.allowTabSwitching}
                onChange={(val) => setBoolean("allowTabSwitching", val)}
              />
            </div>

            {/* Tab Switch Limit — only shown when tab switching is DISABLED */}
            {!examData.allowTabSwitching && (
              <div className="flex items-center justify-between gap-4 w-full md:w-auto">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-semibold text-gray-700">Tab Switch Limit</span>
                  <span className="text-[10px] text-gray-400 font-medium">Exam terminates after this many switches</span>
                </div>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={examData.tabSwitchLimit}
                  onChange={(e) => setField("tabSwitchLimit", Math.max(1, Number(e.target.value)))}
                  className="brand-input w-20 text-center"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-4 w-full md:w-auto">
              <span className="text-sm font-semibold text-gray-700">Enable Proctoring</span>
              <Toggle
                checked={examData.proctoringEnabled}
                onChange={(val) => setBoolean("proctoringEnabled", val)}
              />
            </div>
            <div className="flex items-center justify-between gap-4 w-full md:w-auto">
              <span className="text-sm font-semibold text-gray-700">Allow Reattempts</span>
              <Toggle
                checked={examData.allowReattempt}
                onChange={(val) => setBoolean("allowReattempt", val)}
              />
            </div>
            <div className="flex items-center justify-between gap-4 w-full md:w-auto">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-gray-700">Show Reports to Students</span>
                <span className="text-[10px] text-gray-400 font-medium">Students see their result after submission</span>
              </div>
              <Toggle
                checked={examData.showReportsToStudent}
                onChange={(val) => setBoolean("showReportsToStudent", val)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Question Bank Selector Card */}
      <div className="brand-card p-6 flex flex-col gap-6 !overflow-visible z-20 relative">
        <div>
          <h3 className="text-lg font-bold text-gray-850">Course & Question Banks</h3>
          <p className="text-sm text-gray-500">
            Select one or two courses to fetch their question banks, search through them, and include their questions.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {selectedCourses.map((courseId, idx) => (
              <div key={idx} className="flex flex-col gap-1.5 relative group">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-500">
                    COURSE {idx + 1} {idx > 0 && "(OPTIONAL)"}
                  </label>
                  {selectedCourses.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCourses((prev) => prev.filter((_, i) => i !== idx));
                      }}
                      className="text-xxs font-bold text-red-500 hover:text-red-600 transition-colors duration-200 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <SearchableSelect
                  value={courseId}
                  onChange={(val) => {
                    const next = [...selectedCourses];
                    next[idx] = val;
                    setSelectedCourses(next);
                  }}
                  placeholder={`-- Select Course ${idx + 1} --`}
                  options={[
                    { value: "", label: `-- Select Course ${idx + 1} --` },
                    ...courses.map((course) => ({ value: course.id, label: course.title }))
                  ]}
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setSelectedCourses((prev) => [...prev, ""])}
            className="brand-btn-secondary px-4 py-2 text-xs font-semibold self-start flex items-center gap-1.5 transition-all duration-300 shadow-sm"
          >
            + Add Course
          </button>
        </div>

        {selectedCourses.some(Boolean) && (
          <div className="space-y-4 pt-4 border-t border-gray-100/60">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <label className="text-sm font-semibold text-gray-700">
                Select Question Banks to Include
              </label>
              <div className="relative w-full md:w-80">
                <input
                  type="text"
                  placeholder="Search question banks..."
                  value={bankSearchQuery}
                  onChange={(e) => setBankSearchQuery(e.target.value)}
                  className="brand-input"
                />
              </div>
            </div>

            {displayedQuestionBanks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayedQuestionBanks.map((bank) => {
                  const isChecked = selectedQuestionBankIds.includes(bank.id);
                  return (
                    <div
                      key={bank.id}
                      onClick={() => handleQuestionBankToggle(bank, !isChecked)}
                      className={`p-4 border rounded-xl cursor-pointer transition-all duration-300 flex justify-between items-start gap-3 ${
                        isChecked
                          ? "border-primary bg-primary/5 shadow-[0_0_10px_-3px_rgba(157,92,255,0.2)]"
                          : "border-gray-200 bg-white hover:border-gray-300"
                      }`}
                    >
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-gray-800 text-sm leading-snug">
                          {bank.name}
                        </span>
                        {bank.description && (
                          <span className="text-xs text-gray-500 line-clamp-2">
                            {bank.description}
                          </span>
                        )}
                        {bank.questions && (
                          <span className="inline-block mt-1 text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded self-start">
                            {bank.questions.length} Questions
                          </span>
                        )}
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all shrink-0 mt-0.5 ${
                          isChecked ? "bg-primary border-primary" : "border-gray-300"
                        }`}
                      >
                        {isChecked && (
                          <svg
                            className="w-3 h-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={3}
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm italic text-gray-400">No question banks found.</p>
            )}
          </div>
        )}
      </div>

      {/* Assign Exam to Course Card */}
      <div className="brand-card p-6 flex flex-col gap-4 !overflow-visible z-10 relative">
        <div>
          <h3 className="text-lg font-bold text-gray-850">Assign Exam to Course</h3>
          <p className="text-sm text-gray-500">
            Select a course below. Only students enrolled in the selected course will be able to view and attempt this exam. Leave empty for a global/public exam.
          </p>
        </div>
        <SearchableSelect
          value={examData.courseId || ""}
          onChange={(val) => setExamData((prev) => ({ ...prev, courseId: val }))}
          placeholder="-- No Assigned Course (Global Exam) --"
          options={[
            { value: "", label: "-- No Assigned Course (Global Exam) --" },
            ...courses.map((course) => ({ value: course.id, label: course.title }))
          ]}
        />
      </div>

      {/* Form Submission Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-100/60">
        <button
          onClick={() => navigate("/orgadmin/exams")}
          className="brand-btn-secondary px-5 py-2.5"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          className="brand-btn-primary px-6 py-2.5"
        >
          {isEdit ? "Update Exam" : "Create Exam"}
        </button>
      </div>
    </div>
  );
}

export default ExamCreationPage;

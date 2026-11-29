import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { X, Plus, Trash2, Check, ListChecks, FileText, ArrowLeft, Upload, Loader2 } from "lucide-react";
import SearchableSelect from "../common-components/SearchableSelect";
import { toast } from "react-toastify";
import { v4 as uuidv4 } from "uuid";
import { getWordCount } from "../../utils/textUtils";
import {
  saveAssignmentQuestions,
  getAssignmentQuestionsForAdmin,
  getContents,
  createQuestionBank,
  uploadBulkQuestionsFile,
} from "../../services/OrgAdminService";

const CreateAssignmentPage = () => {
  const { cId, contentId } = useParams();
  const navigate = useNavigate();

  const [content, setContent] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [timer, setTimer] = useState(0); // 0 means no timer
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [assignmentQuestionBankId, setAssignmentQuestionBankId] = useState(null);

  const handleBulkUpload = async (e) => {
    const uploadedFile = e.target.files?.[0];
    if (!uploadedFile) return;

    setUploading(true);
    try {
      // 1. Create a Question Bank for the course
      const bankName = `${content?.title || "Assignment"} Question Bank`;
      const bankRes = await createQuestionBank({
        name: bankName,
        description: `Question Bank automatically created from assignment: ${content?.title || "Assignment"}`,
        courseId: cId,
      });

      const bankId = bankRes.data?.id;
      if (!bankId) {
        throw new Error("Failed to retrieve generated Question Bank ID");
      }
      setAssignmentQuestionBankId(bankId);

      // 2. Upload file & parse questions via the bulk upload endpoint
      const response = await uploadBulkQuestionsFile(uploadedFile, bankId);
      const parsedQuestions = response.data || [];

      if (parsedQuestions.length === 0) {
        toast.warn("No questions were parsed from the uploaded file.");
        return;
      }

      // 3. Map questions to the assignment format and populate the editor
      const mapped = parsedQuestions.map((q) => ({
        tempId: uuidv4(),
        title: q.title || "",
        description: q.description || "",
        type: q.type === "MCQ" ? "MCQ" : "LONG_ANSWER",
        difficulty: q.difficulty || "EASY",
        marks: q.marks || 1,
        options: q.options
          ? q.options.map((o) => ({
              tempId: uuidv4(),
              optionText: o.optionText || "",
              correct: o.correct || false,
            }))
          : [{ tempId: uuidv4(), optionText: "", correct: false }],
        keyAnswer: q.keyAnswer || "",
        published: false,
      }));

      // Append/Set parsed questions to editor
      setQuestions((prev) => {
        // If the current list only has one empty placeholder question, replace it
        if (
          prev.length === 1 &&
          !prev[0].title.trim() &&
          prev[0].type === "MCQ" &&
          prev[0].options.length === 1 &&
          !prev[0].options[0].optionText.trim()
        ) {
          return mapped;
        }
        return [...prev, ...mapped];
      });

      toast.success(`Successfully uploaded to Question Bank and imported ${parsedQuestions.length} questions!`);
    } catch (error) {
      console.error("Bulk upload failed:", error);
      toast.error(error?.response?.data?.message || "Failed to process and upload bulk questions.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  useEffect(() => {
    if (contentId && cId) {
      loadInitialData();
    }
  }, [contentId, cId]);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      // 1. Fetch content details
      const contentsRes = await getContents(cId);
      const match = (contentsRes.data || []).find((c) => String(c.id) === String(contentId));
      if (match) {
        setContent(match);
      } else {
        toast.error("Content item not found");
      }

      // 2. Fetch existing questions
      const response = await getAssignmentQuestionsForAdmin(contentId);
      if (response.data && response.data.length > 0) {
        setQuestions(
          response.data.map((q) => ({
            ...q,
            marks: q.marks || 1,
            tempId: uuidv4(),
            options: q.options ? q.options.map((o) => ({ ...o, tempId: uuidv4() })) : [],
          }))
        );
        if (response.data[0]?.questionBankId) {
          setAssignmentQuestionBankId(response.data[0].questionBankId);
        }
        if (response.data[0]?.timer !== undefined && response.data[0]?.timer !== null) {
          setTimer(response.data[0].timer);
        }
        // Do not add a default empty question
      }
    } catch (error) {
      console.error("Error loading initial assignment data:", error);
      toast.error("Failed to load existing questions");
    } finally {
      setLoading(false);
    }
  };

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        tempId: uuidv4(),
        title: "",
        description: "",
        type: "MCQ",
        difficulty: "EASY",
        marks: 1,
        options: [{ tempId: uuidv4(), optionText: "", correct: false }],
        keyAnswer: "",
        published: false,
      },
    ]);
  };

  const removeQuestion = (tempId) => {
    setQuestions((prev) => prev.filter((q) => q.tempId !== tempId));
  };

  const handleQuestionChange = (tempId, field, value) => {
    setQuestions((prev) =>
      prev.map((q) => (q.tempId === tempId ? { ...q, [field]: value } : q))
    );
  };

  const addOption = (qTempId) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.tempId === qTempId) {
          return {
            ...q,
            options: [...q.options, { tempId: uuidv4(), optionText: "", correct: false }],
          };
        }
        return q;
      })
    );
  };

  const removeOption = (qTempId, oTempId) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.tempId === qTempId) {
          return {
            ...q,
            options: q.options.filter((o) => o.tempId !== oTempId),
          };
        }
        return q;
      })
    );
  };

  const handleOptionChange = (qTempId, oTempId, field, value) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.tempId === qTempId) {
          const updatedOptions = q.options.map((o) => {
            if (o.tempId === oTempId) {
              return { ...o, [field]: value };
            }
            if (field === "correct" && value === true && q.type === "MCQ") {
              return { ...o, correct: false };
            }
            return o;
          });

          if (field === "correct" && value === true && q.type === "MCQ") {
            updatedOptions.find((o) => o.tempId === oTempId).correct = true;
          }

          return { ...q, options: updatedOptions };
        }
        return q;
      })
    );
  };

  const validate = () => {
    for (const q of questions) {
      if (!q.title.trim()) {
        toast.error("Please fill in all question titles");
        return false;
      }
      const descWordCount = getWordCount(q.description);
      if (descWordCount > 250) {
        toast.error(`Description cannot exceed 250 words for: ${q.title} (currently ${descWordCount} words)`);
        return false;
      }
      if (q.type === "MCQ") {
        if (q.options.length < 2) {
          toast.error("MCQ must have at least 2 options");
          return false;
        }
        if (!q.options.some((o) => o.correct)) {
          toast.error(`Please select a correct option for: ${q.title}`);
          return false;
        }
      }
      if (q.type === "LONG_ANSWER" && !q.keyAnswer.trim()) {
        toast.error(`Please provide a key answer for: ${q.title}`);
        return false;
      }
    }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = questions.map((q) => ({
        title: q.title,
        description: q.description,
        type: q.type,
        difficulty: q.difficulty,
        marks: q.marks,
        timer: timer,
        keyAnswer: q.keyAnswer,
        published: q.published,
        questionBankId: q.questionBankId || assignmentQuestionBankId,
        options:
          q.type === "MCQ"
            ? q.options.map((o) => ({
                optionText: o.optionText,
                correct: o.correct,
              }))
            : null,
      }));
      await saveAssignmentQuestions(contentId, payload);
      toast.success("Assignment questions saved successfully!");
      navigate(`/orgadmin/courses/${cId}/syllabus`);
    } catch (error) {
      console.error("Error saving questions:", error);
      toast.error("Failed to save questions");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(`/orgadmin/courses/${cId}/syllabus`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto font-inter text-left">
      {/* Header & Back Button */}
      <div className="mb-6 flex flex-col gap-3">
        <div>
          <button
            onClick={handleCancel}
            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-full text-xs font-bold transition cursor-pointer"
          >
            <ArrowLeft size={14} /> Back to Syllabus
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-primary/5 rounded-2xl border border-primary/10 shadow-sm">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-violet-900 leading-tight">Assignment Questions</h2>
            <p className="text-sm text-primary mt-1 font-semibold">For: {content?.title || "Untitled"}</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Bulk Upload Button */}
            <div className="relative">
              <input 
                type="file"
                id="bulk-upload-assignment-qs"
                accept=".txt,.docx,.pdf,.xlsx,.xls"
                onChange={handleBulkUpload}
                disabled={uploading}
                className="hidden"
              />
              <label 
                htmlFor="bulk-upload-assignment-qs"
                className={`inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-primary/20 hover:border-violet-300 text-primary rounded-xl text-sm font-bold shadow-sm cursor-pointer transition hover:bg-primary/5/50 ${
                  uploading ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {uploading ? (
                  <>
                    <Loader2 size={16} className="animate-spin text-primary" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Upload size={16} className="text-primary" />
                    <span>Bulk Upload</span>
                  </>
                )}
              </label>
            </div>

            {/* Timer Section */}
            <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-primary/20">
              <label className="text-sm font-bold text-violet-900 whitespace-nowrap">Timer (min):</label>
              <input 
                type="number"
                min="0"
                value={timer}
                onChange={(e) => setTimer(parseInt(e.target.value) || 0)}
                className="w-16 p-1 text-center border-b-2 border-violet-600 focus:outline-none font-bold text-primary bg-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Form Content */}
      <div className="space-y-6">
        {questions.map((q, qIdx) => (
          <div key={q.tempId} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm relative group hover:border-primary/20 transition-all duration-200">
            <button 
              onClick={() => removeQuestion(q.tempId)}
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all md:opacity-0 md:group-hover:opacity-100 cursor-pointer"
              title="Delete Question"
            >
              <Trash2 size={20} />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Question Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Question {qIdx + 1} Title *</label>
                  <input
                    type="text"
                    value={q.title}
                    onChange={(e) => handleQuestionChange(q.tempId, "title", e.target.value)}
                    placeholder="Enter the question"
                    className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                  <textarea
                    value={q.description}
                    onChange={(e) => handleQuestionChange(q.tempId, "description", e.target.value)}
                    placeholder="Additional details (optional)"
                    rows={2}
                    className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-sm font-semibold"
                  />
                  <div className={`text-xs mt-1 font-semibold ${getWordCount(q.description) > 250 ? "text-red-500" : "text-gray-400"}`}>
                    Word count: {getWordCount(q.description)} / 250
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-[2]">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Type</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuestionChange(q.tempId, "type", "MCQ")}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all text-xs font-bold cursor-pointer ${
                          q.type === "MCQ" ? "bg-primary/90 text-white border-violet-600" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        <ListChecks size={15} /> MCQ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuestionChange(q.tempId, "type", "LONG_ANSWER")}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all text-xs font-bold cursor-pointer ${
                          q.type === "LONG_ANSWER" ? "bg-primary/90 text-white border-violet-600" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        <FileText size={15} /> Text
                      </button>
                    </div>
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Difficulty</label>
                    <SearchableSelect
                      value={q.difficulty}
                      onChange={(val) => handleQuestionChange(q.tempId, "difficulty", val)}
                      placeholder="Difficulty"
                      options={[
                        { value: "EASY", label: "Easy" },
                        { value: "MEDIUM", label: "Medium" },
                        { value: "HARD", label: "Hard" }
                      ]}
                    />
                  </div>
                  <div className="w-20">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Marks</label>
                    <input
                      type="number"
                      min="1"
                      value={q.marks}
                      onChange={(e) => handleQuestionChange(q.tempId, "marks", parseInt(e.target.value) || 1)}
                      className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-sm text-center font-bold bg-transparent"
                    />
                  </div>
                </div>
              </div>

              {/* Answer Options / Key Answer */}
              <div className="bg-gray-50 rounded-xl p-5 border border-dashed border-gray-300">
                {q.type === "MCQ" ? (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Options</span>
                      <button 
                        type="button"
                        onClick={() => addOption(q.tempId)}
                        className="text-xs font-bold text-primary hover:text-violet-800 flex items-center gap-1 cursor-pointer"
                      >
                        <Plus size={14} /> Add Option
                      </button>
                    </div>
                    {q.options.map((opt, oIdx) => (
                      <div key={opt.tempId} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${q.tempId}`}
                          checked={opt.correct}
                          onChange={() => handleOptionChange(q.tempId, opt.tempId, "correct", true)}
                          className="w-4 h-4 text-primary focus:ring-violet-500 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={opt.optionText}
                          onChange={(e) => handleOptionChange(q.tempId, opt.tempId, "optionText", e.target.value)}
                          placeholder={`Option ${oIdx + 1}`}
                          className="flex-1 p-2 text-xs border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none font-semibold"
                        />
                        {q.options.length > 1 && (
                          <button type="button" onClick={() => removeOption(q.tempId, opt.tempId)} className="text-gray-400 hover:text-red-500 transition cursor-pointer">
                            <X size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500">Key Answer *</label>
                    <textarea
                      value={q.keyAnswer}
                      onChange={(e) => handleQuestionChange(q.tempId, "keyAnswer", e.target.value)}
                      placeholder="Enter the correct answer for evaluation"
                      rows={6}
                      className="w-full p-3 text-xs border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none bg-white font-semibold"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addQuestion}
          className="w-full py-4 border-2 border-dashed border-primary/20 rounded-xl text-primary hover:bg-primary/5 hover:border-violet-300 transition-all flex items-center justify-center gap-2 font-bold cursor-pointer"
        >
          <Plus size={20} /> Add Another Question
        </button>
      </div>

      {/* Footer controls */}
      <div className="mt-8 pt-6 border-t flex justify-end gap-3">
        <button
          type="button"
          onClick={handleCancel}
          className="px-6 py-2.5 border rounded-xl hover:bg-gray-50 transition-colors font-bold text-gray-500 cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className={`px-8 py-2.5 bg-primary/90 text-white rounded-xl hover:bg-violet-700 transition-all font-bold flex items-center gap-2 cursor-pointer shadow-md ${
            saving ? "opacity-70 cursor-not-allowed" : ""
          }`}
        >
          {saving ? "Saving..." : <><Check size={20} /> Save Questions</>}
        </button>
      </div>
    </div>
  );
};

export default CreateAssignmentPage;

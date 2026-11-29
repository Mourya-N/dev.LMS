import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Folder, FolderOpen, Plus, Search, Trash2, ArrowLeft, Upload, Edit, FileText, BookOpen } from "lucide-react";
import { toast } from "react-toastify";
import { useAuth } from "../../../context/AuthContext";
import QuestionRow from "./QuestionRow";
import SearchableSelect from "../../common-components/SearchableSelect";
import { getWordCount } from "../../../utils/textUtils";
import BulkUploadModal from "./BulkUploadModal";
import ConfirmModal from "./ConfirmModal";
import sortIcon from "../../../assets/sort.png";
import {
  deleteQuestion,
  getAllQuestions,
  getAllQuestionBanks,
  createQuestionBank,
  updateQuestionBank,
  deleteQuestionBank,
  getExamQuestionBankCourses,
  bulkAllotMarks,
  editQuestionById
} from "../../../services/OrgAdminService";

function QuestionBank() {
  const navigate = useNavigate();
  const { auth } = useAuth();

  // View States
  const [viewMode, setViewMode] = useState("banks"); // "banks" or "questions"
  const [selectedBank, setSelectedBank] = useState(null); // null or { id, name, description } (or "unassigned")

  // Course Selector States
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");

  // Data States
  const [banks, setBanks] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [unassignedCount, setUnassignedCount] = useState(0);

  // Search & Filter States
  const [searchBankQuery, setSearchBankQuery] = useState("");
  const [bankTypeFilter, setBankTypeFilter] = useState("ALL"); // "ALL", "ASSIGNMENT", "EXAM"
  const [searchQuestionQuery, setSearchQuestionQuery] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  const [allotMarksVal, setAllotMarksVal] = useState("");
  const [selectedQuestionIds, setSelectedQuestionIds] = useState([]);

  // Modal States for Question Bank creation/editing
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankModalMode, setBankModalMode] = useState("create"); // "create" or "edit"
  const [editingBankId, setEditingBankId] = useState(null);
  const [bankName, setBankName] = useState("");
  const [bankDescription, setBankDescription] = useState("");
  
  // Bulk Upload Modal
  const [showBulkModal, setShowBulkModal] = useState(false);

  // Dynamic Confirmation Modal State
  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  const triggerConfirm = (title, message, onConfirmAction) => {
    setConfirmConfig({
      isOpen: true,
      title,
      message,
      onConfirm: () => {
        onConfirmAction();
        setConfirmConfig((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  // Fetch all courses
  const fetchCoursesList = async () => {
    try {
      const response = await getExamQuestionBankCourses();
      const banksRes = await getAllQuestionBanks();
      const banks = banksRes.data || [];
      const coursesWithQuestions = new Set(
        banks.filter(b => b.questions && b.questions.length > 0).map(b => b.courseId)
      );
      
      const filtered = (response.data || []).filter(c => coursesWithQuestions.has(c.id));
      setCourses(filtered);
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast.error("Failed to fetch courses");
    }
  };

  // Fetch question banks for the selected course
  const fetchBanks = async (courseId, type) => {
    try {
      const params = {};
      if (courseId) params.courseId = courseId;
      if (type && type !== "ALL") params.type = type;
      const response = await getAllQuestionBanks(params);
      setBanks(response.data || []);
    } catch (error) {
      console.error("Error fetching question banks:", error);
      toast.error("Failed to fetch question banks");
    }
  };

  // Fetch all questions (used for counting unassigned and displaying inside banks)
  const fetchAllQuestions = async () => {
    try {
      const response = await getAllQuestions();
      const allQs = response.data || [];
      
      // Calculate how many questions don't belong to any bank
      const unassigned = allQs.filter(q => !q.questionBankId);
      setUnassignedCount(unassigned.length);

      if (viewMode === "questions") {
        if (selectedBank === "unassigned") {
          setQuestions(unassigned);
        } else if (selectedBank) {
          const bankQuestions = allQs.filter(q => q.questionBankId === selectedBank.id);
          setQuestions(bankQuestions);
        }
      }
    } catch (error) {
      console.error("Error fetching questions:", error);
    }
  };

  // Fetch questions for currently selected bank
  const fetchQuestionsForBank = async (bank) => {
    try {
      if (bank === "unassigned") {
        const response = await getAllQuestions();
        const unassigned = (response.data || []).filter(q => !q.questionBankId);
        setQuestions(unassigned);
      } else {
        const response = await getAllQuestions({ questionBankId: bank.id });
        setQuestions(response.data || []);
      }
    } catch (error) {
      console.error("Error fetching bank questions:", error);
      toast.error("Failed to fetch questions for this bank");
    }
  };

  useEffect(() => {
    fetchCoursesList();
  }, []);

  useEffect(() => {
    fetchBanks(selectedCourseId, bankTypeFilter);
    fetchAllQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, selectedBank, selectedCourseId, bankTypeFilter]);

  // Handle Question Bank Submit (Create / Edit)
  const handleBankSubmit = async (e) => {
    e.preventDefault();
    if (bankModalMode === "create" && !selectedCourseId) {
      toast.error("Please select a course first");
      return;
    }
    if (!bankName.trim()) {
      toast.error("Question Bank name is required");
      return;
    }
    const descWordCount = getWordCount(bankDescription);
    if (descWordCount > 250) {
      toast.error(`Description cannot exceed 250 words (currently ${descWordCount} words)`);
      return;
    }

    try {
      let courseIdToUse = selectedCourseId;
      if (bankModalMode === "edit" && !courseIdToUse) {
        const bankToEdit = banks.find(b => b.id === editingBankId);
        courseIdToUse = bankToEdit ? bankToEdit.courseId : "";
      }

      const payload = {
        name: bankName,
        description: bankDescription,
        courseId: courseIdToUse,
      };

      if (bankModalMode === "create") {
        await createQuestionBank(payload);
        toast.success("Question Bank created successfully");
      } else {
        await updateQuestionBank(editingBankId, payload);
        toast.success("Question Bank updated successfully");
      }

      setBankName("");
      setBankDescription("");
      setShowBankModal(false);
      fetchBanks(selectedCourseId, bankTypeFilter);
    } catch (error) {
      console.error("Failed to save question bank:", error);
      toast.error("Failed to save question bank");
    }
  };

  // Open Bank Modal for editing
  const handleEditBank = (bank, e) => {
    e.stopPropagation();
    setBankModalMode("edit");
    setEditingBankId(bank.id);
    setBankName(bank.name);
    setBankDescription(bank.description || "");
    setShowBankModal(true);
  };

  // Delete Question Bank
  const handleDeleteBank = (bankId, e) => {
    e.stopPropagation();
    triggerConfirm(
      "Delete Question Bank?",
      "Are you sure you want to delete this question bank? The questions inside will NOT be deleted, but will become unassigned.",
      async () => {
        try {
          await deleteQuestionBank(bankId);
          toast.success("Question Bank deleted successfully");
          fetchBanks(selectedCourseId, bankTypeFilter);
          fetchAllQuestions();
        } catch (error) {
          console.error("Failed to delete question bank:", error);
          toast.error("Failed to delete question bank");
        }
      }
    );
  };

  // Delete individual question inside bank
  const handleDeleteQuestion = (id) => {
    triggerConfirm(
      "Delete Question?",
      "Are you sure you want to delete this question?",
      async () => {
        try {
          await deleteQuestion(id);
          toast.success("Question deleted successfully");
          if (selectedBank) {
            fetchQuestionsForBank(selectedBank);
          }
        } catch (error) {
          console.error("Delete failed", error);
          toast.error("Failed to delete question");
        }
      }
    );
  };

  const handleQuestionSelectToggle = (qId, isChecked) => {
    if (isChecked) {
      setSelectedQuestionIds((prev) => [...prev, qId]);
    } else {
      setSelectedQuestionIds((prev) => prev.filter((id) => id !== qId));
    }
  };

  const handleSelectAllToggle = () => {
    if (selectedQuestionIds.length === filteredQuestions.length) {
      setSelectedQuestionIds([]);
    } else {
      setSelectedQuestionIds(filteredQuestions.map((q) => q.id));
    }
  };

  // Handle Bulk Marks Allotment
  const handleBulkAllotMarks = async () => {
    if (!allotMarksVal.trim() || isNaN(Number(allotMarksVal))) {
      toast.error("Please enter a valid marks value");
      return;
    }

    const marksNum = Number(allotMarksVal);

    if (selectedQuestionIds.length > 0) {
      const selectedQs = questions.filter((q) => selectedQuestionIds.includes(q.id));
      const loadingToast = toast.loading(`Allotting ${marksNum} marks to ${selectedQuestionIds.length} selected questions...`);
      
      try {
        await Promise.all(
          selectedQs.map((q) => editQuestionById(q.id, { ...q, marks: marksNum }))
        );
        toast.update(loadingToast, {
          render: `Successfully allotted ${marksNum} marks to ${selectedQuestionIds.length} selected questions!`,
          type: "success",
          isLoading: false,
          autoClose: 3000
        });
        setSelectedQuestionIds([]);
        setAllotMarksVal("");
        fetchQuestionsForBank(selectedBank);
      } catch (error) {
        console.error("Failed to allot marks to selected questions:", error);
        toast.update(loadingToast, {
          render: "Failed to allot marks to selected questions",
          type: "error",
          isLoading: false,
          autoClose: 3000
        });
      }
    } else {
      if (!selectedBank || selectedBank === "unassigned") {
        toast.warn("Please select at least one question to allot marks");
        return;
      }
      triggerConfirm(
        "Allot Marks to All?",
        `No questions are selected. Allot ${marksNum} marks to ALL questions in this bank?`,
        async () => {
          try {
            await bulkAllotMarks(selectedBank.id, marksNum);
            toast.success(`Successfully allotted ${marksNum} marks to all questions!`);
            setAllotMarksVal("");
            fetchQuestionsForBank(selectedBank);
          } catch (error) {
            console.error("Failed to allot marks:", error);
            toast.error("Failed to allot marks");
          }
        }
      );
    }
  };

  // Filter lists
  const filteredBanks = banks.filter(bank => 
    bank.name.toLowerCase().includes(searchBankQuery.toLowerCase())
  );

  const filteredQuestions = questions
    .filter(q => {
      const matchesSearch = q.title.toLowerCase().includes(searchQuestionQuery.toLowerCase()) ||
                            q.topic.toLowerCase().includes(searchQuestionQuery.toLowerCase());
      const matchesType = filterType === "ALL" || q.type === filterType;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="py-5 px-4 md:px-8 lg:px-10 w-full min-h-screen flex flex-col font-inter bg-transparent text-slate-800">
      {viewMode === "banks" ? (
        /* ================== BANKS VIEW ================== */
        <div className="flex flex-col flex-grow">
          {/* Bento Header Grid */}
          <div className="grid grid-cols-12 gap-6 mb-8 mt-4">
            {/* Header Title Banner (col-span-7) */}
            <div className="col-span-12 lg:col-span-7 rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <span className="p-2 bg-primary/5 text-primary rounded-xl border border-primary/10">
                    <Folder size={16} />
                  </span>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Resource Manager</span>
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">Question Banks</h1>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Organize your evaluation questions into reusable bank containers mapped to courses.
                </p>
              </div>
              <button
                onClick={() => {
                  if (!selectedCourseId) {
                    toast.warn("Please select a course first");
                    return;
                  }
                  setBankModalMode("create");
                  setBankName("");
                  setBankDescription("");
                  setShowBankModal(true);
                }}
                disabled={!selectedCourseId}
                className={`brand-btn-primary px-6 py-3 text-xs whitespace-nowrap shrink-0 relative z-10 shadow-md border-0 cursor-pointer ${
                  !selectedCourseId ? "opacity-50 cursor-not-allowed shadow-none" : ""
                }`}
              >
                + Create Bank
              </button>
            </div>

            {/* Quick Filters Widget (col-span-5) */}
            <div className="col-span-12 lg:col-span-5 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between relative overflow-visible">
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mb-8 -mr-8 pointer-events-none" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Search & Filters</span>
              
              <div className="space-y-3 w-full relative z-10">
                <div className="grid grid-cols-2 gap-3">
                  <SearchableSelect
                    value={selectedCourseId}
                    onChange={setSelectedCourseId}
                    placeholder="All Courses"
                    options={[
                      { value: "", label: "All Courses" },
                      ...courses.map(course => ({ value: course.id, label: course.title })),
                    ]}
                  />

                  <SearchableSelect
                    value={bankTypeFilter}
                    onChange={setBankTypeFilter}
                    placeholder="All Types"
                    options={[
                      { value: "ALL", label: "All Types" },
                      { value: "ASSIGNMENT", label: "Assignment Bank" },
                      { value: "EXAM", label: "Exam Bank" },
                    ]}
                  />
                </div>

                <div className="relative">
                  <input
                    className="brand-input pl-9 text-xs"
                    type="text"
                    placeholder="Search question banks..."
                    value={searchBankQuery}
                    onChange={(e) => setSearchBankQuery(e.target.value)}
                  />
                  <Search size={14} className="text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>
          </div>

          {/* Grid of Bank Folders */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Unassigned Questions Bank (Virtual Folder) */}
            {unassignedCount > 0 && (
              <div
                onClick={() => {
                  setSelectedBank("unassigned");
                  setViewMode("questions");
                }}
                className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer relative group flex flex-col justify-between min-h-[180px] overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
                <div>
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="p-3 bg-slate-100 rounded-xl text-slate-650">
                      <Folder size={20} />
                    </div>
                    <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-full border border-slate-200">
                      {unassignedCount} Questions
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm group-hover:text-primary transition-colors relative z-10">
                    Unassigned Questions
                  </h3>
                  <p className="text-slate-500 text-[11px] font-semibold mt-2 leading-relaxed relative z-10">
                    Questions created without a specific question bank container.
                  </p>
                </div>
                <div className="text-primary text-[11px] font-bold mt-4 flex items-center gap-1 group-hover:translate-x-1 transition-transform relative z-10">
                  Browse Questions &rarr;
                </div>
              </div>
            )}

            {filteredBanks.map((bank) => {
              const qCount = bank.questions ? bank.questions.length : 0;
              return (
                <div
                  key={bank.id}
                  onClick={() => {
                    setSelectedBank(bank);
                    setViewMode("questions");
                  }}
                  className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer relative group flex flex-col justify-between min-h-[180px] overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
                  <div>
                    <div className="flex items-center justify-between mb-4 relative z-10">
                      <div className="p-3 bg-primary/5 text-primary rounded-xl group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                        <FolderOpen size={20} />
                      </div>
                      <span className="bg-primary/5 text-primary text-[10px] font-bold px-2.5 py-1 rounded-full border border-primary/10">
                        {qCount} {qCount === 1 ? "Question" : "Questions"}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-800 text-sm group-hover:text-primary transition-colors relative z-10">
                      {bank.name}
                    </h3>
                    <p className="text-slate-500 text-[11px] font-semibold mt-2 leading-relaxed line-clamp-2 relative z-10">
                      {bank.description || "No description provided."}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100 relative z-10">
                    <span className="text-slate-400 text-[10px] font-bold">
                      Created {new Date(bank.createdAt).toLocaleDateString()}
                    </span>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button
                        onClick={(e) => handleEditBank(bank, e)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition cursor-pointer bg-transparent border-0"
                        title="Edit Bank"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={(e) => handleDeleteBank(bank.id, e)}
                        className="p-1.5 hover:bg-rose-50 rounded-lg text-slate-500 hover:text-red-650 transition cursor-pointer bg-transparent border-0"
                        title="Delete Bank"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredBanks.length === 0 && (
              <div className="col-span-full rounded-[32px] border border-slate-205 bg-white p-12 text-center shadow-sm">
                <Folder className="mx-auto text-slate-350 mb-4 animate-pulse" size={48} />
                <h3 className="font-bold text-slate-800 text-lg">No Question Banks</h3>
                <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto leading-relaxed">
                  {selectedCourseId 
                    ? "Create a question bank container to start organizing your questions for this course."
                    : "Select a course to create a new question bank container and start organizing your questions."}
                </p>
                <button
                  onClick={() => {
                    if (!selectedCourseId) {
                      toast.warn("Please select a course first");
                      return;
                    }
                    setBankModalMode("create");
                    setBankName("");
                    setBankDescription("");
                    setShowBankModal(true);
                  }}
                  disabled={!selectedCourseId}
                  className={`mt-4 bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-[#8349E0] transition inline-flex items-center gap-1.5 cursor-pointer border-0 shadow-sm ${
                    !selectedCourseId ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  <Plus size={14} /> Create Your First Bank
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ================== INSIDE BANK VIEW ================== */
        <div className="mt-4">
          {/* Back Navigation */}
          <button
            onClick={() => {
              setViewMode("banks");
              setSelectedBank(null);
              setSelectedQuestionIds([]);
            }}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-800 text-xs mb-6 transition cursor-pointer font-bold bg-transparent border-0"
          >
            <ArrowLeft size={16} />
            <span>Back to Question Banks</span>
          </button>

          {/* Bank Info Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 pb-6 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <FolderOpen size={20} className="text-primary" />
                <h1 className="text-lg md:text-xl font-bold text-slate-800">
                  {selectedBank === "unassigned" ? "Unassigned Questions" : selectedBank.name}
                </h1>
              </div>
              <p className="text-slate-500 text-xs mt-2 max-w-2xl leading-relaxed">
                {selectedBank === "unassigned"
                  ? "Browse and edit questions that are currently not stored inside any question bank container."
                  : selectedBank.description || "No description provided for this question bank."}
              </p>
            </div>

            {selectedBank !== "unassigned" && (
              <div className="flex items-center gap-3 w-full md:w-auto shrink-0 relative z-10">
                <button
                  onClick={() => setShowBulkModal(true)}
                  className="brand-btn-secondary px-4 py-2.5 text-xs"
                >
                  <Upload size={14} className="mr-1.5" />
                  Bulk Upload
                </button>
                <button
                  onClick={() => {
                    navigate(`/orgadmin/question-bank/create-question?bankId=${selectedBank.id}`);
                  }}
                  className="brand-btn-primary px-5 py-2.5 text-xs"
                >
                  + Create Question
                </button>
              </div>
            )}
          </div>

          {/* Filtering and search in Bank */}
          <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mb-6">
            <div className="w-full md:w-80 relative">
              <input
                className="brand-input pl-9 text-xs"
                type="text"
                placeholder="Search questions inside this bank..."
                value={searchQuestionQuery}
                onChange={(e) => setSearchQuestionQuery(e.target.value)}
              />
              <Search size={14} className="text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
              {/* Allot Marks Bar */}
              {(selectedBank !== "unassigned" || selectedQuestionIds.length > 0) && (
                <div className="rounded-2xl border border-slate-205 bg-white px-4 py-2 flex items-center gap-3 shadow-sm">
                  <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider shrink-0">
                    {selectedQuestionIds.length > 0 ? "Allot Selected:" : "Allot Marks:"}
                  </span>
                  <input
                    type="number"
                    placeholder="e.g. 2"
                    value={allotMarksVal}
                    onChange={(e) => setAllotMarksVal(e.target.value)}
                    className="w-14 text-xs font-bold bg-transparent outline-none text-primary"
                  />
                  <button
                    onClick={handleBulkAllotMarks}
                    className="brand-btn-primary px-3 py-1.5 text-[10px] border-0 cursor-pointer shadow-sm shrink-0"
                  >
                    Allot
                  </button>
                </div>
              )}

              {/* Filter Dropdown */}
              <div className="w-full sm:w-52">
                <SearchableSelect
                  value={filterType}
                  onChange={setFilterType}
                  placeholder="ALL QUESTIONS"
                  options={[
                    { value: "ALL", label: "ALL QUESTIONS" },
                    { value: "MCQ", label: "MCQ" },
                    { value: "CODING", label: "CODING" },
                    { value: "LONG_ANSWER", label: "LONG ANSWER" },
                  ]}
                />
              </div>
            </div>
          </div>

          {/* Select All Bar */}
          {filteredQuestions.length > 0 && (
            <div className="flex items-center gap-2.5 px-4 py-3 bg-primary/5 border border-primary/10 rounded-2xl mx-0.5 mt-4 mb-2 shadow-sm">
              <input
                type="checkbox"
                checked={selectedQuestionIds.length === filteredQuestions.length}
                ref={(el) => {
                  if (el) {
                    el.indeterminate =
                      selectedQuestionIds.length > 0 &&
                      selectedQuestionIds.length < filteredQuestions.length;
                  }
                }}
                onChange={handleSelectAllToggle}
                className="w-4 h-4 rounded text-primary focus:ring-primary border-slate-300 cursor-pointer"
              />
              <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                {selectedQuestionIds.length > 0
                  ? `Selected ${selectedQuestionIds.length} of ${filteredQuestions.length} questions`
                  : `Select All (${filteredQuestions.length} questions)`}
              </span>
            </div>
          )}

          {/* Questions List */}
          <div className="overflow-x-auto space-y-4">
            {filteredQuestions.map((q) => (
              <QuestionRow
                key={q.id}
                question={q}
                isSelected={selectedQuestionIds.includes(q.id)}
                onSelectToggle={(checked) => handleQuestionSelectToggle(q.id, checked)}
                handleDelete={() => handleDeleteQuestion(q.id)}
                refreshQuestions={() => fetchQuestionsForBank(selectedBank)}
              />
            ))}
            
            {filteredQuestions.length === 0 && (
              <div className="rounded-[32px] border border-slate-205 bg-white p-12 text-center shadow-sm">
                <FileText className="mx-auto text-slate-300 mb-4" size={48} />
                <h3 className="font-bold text-slate-700 text-base">No Questions Found</h3>
                <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto leading-relaxed">
                  {questions.length === 0 
                    ? "Start creating questions to seed this bank."
                    : "No questions match your search queries or filter."}
                </p>
                {questions.length === 0 && selectedBank !== "unassigned" && (
                  <button
                    onClick={() => {
                      navigate(`/orgadmin/question-bank/create-question?bankId=${selectedBank.id}`);
                    }}
                    className="mt-4 bg-primary text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-[#8349E0] transition inline-flex items-center gap-1.5 cursor-pointer border-0 shadow-sm"
                  >
                    <Plus size={14} /> Create Question
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal for Create/Edit Question Bank */}
      {showBankModal && (
        <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md brand-card shadow-2xl overflow-hidden">
            <div className="p-6 bg-slate-50 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-800">
                {bankModalMode === "create" ? "Create Question Bank" : "Edit Question Bank"}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Enter the details of your question bank container.
              </p>
            </div>

            <form onSubmit={handleBankSubmit} className="p-6 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Bank Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Algorithms & Data Structures"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="brand-input"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Description
                </label>
                <textarea
                  placeholder="Describe the content scope of this bank..."
                  value={bankDescription}
                  onChange={(e) => setBankDescription(e.target.value)}
                  rows={4}
                  className="brand-input"
                />
                <div className={`text-xs mt-1 font-semibold ${getWordCount(bankDescription) > 250 ? "text-red-500" : "text-slate-400"}`}>
                  Word count: {getWordCount(bankDescription)} / 250
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBankModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary hover:bg-[#8349E0] text-white rounded-xl text-sm font-semibold shadow-md transition cursor-pointer"
                >
                  {bankModalMode === "create" ? "Create" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Upload Modal */}
      {showBulkModal && selectedBank && (
        <BulkUploadModal
          bankId={selectedBank.id}
          onClose={() => setShowBulkModal(false)}
          onSuccess={() => fetchQuestionsForBank(selectedBank)}
        />
      )}

      {/* Confirmation Dialog Popup */}
      <ConfirmModal
        isOpen={confirmConfig.isOpen}
        title={confirmConfig.title}
        message={confirmConfig.message}
        onConfirm={confirmConfig.onConfirm}
        onCancel={() => setConfirmConfig((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}

export default QuestionBank;

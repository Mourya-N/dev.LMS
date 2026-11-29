import React, { useEffect, useState } from "react";
import { ListChecks, FileText, Code, Check, X, Copy, Trash2, Plus, ArrowLeft } from "lucide-react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { addQuestion, editQuestionById, addQuestionsBulk } from "../../../services/OrgAdminService";
import { toast } from "react-toastify";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { v4 as uuidv4 } from "uuid";
import SearchableSelect from "../../common-components/SearchableSelect";
import { getWordCount } from "../../../utils/textUtils";

function CreateQuestion() {
  const navigate = useNavigate();
  const location = useLocation();
  const { auth } = useAuth();

  // if navigated from Edit
  const incoming = location.state?.question || null;
  const isEdit = location.state?.mode === "edit" && !!incoming?.id;

  const queryParams = new URLSearchParams(location.search);
  const bankIdParam = queryParams.get("bankId");

  const [saving, setSaving] = useState(false);

  // We maintain an array of questions. In edit mode, it will always have exactly 1 question.
  const [questions, setQuestions] = useState([
    {
      id: uuidv4(),
      type: "LONG_ANSWER",
      title: "",
      description: "",
      difficulty: "EASY",
      topic: "",
      createdBy: auth?.organizationId || 10,
      tags: [],
      options: [{ id: uuidv4(), optionText: "", correct: false }],
      codingTestCases: [{ input: "", expectedOutput: "", isSample: false }],
      keyAnswer: "",
      questionBankId: bankIdParam ? Number(bankIdParam) : null,
    },
  ]);

  const [activeQuestionId, setActiveQuestionId] = useState(questions[0].id);

  // Prefill when editing
  useEffect(() => {
    if (!isEdit) return;
    const q = incoming;

    const editQ = {
      id: q.id,
      type: q.type || "LONG_ANSWER",
      title: q.title || "",
      description: q.description || "",
      difficulty: q.difficulty || "EASY",
      topic: q.topic || "",
      createdBy: q.createdBy ?? auth.organizationId,
      tags: Array.isArray(q.tags) ? q.tags : [],
      options:
        q.type === "MCQ" && Array.isArray(q.options) && q.options.length
          ? q.options.map((o) => ({
              id: o.id ?? uuidv4(),
              optionText: o.optionText ?? o.text ?? "",
              correct: Boolean(o.correct),
            }))
          : [{ id: uuidv4(), optionText: "", correct: false }],
      codingTestCases:
        q.type === "CODING" && Array.isArray(q.codingTestCases) && q.codingTestCases.length
          ? q.codingTestCases.map((tc) => ({
              input: tc.input ?? "",
              expectedOutput: tc.expectedOutput ?? "",
              isSample: Boolean(tc.isSample),
            }))
          : [{ input: "", expectedOutput: "", isSample: false }],
      keyAnswer: q.keyAnswer || "",
      questionBankId: q.questionBankId || null,
    };

    setQuestions([editQ]);
    setActiveQuestionId(editQ.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit]);

  const activeQuestion = questions.find((q) => q.id === activeQuestionId) || questions[0] || {};

  // -------------------- Handlers --------------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    setQuestions((prev) =>
      prev.map((q) => (q.id === activeQuestionId ? { ...q, [name]: value } : q))
    );
  };

  const handleTagsChange = (e) => {
    const value = e.target.value;
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === activeQuestionId
          ? { ...q, tags: value.split(",").map((tag) => tag.trim()) }
          : q
      )
    );
  };

  const setQuestionType = (type) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === activeQuestionId ? { ...q, type } : q))
    );
  };

  // MCQ Options
  const handleOptionsChange = (index, field, value) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== activeQuestionId) return q;
        const updatedOptions = [...q.options];
        updatedOptions[index] = {
          ...updatedOptions[index],
          [field]: field === "correct" ? Boolean(value) : value,
        };
        return { ...q, options: updatedOptions };
      })
    );
  };

  const addOption = () => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== activeQuestionId) return q;
        return {
          ...q,
          options: [...q.options, { id: uuidv4(), optionText: "", correct: false }],
        };
      })
    );
  };

  const removeOption = (index) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== activeQuestionId) return q;
        return {
          ...q,
          options: q.options.filter((_, i) => i !== index),
        };
      })
    );
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== activeQuestionId) return q;
        const newOptions = Array.from(q.options);
        const [moved] = newOptions.splice(result.source.index, 1);
        newOptions.splice(result.destination.index, 0, moved);
        return { ...q, options: newOptions };
      })
    );
  };

  // Coding Test Cases
  const handleTestCasesChange = (index, field, value) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== activeQuestionId) return q;
        const updatedTestCases = [...q.codingTestCases];
        updatedTestCases[index] = {
          ...updatedTestCases[index],
          [field]: field === "isSample" ? Boolean(value) : value,
        };
        return { ...q, codingTestCases: updatedTestCases };
      })
    );
  };

  const addTestCase = () => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== activeQuestionId) return q;
        return {
          ...q,
          codingTestCases: [
            ...q.codingTestCases,
            { input: "", expectedOutput: "", isSample: false },
          ],
        };
      })
    );
  };

  const removeTestCase = (index) => {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== activeQuestionId) return q;
        return {
          ...q,
          codingTestCases: q.codingTestCases.filter((_, i) => i !== index),
        };
      })
    );
  };

  // Multi-Question List actions
  const handleAddQuestion = () => {
    const newQuestion = {
      id: uuidv4(),
      type: "LONG_ANSWER",
      title: "",
      description: "",
      difficulty: "EASY",
      topic: "",
      createdBy: auth?.organizationId || 10,
      tags: [],
      options: [{ id: uuidv4(), optionText: "", correct: false }],
      codingTestCases: [{ input: "", expectedOutput: "", isSample: false }],
      keyAnswer: "",
      questionBankId: bankIdParam ? Number(bankIdParam) : null,
    };
    setQuestions((prev) => [...prev, newQuestion]);
    setActiveQuestionId(newQuestion.id);
  };

  const handleDuplicateQuestion = (id, e) => {
    e.stopPropagation();
    const targetQ = questions.find((q) => q.id === id);
    if (!targetQ) return;
    const duplicated = {
      ...targetQ,
      id: uuidv4(),
      title: targetQ.title ? `${targetQ.title} (Copy)` : "Untitled Question (Copy)",
      options: (targetQ.options || []).map((o) => ({ ...o, id: uuidv4() })),
      codingTestCases: (targetQ.codingTestCases || []).map((tc) => ({ ...tc })),
    };
    setQuestions((prev) => {
      const idx = prev.findIndex((q) => q.id === id);
      const next = [...prev];
      next.splice(idx + 1, 0, duplicated);
      return next;
    });
    setActiveQuestionId(duplicated.id);
  };

  const handleDeleteQuestion = (id, e) => {
    e.stopPropagation();
    if (questions.length <= 1) return;

    let nextActiveId = activeQuestionId;
    if (activeQuestionId === id) {
      const idx = questions.findIndex((q) => q.id === id);
      const nextIdx = idx === 0 ? 1 : idx - 1;
      nextActiveId = questions[nextIdx].id;
    }

    setQuestions((prev) => prev.filter((q) => q.id !== id));
    setActiveQuestionId(nextActiveId);
  };

  // -------------------- Validate & Payload --------------------
  const validate = () => {
    for (let idx = 0; idx < questions.length; idx++) {
      const q = questions[idx];
      const qLabel = `Question #${idx + 1} (${q.title || "Untitled"})`;

      if (!q.title?.trim() || !q.description?.trim() || !q.topic?.trim()) {
        toast.error(`${qLabel}: Please fill all mandatory fields (Title, Description, Topic).`);
        setActiveQuestionId(q.id);
        return false;
      }
      const descWordCount = getWordCount(q.description);
      if (descWordCount > 250) {
        toast.error(`${qLabel}: Description cannot exceed 250 words (currently ${descWordCount} words).`);
        setActiveQuestionId(q.id);
        return false;
      }
      if (q.type === "LONG_ANSWER" && !q.keyAnswer?.trim()) {
        toast.error(`${qLabel}: Please provide a key answer.`);
        setActiveQuestionId(q.id);
        return false;
      }
      if (q.type === "MCQ") {
        if (q.options.length < 2) {
          toast.error(`${qLabel}: MCQ must have at least 2 options.`);
          setActiveQuestionId(q.id);
          return false;
        }
        const hasValidText = q.options.every((o) => o.optionText?.trim());
        if (!hasValidText) {
          toast.error(`${qLabel}: Please fill in text for all options.`);
          setActiveQuestionId(q.id);
          return false;
        }
        if (!q.options.some((o) => o.correct)) {
          toast.error(`${qLabel}: Please mark one option as correct.`);
          setActiveQuestionId(q.id);
          return false;
        }
      }
      if (q.type === "CODING") {
        if (!q.codingTestCases || q.codingTestCases.length === 0) {
          toast.error(`${qLabel}: Coding question must have at least 1 test case.`);
          setActiveQuestionId(q.id);
          return false;
        }
        const hasValidCases = q.codingTestCases.every((tc) => tc.input?.trim() && tc.expectedOutput?.trim());
        if (!hasValidCases) {
          toast.error(`${qLabel}: Please fill input and expected output for all test cases.`);
          setActiveQuestionId(q.id);
          return false;
        }
      }
    }
    return true;
  };

  const buildPayload = () => {
    if (isEdit) {
      const q = questions[0];
      const base = {
        title: q.title,
        description: q.description,
        difficulty: q.difficulty,
        topic: q.topic,
        createdBy: q.createdBy,
        organizationId: auth?.organizationId,
        tags: q.tags,
        type: q.type,
        questionBankId: q.questionBankId || null,
      };

      if (q.type === "LONG_ANSWER") {
        base.keyAnswer = q.keyAnswer;
      }
      if (q.type === "MCQ") {
        base.options = q.options.map((o) => ({
          id: o.id ?? null,
          optionText: o.optionText,
          correct: o.correct,
        }));
      }
      if (q.type === "CODING") {
        base.codingTestCases = q.codingTestCases.map((tc) => ({
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          isSample: !!tc.isSample,
        }));
      }
      return base;
    }

    return questions.map((q) => {
      const base = {
        title: q.title,
        description: q.description,
        difficulty: q.difficulty,
        topic: q.topic,
        createdBy: q.createdBy || auth?.organizationId || 10,
        organizationId: auth?.organizationId,
        tags: q.tags,
        type: q.type,
        questionBankId: q.questionBankId || null,
      };

      if (q.type === "LONG_ANSWER") {
        base.keyAnswer = q.keyAnswer;
      }
      if (q.type === "MCQ") {
        base.options = q.options.map((o) => ({
          optionText: o.optionText,
          correct: o.correct,
        }));
      }
      if (q.type === "CODING") {
        base.codingTestCases = q.codingTestCases.map((tc) => ({
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          isSample: !!tc.isSample,
        }));
      }
      return base;
    });
  };

  // -------------------- Submit --------------------
  const handleSubmit = async () => {
    if (!validate()) return;

    const payload = buildPayload();

    try {
      setSaving(true);
      if (isEdit) {
        await editQuestionById(incoming.id, payload);
        toast.success("Question updated successfully");
      } else {
        if (payload.length === 1) {
          await addQuestion(payload[0]);
          toast.success("Question added successfully");
        } else {
          await addQuestionsBulk(payload);
          toast.success(`Successfully added ${payload.length} questions!`);
        }
      }
      navigate("/orgadmin/question-bank");
    } catch (error) {
      console.error(error);
      toast.error(isEdit ? "Failed to update question" : "Failed to add question(s)");
    } finally {
      setSaving(false);
    }
  };

  const getBadgeColor = (type) => {
    switch (type) {
      case "MCQ":
        return "bg-blue-50 text-blue-600 border border-blue-100";
      case "CODING":
        return "bg-emerald-50 text-emerald-600 border border-emerald-100";
      default:
        return "bg-amber-50 text-amber-600 border border-amber-100";
    }
  };

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case "EASY":
        return "text-green-600";
      case "MEDIUM":
        return "text-orange-500";
      default:
        return "text-red-500";
    }
  };

  // -------------------- JSX --------------------
  return (
    <div className="p-6 m-6 bg-slate-50 border border-slate-200/60 rounded-xl shadow-sm font-inter">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/orgadmin/question-bank")}
            className="p-2 hover:bg-slate-200 rounded-lg transition"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="font-semibold text-2xl text-slate-800">
              {isEdit ? "Edit Question" : "Create New Questions"}
            </h1>
            <p className="text-xs text-slate-500">
              {isEdit
                ? "Modify your existing question details."
                : "Add and design multiple questions to upload in bulk."}
            </p>
          </div>
        </div>
        <div className="flex gap-2 items-center text-sm">
          {!isEdit && (
            <button
              type="button"
              className="rounded-lg px-4 py-1.5 shadow-[0_0_2px_0_rgba(0,0,0,0.5)] bg-white hover:bg-slate-100 cursor-pointer transition text-slate-700 font-semibold"
              onClick={() => {
                if (window.confirm("Are you sure you want to discard all questions and start fresh?")) {
                  const initialId = uuidv4();
                  setQuestions([
                    {
                      id: initialId,
                      type: "LONG_ANSWER",
                      title: "",
                      description: "",
                      difficulty: "EASY",
                      topic: "",
                      createdBy: auth?.organizationId || 10,
                      tags: [],
                      options: [{ id: uuidv4(), optionText: "", correct: false }],
                      codingTestCases: [{ input: "", expectedOutput: "", isSample: false }],
                      keyAnswer: "",
                    },
                  ]);
                  setActiveQuestionId(initialId);
                }
              }}
            >
              Discard Changes
            </button>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className={`rounded-lg px-4 py-1.5 text-white cursor-pointer font-semibold shadow-sm transition ${
              saving ? "bg-[#bfa0ff] cursor-not-allowed" : "bg-primary hover:bg-[#8545e6]"
            }`}
          >
            {saving ? (isEdit ? "Updating…" : "Saving…") : isEdit ? "Update" : "Save Questions"}
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 mt-6">
        {/* Left Sidebar - Multi-Question Selection (Creation mode only) */}
        {!isEdit && (
          <div className="w-full lg:w-80 flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden shrink-0 h-64 lg:h-[calc(100vh-230px)] shadow-sm">
            <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
              <span className="font-semibold text-sm text-slate-700">Question Drafts</span>
              <span className="bg-purple-100 text-primary text-[11px] font-bold px-2 py-0.5 rounded-full">
                {questions.length}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {questions.map((q, idx) => {
                const isActive = q.id === activeQuestionId;
                return (
                  <div
                    key={q.id}
                    onClick={() => setActiveQuestionId(q.id)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-lg border transition cursor-pointer group relative ${
                      isActive
                        ? "border-primary bg-purple-50/30 shadow-[0_0_0_1px_#9D5CFF]"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex flex-col gap-1 w-[70%]">
                      <span className="font-medium text-slate-800 text-sm truncate">
                        {idx + 1}. {q.title || <span className="text-slate-400 italic">Untitled Question</span>}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${getBadgeColor(q.type)}`}>
                          {q.type === "LONG_ANSWER" ? "LONG ANSWER" : q.type}
                        </span>
                        <span className={`text-[10px] font-semibold ${getDifficultyColor(q.difficulty)}`}>
                          {q.difficulty}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition duration-150">
                      <button
                        title="Duplicate Question"
                        onClick={(e) => handleDuplicateQuestion(q.id, e)}
                        className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-primary transition"
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        title="Delete Question"
                        disabled={questions.length <= 1}
                        onClick={(e) => handleDeleteQuestion(q.id, e)}
                        className={`p-1 hover:bg-slate-100 rounded transition ${
                          questions.length <= 1 ? "text-slate-200 cursor-not-allowed" : "text-slate-400 hover:text-red-500"
                        }`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="p-3 border-t border-slate-100 bg-white">
              <button
                type="button"
                onClick={handleAddQuestion}
                className="w-full py-2 flex items-center justify-center gap-1.5 border border-dashed border-primary text-primary bg-purple-50/10 hover:bg-purple-50 rounded-lg font-semibold text-xs transition cursor-pointer"
              >
                <Plus size={14} />
                <span>Add Question</span>
              </button>
            </div>
          </div>
        )}

        {/* Right Form Area */}
        <div className="flex-1 bg-white border border-slate-200 rounded-xl p-6 overflow-y-auto shadow-sm h-[calc(100vh-230px)]">
          {/* Question Type Selection */}
          <div className="mb-6">
            <span className="font-semibold text-slate-700">Question Type</span>
            <div className="flex items-center gap-3 mt-2">
              {[
                { type: "LONG_ANSWER", icon: <FileText size={20} />, label: "Long Answer" },
                { type: "MCQ", icon: <ListChecks size={20} />, label: "MCQ" },
                { type: "CODING", icon: <Code size={20} />, label: "Coding" },
              ].map((qt) => {
                const isSelected = activeQuestion.type === qt.type;
                return (
                  <div
                    key={qt.type}
                    onClick={() => setQuestionType(qt.type)}
                    className={`relative border flex flex-col gap-2 text-xs font-bold w-[100px] h-[90px] justify-center items-center rounded-xl cursor-pointer transition-all ${
                      isSelected
                        ? "border-primary bg-purple-50/20 text-primary shadow-[0_0_0_1px_#9D5CFF]"
                        : "border-slate-200 hover:bg-slate-50 text-slate-600"
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute flex items-center justify-center top-1.5 right-1.5 bg-primary rounded-full w-4 h-4">
                        <Check size={10} color="#fff" />
                      </div>
                    )}
                    {qt.icon}
                    <span>{qt.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Question Fields */}
          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-semibold text-slate-700">Question Title *</label>
              <input
                className="px-3 py-2 border border-slate-200 hover:border-slate-300 focus:border-primary rounded-lg text-sm outline-none transition"
                type="text"
                name="title"
                value={activeQuestion.title || ""}
                onChange={handleChange}
                placeholder="Enter the question title"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-semibold text-slate-700">Description / Details *</label>
              <textarea
                className="px-3 py-2 border border-slate-200 hover:border-slate-300 focus:border-primary rounded-lg text-sm outline-none transition"
                name="description"
                value={activeQuestion.description || ""}
                onChange={handleChange}
                placeholder="Enter the full question prompt and explanation"
                rows={4}
              />
              <div className={`text-xs mt-1 font-semibold ${getWordCount(activeQuestion.description) > 250 ? "text-red-500" : "text-slate-400"}`}>
                Word count: {getWordCount(activeQuestion.description)} / 250
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-semibold text-slate-700">Topic *</label>
              <input
                className="px-3 py-2 border border-slate-200 hover:border-slate-300 focus:border-primary rounded-lg text-sm outline-none transition"
                type="text"
                name="topic"
                value={activeQuestion.topic || ""}
                onChange={handleChange}
                placeholder="Enter the topic (e.g. Arrays, React Hooks, Databases)"
              />
            </div>

            {/* Difficulty & Tags */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-700">Difficulty</label>
                <SearchableSelect
                  value={activeQuestion.difficulty || "EASY"}
                  onChange={(val) => setQuestions((prev) => prev.map((q) => q.id === activeQuestionId ? { ...q, difficulty: val } : q))}
                  placeholder="Select Difficulty"
                  options={[
                    { value: "EASY", label: "EASY" },
                    { value: "MEDIUM", label: "MEDIUM" },
                    { value: "HARD", label: "HARD" }
                  ]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-semibold text-slate-700">Tags (comma separated)</label>
                <input
                  type="text"
                  name="tags"
                  placeholder="e.g. recursion, javascript, logic"
                  value={(activeQuestion.tags || []).join(",")}
                  onChange={handleTagsChange}
                  className="px-3 py-2 border border-slate-200 hover:border-slate-300 focus:border-primary rounded-lg text-sm outline-none transition"
                />
              </div>
            </div>

            {/* Key Answer for LONG ANSWER */}
            {activeQuestion.type === "LONG_ANSWER" && (
              <div className="flex flex-col gap-1.5 pt-4">
                <label className="font-semibold text-slate-700">Key Answer / Sample Response *</label>
                <textarea
                  name="keyAnswer"
                  value={activeQuestion.keyAnswer || ""}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Provide sample/expected answer to help evaluation"
                  className="px-3 py-2 border border-slate-200 hover:border-slate-300 focus:border-primary rounded-lg text-sm outline-none transition"
                />
              </div>
            )}

            {/* Options for MCQ */}
            {activeQuestion.type === "MCQ" && (
              <div className="pt-4 border-t border-slate-100">
                <span className="font-semibold text-slate-700 block mb-2">Options *</span>
                <DragDropContext onDragEnd={handleDragEnd}>
                  <Droppable droppableId="options">
                    {(provided) => (
                      <div {...provided.droppableProps} ref={provided.innerRef} className="flex flex-col gap-3">
                        {(activeQuestion.options || []).map((opt, idx) => (
                          <Draggable key={String(opt.id)} draggableId={String(opt.id)} index={idx}>
                            {(provided) => (
                              <div className="flex items-center gap-2">
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  className="flex w-full items-center justify-between border border-slate-200 rounded-lg px-3 py-2 bg-white hover:border-slate-300 focus-within:border-primary transition-all"
                                >
                                  <div {...provided.dragHandleProps} className="cursor-grab text-gray-400 pr-2 select-none">
                                    ::
                                  </div>
                                  <input
                                    type="radio"
                                    name={`mcq-option-${activeQuestion.id}`}
                                    className="w-4 h-4 ml-1 cursor-pointer accent-[#9D5CFF]"
                                    checked={opt.correct}
                                    onChange={() => {
                                      const updatedOptions = activeQuestion.options.map((o, i) => ({
                                        ...o,
                                        correct: i === idx,
                                      }));
                                      setQuestions((prev) =>
                                        prev.map((q) =>
                                          q.id === activeQuestionId ? { ...q, options: updatedOptions } : q
                                        )
                                      );
                                    }}
                                  />
                                  <input
                                    type="text"
                                    value={opt.optionText || ""}
                                    onChange={(e) => handleOptionsChange(idx, "optionText", e.target.value)}
                                    placeholder={`Option ${idx + 1}`}
                                    className="flex-1 mx-3 text-sm outline-none bg-transparent"
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeOption(idx)}
                                  disabled={activeQuestion.options.length <= 1}
                                  className="text-slate-400 hover:text-red-500 disabled:opacity-30 disabled:cursor-not-allowed transition p-1"
                                >
                                  <X size={20} />
                                </button>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </DragDropContext>
                <button
                  type="button"
                  onClick={addOption}
                  className="mt-3 px-3 py-1.5 text-xs font-semibold bg-purple-50 text-primary border border-primary/30 hover:bg-purple-100/50 rounded-lg transition"
                >
                  + Add Option
                </button>
              </div>
            )}

            {/* Test Cases for CODING */}
            {activeQuestion.type === "CODING" && (
              <div className="pt-4 border-t border-slate-100">
                <span className="font-semibold text-slate-700 block mb-2">Test Cases *</span>
                <div className="flex flex-col gap-3">
                  {(activeQuestion.codingTestCases || []).map((tc, idx) => (
                    <div key={idx} className="flex flex-col gap-3 p-4 border border-slate-200 rounded-xl bg-slate-50/30 relative">
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-xs text-slate-500">Test Case #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeTestCase(idx)}
                          disabled={activeQuestion.codingTestCases.length <= 1}
                          className="text-slate-400 hover:text-red-500 disabled:opacity-30 disabled:cursor-not-allowed transition"
                        >
                          <X size={18} />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-semibold text-slate-600">Input</label>
                          <input
                            type="text"
                            value={tc.input || ""}
                            onChange={(e) => handleTestCasesChange(idx, "input", e.target.value)}
                            placeholder="Input arguments"
                            className="px-3 py-1.5 text-sm border border-slate-200 focus:border-primary rounded-lg outline-none bg-white transition"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-semibold text-slate-600">Expected Output</label>
                          <input
                            type="text"
                            value={tc.expectedOutput || ""}
                            onChange={(e) => handleTestCasesChange(idx, "expectedOutput", e.target.value)}
                            placeholder="Expected console output / return value"
                            className="px-3 py-1.5 text-sm border border-slate-200 focus:border-primary rounded-lg outline-none bg-white transition"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <SearchableSelect
                          value={String(tc.isSample)}
                          onChange={(val) => handleTestCasesChange(idx, "isSample", val === "true")}
                          placeholder="Select Case Type"
                          options={[
                            { value: "true", label: "Sample Test Case" },
                            { value: "false", label: "Hidden Test Case" }
                          ]}
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addTestCase}
                    className="mt-2 w-fit px-3 py-1.5 text-xs font-semibold bg-purple-50 text-primary border border-primary/30 hover:bg-purple-100/50 rounded-lg transition"
                  >
                    + Add Test Case
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateQuestion;

import React, { useEffect, useState } from "react";
import { X, Plus, Trash2, Check, ListChecks, FileText } from "lucide-react";
import { toast } from "react-toastify";
import { v4 as uuidv4 } from "uuid";
import { saveAssignmentQuestions, getAssignmentQuestionsForAdmin } from "../../services/OrgAdminService";
import { getWordCount } from "../../utils/textUtils";

const CreateAssignmentModal = ({ content, onClose }) => {
  const [questions, setQuestions] = useState([]);
  const [timer, setTimer] = useState(0); // 0 means no timer
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchExistingQuestions();
  }, [content.id]);

  const fetchExistingQuestions = async () => {
    try {
      const response = await getAssignmentQuestionsForAdmin(content.id);
      if (response.data && response.data.length > 0) {
        // Assume the backend might send timer info in the first question or we might need to adjust this
        // if the backend structure changes to { timer, questions }. For now, we follow the user's request.
        setQuestions(response.data.map(q => ({
          ...q,
          marks: q.marks || 1,
          tempId: uuidv4(), // use tempId for internal tracking
          options: q.options ? q.options.map(o => ({ ...o, tempId: uuidv4() })) : []
        })));
        // If timer is available in the first question or elsewhere, set it
        if (response.data[0]?.timer !== undefined && response.data[0]?.timer !== null) {
          setTimer(response.data[0].timer);
        }
        // Do not add a default empty question
      }
    } catch (error) {
      console.error("Error fetching questions:", error);
      toast.error("Failed to load existing questions");
    } finally {
      setLoading(false);
    }
  };

  const addQuestion = () => {
    setQuestions(prev => [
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
        published: false
      }
    ]);
  };

  const removeQuestion = (tempId) => {
    setQuestions(prev => prev.filter(q => q.tempId !== tempId));
  };

  const handleQuestionChange = (tempId, field, value) => {
    setQuestions(prev => prev.map(q => q.tempId === tempId ? { ...q, [field]: value } : q));
  };

  const addOption = (qTempId) => {
    setQuestions(prev => prev.map(q => {
      if (q.tempId === qTempId) {
        return {
          ...q,
          options: [...q.options, { tempId: uuidv4(), optionText: "", correct: false }]
        };
      }
      return q;
    }));
  };

  const removeOption = (qTempId, oTempId) => {
    setQuestions(prev => prev.map(q => {
      if (q.tempId === qTempId) {
        return {
          ...q,
          options: q.options.filter(o => o.tempId !== oTempId)
        };
      }
      return q;
    }));
  };

  const handleOptionChange = (qTempId, oTempId, field, value) => {
    setQuestions(prev => prev.map(q => {
      if (q.tempId === qTempId) {
        const updatedOptions = q.options.map(o => {
          if (o.tempId === oTempId) {
            return { ...o, [field]: value };
          }
          // If marking as correct, unmark others for MCQ
          if (field === "correct" && value === true && q.type === "MCQ") {
            return { ...o, correct: false };
          }
          return o;
        });
        
        // Re-apply the correct flag for the specific option if it was just changed to true
        if (field === "correct" && value === true && q.type === "MCQ") {
          updatedOptions.find(o => o.tempId === oTempId).correct = true;
        }

        return { ...q, options: updatedOptions };
      }
      return q;
    }));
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
        if (!q.options.some(o => o.correct)) {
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
      const payload = questions.map(q => ({
        title: q.title,
        description: q.description,
        type: q.type,
        difficulty: q.difficulty,
        marks: q.marks,
        timer: timer, // attach timer to each question or handle as needed by backend
        keyAnswer: q.keyAnswer,
        published: q.published,
        options: q.type === "MCQ" ? q.options.map(o => ({
          optionText: o.optionText,
          correct: o.correct
        })) : null
      }));
      await saveAssignmentQuestions(content.id, payload);
      toast.success("Assignment questions saved successfully!");
      onClose();
    } catch (error) {
      console.error("Error saving questions:", error);
      toast.error("Failed to save questions");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-sm bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b flex justify-between items-center bg-primary/5">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-violet-900">Assignment Questions</h2>
            <p className="text-sm text-primary mt-1">For: {content.title}</p>
          </div>
          
          {/* Timer Section */}
          <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-primary/20 mr-6">
            <label className="text-sm font-bold text-violet-900 whitespace-nowrap">Timer (min):</label>
            <input 
              type="number"
              min="0"
              value={timer}
              onChange={(e) => setTimer(parseInt(e.target.value) || 0)}
              className="w-16 p-1 text-center border-b-2 border-violet-600 focus:outline-none font-bold text-primary"
            />
          </div>

          <button onClick={onClose} className="p-2 hover:bg-primary/10 rounded-full transition-colors text-violet-900">
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-gray-50">
          {questions.map((q, qIdx) => (
            <div key={q.tempId} className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm relative group">
              <button 
                onClick={() => removeQuestion(q.tempId)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
              >
                <Trash2 size={20} />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Question Info */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Question {qIdx + 1} Title *</label>
                    <input
                      type="text"
                      value={q.title}
                      onChange={(e) => handleQuestionChange(q.tempId, "title", e.target.value)}
                      placeholder="Enter the question"
                      className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                    <textarea
                      value={q.description}
                      onChange={(e) => handleQuestionChange(q.tempId, "description", e.target.value)}
                      placeholder="Additional details (optional)"
                      rows={2}
                      className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-sm"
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
                          onClick={() => handleQuestionChange(q.tempId, "type", "MCQ")}
                          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all text-sm font-medium ${
                            q.type === "MCQ" ? "bg-primary/90 text-white border-violet-600" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          <ListChecks size={16} /> MCQ
                        </button>
                        <button
                          onClick={() => handleQuestionChange(q.tempId, "type", "LONG_ANSWER")}
                          className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border transition-all text-sm font-medium ${
                            q.type === "LONG_ANSWER" ? "bg-primary/90 text-white border-violet-600" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                          }`}
                        >
                          <FileText size={16} /> Text
                        </button>
                      </div>
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Difficulty</label>
                      <select
                        value={q.difficulty}
                        onChange={(e) => handleQuestionChange(q.tempId, "difficulty", e.target.value)}
                        className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-sm"
                      >
                        <option value="EASY">Easy</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HARD">Hard</option>
                      </select>
                    </div>
                    <div className="w-20">
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Marks</label>
                      <input
                        type="number"
                        min="1"
                        value={q.marks}
                        onChange={(e) => handleQuestionChange(q.tempId, "marks", parseInt(e.target.value) || 1)}
                        className="w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none text-sm text-center font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Answer Options / Key Answer */}
                <div className="bg-gray-50 rounded-xl p-5 border border-dashed border-gray-300">
                  {q.type === "MCQ" ? (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-bold text-gray-700">Options</span>
                        <button 
                          onClick={() => addOption(q.tempId)}
                          className="text-xs font-bold text-primary hover:text-violet-800 flex items-center gap-1"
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
                            className="flex-1 p-2 text-sm border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                          />
                          {q.options.length > 1 && (
                            <button onClick={() => removeOption(q.tempId, opt.tempId)} className="text-gray-400 hover:text-red-500">
                              <X size={16} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <label className="block text-sm font-bold text-gray-700">Key Answer *</label>
                      <textarea
                        value={q.keyAnswer}
                        onChange={(e) => handleQuestionChange(q.tempId, "keyAnswer", e.target.value)}
                        placeholder="Enter the correct answer for evaluation"
                        rows={6}
                        className="w-full p-3 text-sm border rounded-lg focus:ring-2 focus:ring-violet-500 outline-none bg-white"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          <button
            onClick={addQuestion}
            className="w-full py-4 border-2 border-dashed border-primary/20 rounded-xl text-primary hover:bg-primary/5 hover:border-violet-300 transition-all flex items-center justify-center gap-2 font-semibold"
          >
            <Plus size={20} /> Add Another Question
          </button>
        </div>

        {/* Footer */}
        <div className="p-6 border-t flex justify-end gap-3 bg-white">
          <button
            onClick={onClose}
            className="px-6 py-2.5 border rounded-xl hover:bg-gray-50 transition-colors font-medium text-gray-700"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className={`px-8 py-2.5 bg-primary/90 text-white rounded-xl hover:bg-violet-700 transition-all font-semibold flex items-center gap-2 ${
              saving ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {saving ? "Saving..." : <><Check size={20} /> Save Questions</>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateAssignmentModal;

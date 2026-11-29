import React, { useState } from "react";
import { addQuestion } from "../../../services/OrgAdminService";
import { useAuth } from "../../../context/AuthContext";
import { toast } from "react-toastify";
import SearchableSelect from "../../common-components/SearchableSelect";
import { getWordCount } from "../../../utils/textUtils";

const QUESTION_TYPES = ["MCQ", "LONG_ANSWER", "CODING"];

function AddQuestionModal({ onClose }) {
  const {auth} = useAuth();
  const [questionType, setQuestionType] = useState("MCQ");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    difficulty: "EASY",
    topic: "",
    createdBy: 10, 
    tags: [],
    options: [{ id: null, optionText: "", correct: false }],
    codingTestCases: [{ input: "", expectedOutput: "", isSample: false }],
    keyAnswer: "",
  });

  // console.log("ID:", auth.adminId);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleOptionsChange = (index, field, value) => {
    const updatedOptions = [...formData.options];
    updatedOptions[index][field] =
      field === "correct" ? value === "true" : value;
    setFormData((prev) => ({ ...prev, options: updatedOptions }));
  };

  const handleTestCasesChange = (index, field, value) => {
    const updatedTestCases = [...formData.codingTestCases];
    updatedTestCases[index][field] =
      field === "isSample" ? value === "true" : value;
    setFormData((prev) => ({ ...prev, codingTestCases: updatedTestCases }));
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.description || !formData.topic) {
      alert("Please fill all mandatory fields.");
      return;
    }
    const descWordCount = getWordCount(formData.description);
    if (descWordCount > 250) {
      alert(`Description cannot exceed 250 words (currently ${descWordCount} words).`);
      return;
    }
    if (questionType === "LONG_ANSWER" && !formData.keyAnswer) {
      alert("Please provide a key answer.");
      return;
    }

    const payload = { ...formData, type: questionType };

    console.log("PAYLOAD", payload);

    try {
      await addQuestion(payload);
      onClose();
      toast.success("Question Added Successfully");
      //alert("Question Added Successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to add question");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
      <div className="bg-white p-6 rounded w-full max-w-2xl space-y-4">
        <h2 className="text-xl font-semibold">Add Question</h2>

        <div>
          <label className="block">Title</label>
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>

        <div>
          <label className="block">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
          <div className={`text-xs mt-1 font-semibold ${getWordCount(formData.description) > 250 ? "text-red-500" : "text-slate-400"}`}>
            Word count: {getWordCount(formData.description)} / 250
          </div>
        </div>

        <div>
          <label className="block">Question Type</label>
          <SearchableSelect
            value={questionType}
            onChange={setQuestionType}
            placeholder="Select Question Type"
            options={QUESTION_TYPES.map((type) => ({ value: type, label: type }))}
          />
        </div>

        {/* Conditional Inputs based on Question Type */}
        {questionType === "MCQ" && (
          <div>
            <h3 className="font-medium mb-2">Options</h3>
            {formData.options.map((opt, index) => (
              <div key={index} className="flex items-center gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Option Text"
                  value={opt.optionText}
                  onChange={(e) =>
                    handleOptionsChange(index, "optionText", e.target.value)
                  }
                  className="border p-2 rounded w-full"
                />
                <SearchableSelect
                  value={opt.correct.toString()}
                  onChange={(val) => handleOptionsChange(index, "correct", val)}
                  placeholder="Correctness"
                  options={[
                    { value: "false", label: "Incorrect" },
                    { value: "true", label: "Correct" }
                  ]}
                />
              </div>
            ))}
            <button
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  options: [
                    ...prev.options,
                    { optionText: "", correct: false },
                  ],
                }))
              }
              className="text-blue-600 text-sm"
            >
              + Add Option
            </button>
          </div>
        )}

        {questionType === "CODING" && (
          <div>
            <h3 className="font-medium mb-2">Test Cases</h3>
            {formData.codingTestCases.map((tc, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Input"
                  value={tc.input}
                  onChange={(e) =>
                    handleTestCasesChange(index, "input", e.target.value)
                  }
                  className="border p-2 rounded w-full"
                />
                <input
                  type="text"
                  placeholder="Expected Output"
                  value={tc.expectedOutput}
                  onChange={(e) =>
                    handleTestCasesChange(
                      index,
                      "expectedOutput",
                      e.target.value
                    )
                  }
                  className="border p-2 rounded w-full"
                />
                 <SearchableSelect
                  value={tc.isSample.toString()}
                  onChange={(val) => handleTestCasesChange(index, "isSample", val)}
                  placeholder="Select Sample Type"
                  options={[
                    { value: "true", label: "Sample" },
                    { value: "false", label: "Hidden" }
                  ]}
                />
              </div>
            ))}
            <button
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  codingTestCases: [
                    ...prev.codingTestCases,
                    { input: "", expectedOutput: "", isSample: false },
                  ],
                }))
              }
              className="text-blue-600 text-sm"
            >
              + Add Test Case
            </button>
          </div>
        )}

        {questionType === "LONG_ANSWER" && (
          <div>
            <label className="block">Key Answer</label>
            <textarea
              name="keyAnswer"
              value={formData.keyAnswer}
              onChange={handleChange}
              className="w-full border p-2 rounded"
              placeholder="Enter the key answer here..."
            />
          </div>
        )}

        {/* Common Fields */}
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            name="topic"
            placeholder="Topic"
            value={formData.topic}
            onChange={handleChange}
            className="border p-2 rounded"
          />
          <input
            type="text"
            name="tags"
            placeholder="Tags (comma separated)"
            value={formData.tags.join(",")}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                tags: e.target.value.split(",").map((tag) => tag.trim()),
              }))
            }
            className="border p-2 rounded"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <SearchableSelect
            value={formData.difficulty}
            onChange={(val) => setFormData(prev => ({ ...prev, difficulty: val }))}
            placeholder="Difficulty"
            options={[
              { value: "EASY", label: "Easy" },
              { value: "MEDIUM", label: "Medium" },
              { value: "HARD", label: "Hard" }
            ]}
          />
        </div>

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded border">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 rounded bg-green-600 text-white"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddQuestionModal;

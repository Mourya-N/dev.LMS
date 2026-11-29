import React, { useState } from "react";
import { X, FileText, Code, CheckCircle, AlertCircle, Copy, Upload } from "lucide-react";
import { addQuestionsBulk, uploadBulkQuestionsFile } from "../../../services/OrgAdminService";
import { toast } from "react-toastify";
import { useAuth } from "../../../context/AuthContext";

export default function BulkUploadModal({ onClose, onSuccess, bankId }) {
  const { auth } = useAuth();
  const [activeTab, setActiveTab] = useState("text"); // "text", "file", or "document"
  const [jsonText, setJsonText] = useState("");
  const [fileContent, setFileContent] = useState(null);
  const [fileName, setFileName] = useState("");
  const [docFile, setDocFile] = useState(null);
  const [docFileName, setDocFileName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState("");

  const sampleTemplate = [
    {
      title: "Sample MCQ Question",
      description: "Which of the following is correct?",
      type: "MCQ",
      difficulty: "EASY",
      topic: "General",
      createdBy: auth.organizationId,
      tags: ["mcq", "sample"],
      options: [
        { optionText: "Option A", correct: true },
        { optionText: "Option B", correct: false }
      ]
    },
    {
      title: "Sample Long Answer Question",
      description: "Explain the concept of database indexing.",
      type: "LONG_ANSWER",
      difficulty: "MEDIUM",
      topic: "Databases",
      createdBy: auth.organizationId,
      tags: ["db", "theory"],
      keyAnswer: "Indexing improves search performance by creating pointers..."
    },
    {
      title: "Sample Coding Question",
      description: "Write a program that returns the square of a number.",
      type: "CODING",
      difficulty: "MEDIUM",
      topic: "Programming",
      createdBy: auth.organizationId,
      tags: ["coding", "python"],
      codingTestCases: [
        { input: "5", expectedOutput: "25", isSample: true },
        { input: "-2", expectedOutput: "4", isSample: false }
      ]
    }
  ];

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(JSON.stringify(sampleTemplate, null, 2));
    toast.success("Sample template copied to clipboard!");
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setFileName(file.name);
    setValidationError("");

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (!Array.isArray(parsed)) {
          setValidationError("JSON file must contain an array of question objects.");
          setFileContent(null);
        } else {
          setFileContent(parsed);
        }
      } catch (err) {
        setValidationError("Invalid JSON file syntax: " + err.message);
        setFileContent(null);
      }
    };
    reader.readAsText(file);
  };

  const handleDocFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const allowedExtensions = /(\.txt|\.docx|\.pdf|\.xlsx|\.xls)$/i;
    if (!allowedExtensions.exec(file.name)) {
      setValidationError("Unsupported file type. Please upload a .txt, .docx, .pdf, or .xlsx/.xls file.");
      setDocFile(null);
      setDocFileName("");
      return;
    }

    setDocFileName(file.name);
    setDocFile(file);
    setValidationError("");
  };

  const validateAndParseText = () => {
    if (!jsonText.trim()) {
      setValidationError("Please paste JSON text before submitting.");
      return null;
    }
    try {
      const parsed = JSON.parse(jsonText);
      if (!Array.isArray(parsed)) {
        setValidationError("JSON must be a valid array of question objects.");
        return null;
      }
      setValidationError("");
      return parsed;
    } catch (err) {
      setValidationError("JSON Syntax Error: " + err.message);
      return null;
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      if (activeTab === "text") {
        const payload = validateAndParseText();
        if (!payload) {
          setSubmitting(false);
          return;
        }
        const finalPayload = payload.map((q) => ({
          ...q,
          createdBy: q.createdBy || auth.organizationId,
          questionBankId: bankId ? Number(bankId) : (q.questionBankId || null),
        }));
        await addQuestionsBulk(finalPayload);
        toast.success(`Successfully imported ${finalPayload.length} questions!`);
      } else if (activeTab === "file") {
        if (!fileContent) {
          setValidationError("Please upload a valid JSON file first.");
          setSubmitting(false);
          return;
        }
        const finalPayload = fileContent.map((q) => ({
          ...q,
          createdBy: q.createdBy || auth.organizationId,
          questionBankId: bankId ? Number(bankId) : (q.questionBankId || null),
        }));
        await addQuestionsBulk(finalPayload);
        toast.success(`Successfully imported ${finalPayload.length} questions!`);
      } else if (activeTab === "document") {
        if (!docFile) {
          setValidationError("Please select a document file (.txt, .docx, .pdf, .xlsx, .xls) first.");
          setSubmitting(false);
          return;
        }
        const response = await uploadBulkQuestionsFile(docFile, bankId ? Number(bankId) : null);
        const importedQuestionsCount = response.data?.length || 0;
        toast.success(`Successfully extracted and imported ${importedQuestionsCount} questions!`);
      }
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to bulk import questions.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Bulk Import Questions</h2>
            <p className="text-xs text-slate-500 mt-1">
              Add multiple MCQ, Coding, or Long Answer questions to your question bank at once.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Workspace Panels */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Instructions and Template Box */}
          {activeTab !== "document" ? (
            <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-4 flex items-start justify-between gap-4">
              <div className="flex gap-3">
                <FileText className="text-primary shrink-0 mt-0.5" size={20} />
                <div>
                  <h4 className="text-sm font-semibold text-slate-800">JSON Format Requirement</h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Provide an array of question objects containing title, description, type ("MCQ", "LONG_ANSWER", or "CODING"), topic, difficulty, and type-specific fields.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyTemplate}
                className="flex items-center gap-1.5 text-xs text-primary font-semibold border border-purple-200 bg-white hover:bg-purple-50 px-3 py-1.5 rounded-lg transition"
              >
                <Copy size={13} /> Copy Template
              </button>
            </div>
          ) : (
            <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-4 flex items-start gap-4">
              <FileText className="text-primary shrink-0 mt-0.5" size={20} />
              <div>
                <h4 className="text-sm font-semibold text-slate-800">AI Document Parser</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Upload a text document (.txt), Word file (.docx), PDF (.pdf), or Excel spreadsheet (.xlsx/.xls). Our AI will automatically parse the file and import questions to this question bank.
                </p>
              </div>
            </div>
          )}

          {/* Upload method tabs */}
          <div className="flex border-b border-slate-100">
            <button
              type="button"
              onClick={() => {
                setActiveTab("text");
                setValidationError("");
              }}
              className={`pb-3 text-sm font-semibold px-4 border-b-2 transition ${
                activeTab === "text"
                  ? "border-primary text-primary"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              Paste JSON Text
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("file");
                setValidationError("");
              }}
              className={`pb-3 text-sm font-semibold px-4 border-b-2 transition ${
                activeTab === "file"
                  ? "border-primary text-primary"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              Upload JSON File
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("document");
                setValidationError("");
              }}
              className={`pb-3 text-sm font-semibold px-4 border-b-2 transition ${
                activeTab === "document"
                  ? "border-primary text-primary"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              Upload Document (AI parsing)
            </button>
          </div>

          {/* Active Tab Panel Content */}
          <div className="min-h-[220px]">
            {activeTab === "text" ? (
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Paste JSON Array
                </label>
                <textarea
                  value={jsonText}
                  onChange={(e) => {
                    setJsonText(e.target.value);
                    setValidationError("");
                  }}
                  rows={10}
                  placeholder={`[\n  {\n    "title": "Question Title",\n    "type": "MCQ",\n    "topic": "Math",\n    "difficulty": "EASY",\n    "options": [\n      { "optionText": "Choice 1", "correct": true }\n    ]\n  }\n]`}
                  className="w-full border border-slate-200 rounded-xl p-4 font-mono text-xs leading-relaxed outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all bg-slate-50"
                />
              </div>
            ) : activeTab === "file" ? (
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 hover:border-primary rounded-2xl p-8 bg-slate-50/50 transition cursor-pointer relative group">
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <Upload className="text-slate-400 group-hover:text-primary transition mb-3" size={32} />
                <span className="text-sm font-semibold text-slate-700">
                  {fileName ? fileName : "Drag & Drop or click to choose a .json file"}
                </span>
                <span className="text-xxs text-slate-400 mt-1">JSON formats containing an array of questions</span>

                {fileContent && (
                  <div className="mt-4 flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-3 py-1 rounded-full font-semibold border border-green-100">
                    <CheckCircle size={14} /> Validated: {fileContent.length} questions loaded.
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 hover:border-primary rounded-2xl p-8 bg-slate-50/50 transition cursor-pointer relative group">
                <input
                  type="file"
                  accept=".txt,.docx,.pdf,.xlsx,.xls"
                  onChange={handleDocFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <Upload className="text-slate-400 group-hover:text-primary transition mb-3" size={32} />
                <span className="text-sm font-semibold text-slate-700">
                  {docFileName ? docFileName : "Drag & Drop or click to choose a document"}
                </span>
                <span className="text-xxs text-slate-400 mt-1">
                  Supported formats: .txt, .docx, .pdf, .xlsx, .xls
                </span>

                {docFile && (
                  <div className="mt-4 flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-3 py-1 rounded-full font-semibold border border-green-100">
                    <CheckCircle size={14} /> Selected: Ready to upload & parse with AI
                  </div>
                )}
              </div>
            )}

            {/* Validation/Syntax Errors feedback */}
            {validationError && (
              <div className="mt-4 bg-red-50 text-red-700 border border-red-100 rounded-xl p-3 text-xs flex items-start gap-2">
                <AlertCircle className="shrink-0 text-red-500 mt-0.5" size={16} />
                <span className="font-semibold">{validationError}</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-slate-100 flex items-center justify-end gap-3 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-5 py-2 bg-primary hover:bg-[#8349E0] text-white rounded-xl text-sm font-semibold shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {submitting ? "Importing..." : "Import Questions"}
          </button>
        </div>
      </div>
    </div>
  );
}

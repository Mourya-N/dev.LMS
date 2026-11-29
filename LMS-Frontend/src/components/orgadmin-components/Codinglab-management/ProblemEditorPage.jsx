import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import {
  X,
  Plus,
  Info,
  ChevronDown,
  Monitor,
  Smartphone,
  Trash2,
  Check
} from "lucide-react";
import { toast } from "react-toastify";
import { Breadcrumb } from "./Breadcrumb";
import { DIFFICULTY_STYLE } from "./types";
import {
  getProblemDetails,
  createProblem,
  updateProblem,
  addTestCase,
  deleteTestCase,
  updateSolutions,
  getEditorial
} from "../../../services/CodingLabService";

const LANGUAGES = ["Python", "Java", "C", "C++", "JavaScript", "SQL"];
const ALL_TABS = ["Details", "Examples", "Test Cases", "Boilerplates", "Solutions"];

const DEFAULT_CODE = {
  Python: "class Solution:\n    def solution(self):\n        # Write your solution here\n        pass\n",
  Java: "class Solution {\n    public void solution() {\n        // Write your solution here\n    }\n}\n",
  C: "#include <stdio.h>\n\nvoid solution() {\n    // Write your solution here\n}\n",
  "C++": "#include <iostream>\nusing namespace std;\n\nclass Solution {\npublic:\n    void solution() {\n        // Write your solution here\n    }\n};\n",
  JavaScript: "var solution = function() {\n    // Write your solution here\n};\n",
  SQL: "-- Write your SQL query here\nSELECT * FROM table;\n"
};

const BACKEND_LANG_MAP = {
  PYTHON: "Python",
  JAVA: "Java",
  C: "C",
  CPP: "C++",
  JAVASCRIPT: "JavaScript",
  SQL: "SQL"
};

function WarningBanner({ show, message }) {
  if (!show) return null;
  return (
    <div className="mb-4 flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs leading-relaxed shadow-sm">
      <Info size={16} className="text-amber-600 shrink-0 mt-0.5" />
      <div>{message}</div>
    </div>
  );
}

function ExamplesTab({ form, setForm }) {
  const [previewMode, setPreviewMode] = useState("desktop");

  const addExample = () => {
    const newEx = {
      id: "e_" + Date.now(),
      input: "",
      output: "",
      explanation: ""
    };
    setForm(f => ({ ...f, examples: [...f.examples, newEx] }));
  };

  const removeExample = (id) => {
    if (form.examples.length <= 1) {
      alert("At least one example is required.");
      return;
    }
    setForm(f => ({ ...f, examples: f.examples.filter(ex => ex.id !== id) }));
  };

  const updateExample = (id, field, val) => {
    setForm(f => ({
      ...f,
      examples: f.examples.map(ex => ex.id === id ? { ...ex, [field]: val } : ex)
    }));
  };

  const inputClass =
    "w-full border border-slate-200 bg-white rounded-xl px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-medium placeholder:text-slate-400";

  return (
    <div className="flex flex-col lg:flex-row gap-6 min-h-0 items-start">
      {/* Left form — 60% */}
      <div className="flex-[3] rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5 w-full">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Manage Examples</h3>
          <button
            onClick={addExample}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl border border-primary text-primary hover:bg-primary/5 transition-all cursor-pointer bg-white"
          >
            <Plus size={14} />
            Add Example
          </button>
        </div>

        <div className="space-y-4">
          {form.examples.map((ex, i) => (
            <div
              key={ex.id}
              className="bg-slate-50/50 border border-slate-100 rounded-2xl p-5 relative"
            >
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Example {i + 1}</span>
                <button
                  onClick={() => removeExample(ex.id)}
                  className="text-slate-400 hover:text-rose-600 transition-colors p-1 cursor-pointer"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Input
                  </label>
                  <textarea
                    value={ex.input}
                    onChange={(e) => updateExample(ex.id, "input", e.target.value)}
                    rows={3}
                    placeholder="e.g. nums = [2,7,11,15], target = 9"
                    className={inputClass}
                    style={{ fontFamily: "monospace" }}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Output
                  </label>
                  <textarea
                    value={ex.output}
                    onChange={(e) => updateExample(ex.id, "output", e.target.value)}
                    rows={3}
                    placeholder="e.g. [0,1]"
                    className={inputClass}
                    style={{ fontFamily: "monospace" }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Explanation (Optional)
                </label>
                <textarea
                  value={ex.explanation}
                  onChange={(e) => updateExample(ex.id, "explanation", e.target.value)}
                  rows={2}
                  placeholder="Explain why this output is correct..."
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right preview — 40% */}
      <div className="flex-[2] rounded-[32px] border border-slate-200 bg-white overflow-hidden shadow-sm flex flex-col w-full">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Preview (Examples)</span>
          <div className="flex rounded-lg overflow-hidden border border-slate-200 p-0.5">
            <button
              onClick={() => setPreviewMode("desktop")}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                previewMode === "desktop" ? "bg-primary text-white shadow-sm" : "bg-white text-slate-555 hover:text-slate-800"
              }`}
            >
              <Monitor size={14} />
            </button>
            <button
              onClick={() => setPreviewMode("mobile")}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                previewMode === "mobile" ? "bg-primary text-white shadow-sm" : "bg-white text-slate-555 hover:text-slate-800"
              }`}
            >
              <Smartphone size={14} />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto p-6 bg-slate-50/60">
          <div
            className="bg-white rounded-2xl p-5 mx-auto border border-slate-200 space-y-4 shadow-sm"
            style={{
              maxWidth: previewMode === "mobile" ? 320 : "100%",
            }}
          >
            {form.examples.map((ex, i) => (
              <div key={ex.id || i} className="mt-1">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Example {i + 1}
                </div>
                  <div
                    className="rounded-lg text-xs font-mono p-3 border border-gray-100"
                    style={{ background: "#F9FAFB" }}
                  >
                    {ex.input && (
                      <div>
                        <span className="text-gray-500 font-medium">Input: </span>
                        {ex.input}
                      </div>
                    )}
                    {ex.output && (
                      <div className="mt-0.5">
                        <span className="text-gray-500 font-medium">Output: </span>
                        {ex.output}
                      </div>
                    )}
                    {ex.explanation && (
                      <div className="text-gray-500 mt-1 leading-relaxed border-t border-gray-200/50 pt-1">
                        {ex.explanation}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
  );
}

function BoilerplatesTab({ problemId, allowedLanguages, boilerplates, onSaveBoilerplates }) {
  const [activeLang, setActiveLanguage] = useState("");
  const [boilerplatesCode, setBoilerplatesCode] = useState({});

  useEffect(() => {
    if (allowedLanguages.length > 0) {
      if (!allowedLanguages.includes(activeLang)) {
        setActiveLanguage(allowedLanguages[0]);
      }
    } else {
      setActiveLanguage("");
    }
  }, [allowedLanguages, activeLang]);

  useEffect(() => {
    if (boilerplates) {
      setBoilerplatesCode(boilerplates);
    }
  }, [boilerplates]);

  const handleSave = () => {
    const payloadMap = {};
    allowedLanguages.forEach(friendlyKey => {
      let enumKey = friendlyKey === 'C++' ? 'CPP' : friendlyKey === 'JavaScript' ? 'JAVASCRIPT' : friendlyKey.toUpperCase();
      payloadMap[enumKey] = boilerplatesCode[friendlyKey] || DEFAULT_CODE[friendlyKey] || "";
    });

    onSaveBoilerplates(payloadMap);
  };

  if (allowedLanguages.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
        No allowed languages selected. Go to Details tab to configure.
      </div>
    );
  }

  const activeCode = boilerplatesCode[activeLang] !== undefined
    ? boilerplatesCode[activeLang]
    : DEFAULT_CODE[activeLang] || "";

  return (
    <div className="flex flex-col gap-4 pb-6">
      <div className="flex gap-0 border-b border-gray-200">
        {allowedLanguages.map((lang) => (
          <button
            key={lang}
            onClick={() => setActiveLanguage(lang)}
            className="relative px-4 py-2.5 text-sm transition-colors cursor-pointer font-medium"
            style={{
              color: activeLang === lang ? "#8B5CF6" : "#6B7280",
            }}
          >
            {lang}
            {activeLang === lang && (
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                style={{ background: "#8B5CF6" }}
              />
            )}
          </button>
        ))}
      </div>

      <CodeBlock
        value={activeCode}
        onChange={(v) => setBoilerplatesCode((c) => ({ ...c, [activeLang]: v }))}
        minHeight={300}
      />

      <p className="text-xs text-gray-500 italic">
        This template code will be pre-loaded in the code editor for students when they select this language.
      </p>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="px-4 py-2 text-sm text-white rounded-lg hover:opacity-90 transition-opacity font-semibold cursor-pointer"
          style={{ background: "#8B5CF6", borderRadius: 8 }}
        >
          Save Boilerplates
        </button>
      </div>
    </div>
  );
}

function Tooltip({ text }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative inline-flex">
      <button
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="text-gray-400 hover:text-gray-600"
      >
        <Info size={14} />
      </button>
      {show && (
        <span
          className="absolute left-5 top-0 z-50 w-48 px-3 py-2 text-xs text-white rounded-lg pointer-events-none whitespace-normal"
          style={{ background: "#1E1E2E" }}
        >
          {text}
        </span>
      )}
    </span>
  );
}

function CodeBlock({ value, onChange, readOnly = false, minHeight = 120 }) {
  const lines = value.split("\n");
  return (
    <div
      className="relative flex rounded-lg overflow-hidden text-sm border border-gray-800"
      style={{ background: "#1E1E2E", minHeight, fontFamily: "monospace" }}
    >
      <div
        className="select-none text-right px-3 pt-3 text-xs leading-6 shrink-0"
        style={{ color: "#6272A4", minWidth: 36 }}
      >
        {lines.map((_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        readOnly={readOnly}
        spellCheck={false}
        className="flex-1 bg-transparent outline-none resize-none px-2 pt-3 pb-3 text-xs leading-6 text-gray-100"
        style={{ fontFamily: "monospace", minHeight }}
        rows={Math.max(lines.length, 6)}
      />
    </div>
  );
}

function DetailsTab({ form, setForm }) {
  const [previewMode, setPreviewMode] = useState("desktop");

  const addTag = (e) => {
    if (e.key === "Enter" && form.tagInput.trim()) {
      e.preventDefault();
      const tag = form.tagInput.trim();
      if (!form.tags.includes(tag))
        setForm((f) => ({ ...f, tags: [...f.tags, tag], tagInput: "" }));
      else setForm((f) => ({ ...f, tagInput: "" }));
    }
  };

  const removeTag = (tag) =>
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }));

  const toggleLanguage = (lang) => {
    setForm((f) => ({
      ...f,
      languages: f.languages.includes(lang)
        ? f.languages.filter((l) => l !== lang)
        : [...f.languages, lang],
    }));
  };

  const inputClass =
    "w-full border border-slate-200 bg-white rounded-xl px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-medium placeholder:text-slate-400";

  return (
    <div className="flex flex-col lg:flex-row gap-6 min-h-0 items-start">
      {/* Left form — 60% */}
      <div className="flex-[3] rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5 w-full">
        {/* Title */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Problem Title
          </label>
          <input
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="e.g. Two Sum"
            className={inputClass}
          />
        </div>

        {/* Difficulty */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Difficulty
          </label>
          <div className="relative">
            <select
              value={form.difficulty}
              onChange={(e) =>
                setForm((f) => ({ ...f, difficulty: e.target.value }))
              }
              className={inputClass + " appearance-none pr-8 bg-white"}
            >
              {["Easy", "Medium", "Hard"].map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Tags
          </label>
          <div
            className="flex flex-wrap gap-1.5 items-center border border-slate-200 rounded-xl px-3.5 py-2 min-h-[40px] focus-within:border-primary transition-all bg-white"
          >
            {form.tags.map((t) => (
              <span
                key={t}
                className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-primary/5 text-primary border border-primary/10 font-semibold"
              >
                {t}
                <button
                  onClick={() => removeTag(t)}
                  className="hover:text-primary/80 cursor-pointer p-0.5"
                >
                  <X size={10} />
                </button>
              </span>
            ))}
            <input
              value={form.tagInput}
              onChange={(e) =>
                setForm((f) => ({ ...f, tagInput: e.target.value }))
              }
              onKeyDown={addTag}
              placeholder={
                form.tags.length === 0 ? "Type and press Enter…" : ""
              }
              className="flex-1 min-w-24 outline-none text-sm bg-transparent text-slate-800 placeholder-slate-400 font-medium"
            />
          </div>
        </div>

        {/* Allowed Languages */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Allowed Languages
          </label>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((lang) => {
              const active = form.languages.includes(lang);
              return (
                <button
                  key={lang}
                  onClick={() => toggleLanguage(lang)}
                  className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
                    active 
                      ? "bg-primary border-primary text-white shadow-sm" 
                      : "bg-white border-slate-200 text-slate-500 hover:bg-primary/5 hover:text-primary hover:border-primary/20"
                  }`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Problem Description (Markdown)
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={8}
            placeholder="Describe the problem details in markdown..."
            className={inputClass}
          />
        </div>

        {/* Constraints */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            Constraints
          </label>
          <textarea
            value={form.constraints}
            onChange={(e) =>
              setForm((f) => ({ ...f, constraints: e.target.value }))
            }
            rows={3}
            placeholder="One constraint per line e.g.:&#13;2 <= nums.length <= 10^4&#13;0 <= Node.val <= 9"
            className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none transition-all font-medium placeholder:text-slate-400"
          />
        </div>

        {/* Time + Memory limits */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Time Limit (ms)
            </label>
            <input
              value={form.timeLimit}
              onChange={(e) =>
                setForm((f) => ({ ...f, timeLimit: e.target.value }))
              }
              type="number"
              placeholder="2000"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
              Memory Limit (MB)
            </label>
            <input
              value={form.memLimit}
              onChange={(e) =>
                setForm((f) => ({ ...f, memLimit: e.target.value }))
              }
              type="number"
              placeholder="256"
              className={inputClass}
            />
          </div>
        </div>

        {/* Scoring */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3">
            Scoring Rules
          </label>
          <div
            className="flex rounded-xl overflow-hidden border border-slate-200 bg-white p-0.5 max-w-xs"
          >
            {["Full Pass Only", "Partial Credit"].map((r) => {
              const active = form.scoring === r;
              return (
                <button
                  key={r}
                  onClick={() => setForm((f) => ({ ...f, scoring: r }))}
                  className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                    active ? "bg-primary text-white shadow-sm" : "bg-white text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right preview — 40% */}
      <div className="flex-[2] rounded-[32px] border border-slate-200 bg-white overflow-hidden shadow-sm flex flex-col w-full">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700">Preview</span>
          <div className="flex rounded-lg overflow-hidden border border-slate-200 p-0.5">
            <button
              onClick={() => setPreviewMode("desktop")}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                previewMode === "desktop" ? "bg-primary text-white shadow-sm" : "bg-white text-slate-555 hover:text-slate-800"
              }`}
            >
              <Monitor size={14} />
            </button>
            <button
              onClick={() => setPreviewMode("mobile")}
              className={`p-1.5 rounded transition-all cursor-pointer ${
                previewMode === "mobile" ? "bg-primary text-white shadow-sm" : "bg-white text-slate-555 hover:text-slate-800"
              }`}
            >
              <Smartphone size={14} />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto p-6 bg-slate-50/60">
            <div
              className="bg-white rounded-xl p-5 mx-auto border border-gray-100"
              style={{
                maxWidth: previewMode === "mobile" ? 320 : "100%",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                borderRadius: 12,
              }}
            >
              {form.title ? (
                <>
                  <div className="flex items-center gap-2 mb-2">
                    <h2 className="font-bold text-gray-900 text-sm">
                      {form.title}
                    </h2>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
                      style={{
                        background: DIFFICULTY_STYLE[form.difficulty]?.bg || "#F3F4F6",
                        color: DIFFICULTY_STYLE[form.difficulty]?.color || "#6B7280",
                      }}
                    >
                      {form.difficulty}
                    </span>
                  </div>
                  {form.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {form.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-full text-[10px] bg-gray-100 text-gray-600 font-medium"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  {form.description ? (
                    <div className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed mb-4 border-t border-gray-100 pt-3">
                      {form.description}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 italic mb-4">
                      Problem description preview…
                    </p>
                  )}
                  {form.examples.map((ex, i) => (
                    <div key={ex.id} className="mt-3">
                      <div className="text-xs font-semibold text-gray-700 mb-1">
                        Example {i + 1}
                      </div>
                      <div
                        className="rounded-lg text-xs font-mono p-3 border border-gray-100"
                        style={{ background: "#F9FAFB" }}
                      >
                        {ex.input && (
                          <div>
                            <span className="text-gray-500 font-medium">Input: </span>
                            {ex.input}
                          </div>
                        )}
                        {ex.output && (
                          <div className="mt-0.5">
                            <span className="text-gray-500 font-medium">Output: </span>
                            {ex.output}
                          </div>
                        )}
                        {ex.explanation && (
                          <div className="text-gray-500 mt-1 leading-relaxed border-t border-gray-200/50 pt-1">
                            {ex.explanation}
                          </div>

                        )}
                      </div>
                    </div>
                  ))}
                  {form.constraints && (
                    <div className="mt-4 border-t border-gray-100 pt-3">
                      <div className="text-xs font-semibold text-gray-700 mb-1.5">
                        Constraints
                      </div>
                      <div className="text-xs text-gray-600 font-mono whitespace-pre-wrap leading-relaxed bg-gray-50 p-2 rounded border border-gray-100">
                        {form.constraints}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center text-gray-400 py-10 text-xs">
                  Fill in the details to see preview
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
  );
}

function TestCasesTab({ problemId, testCases, onRefresh, scoring }) {
  const [localCases, setLocalCases] = useState([]);
  const [deletedIds, setDeletedIds] = useState([]);
  const [saving, setSaving] = useState(false);

  const isPartial = scoring === "Partial Credit";

  useEffect(() => {
    if (testCases) {
      setLocalCases(testCases.map((tc) => ({ ...tc })));
    }
  }, [testCases]);

  const updateCaseField = (id, field, value) => {
    setLocalCases((prev) =>
      prev.map((tc) => (tc.id === id ? { ...tc, [field]: value } : tc))
    );
  };

  const handleAddVisible = () => {
    const tempId = "temp_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5);
    setLocalCases((prev) => [
      ...prev,
      { id: tempId, isVisible: true, input: "", expectedOutput: "", scoreWeight: 0 },
    ]);
  };

  const handleAddHidden = () => {
    const tempId = "temp_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5);
    setLocalCases((prev) => [
      ...prev,
      { id: tempId, isVisible: false, input: "", expectedOutput: "", scoreWeight: 0 },
    ]);
  };

  const handleRemoveCase = (tc) => {
    setLocalCases((prev) => prev.filter((c) => c.id !== tc.id));
    const isNew = !tc.id || String(tc.id).startsWith("temp_");
    if (!isNew) {
      setDeletedIds((prev) => [...prev, tc.id]);
    }
  };

  const handleSaveAll = async () => {
    // 1. Validation
    for (const tc of localCases) {
      const outputVal = tc.expectedOutput || tc.output;
      if (!tc.input?.trim() || !outputVal?.trim()) {
        toast.warning("All test cases must have input and output.");
        return;
      }
    }

    const visibleCount = localCases.filter((tc) => tc.isVisible).length;
    if (visibleCount > 2) {
      toast.warning("Maximum of 2 visible test cases allowed per problem.");
      return;
    }

    try {
      setSaving(true);

      // 2. Process Deletions
      if (deletedIds.length > 0) {
        await Promise.all(deletedIds.map((id) => deleteTestCase(problemId, id)));
      }

      // 3. Process Additions & Modifications
      for (const tc of localCases) {
        const isNew = !tc.id || String(tc.id).startsWith("temp_");
        const payload = {
          input: tc.input,
          expectedOutput: tc.expectedOutput || tc.output,
          isVisible: tc.isVisible,
          scoreWeight: isPartial ? (Number(tc.scoreWeight) || 0) : 0,
        };

        if (isNew) {
          await addTestCase(problemId, payload);
        } else {
          const orig = testCases.find((o) => o.id === tc.id);
          const isModified =
            orig &&
            (orig.input !== tc.input ||
              (orig.expectedOutput || orig.output) !== (tc.expectedOutput || tc.output) ||
              orig.scoreWeight !== tc.scoreWeight ||
              orig.isVisible !== tc.isVisible);

          if (isModified) {
            await deleteTestCase(problemId, tc.id);
            await addTestCase(problemId, payload);
          }
        }
      }

      toast.success("Saved");
      setDeletedIds([]);
      if (onRefresh) {
        await onRefresh();
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to save test cases: " + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const tcCardDark = (tc, onRemove, showScore) => {
    const isNewTemp = !tc.id || String(tc.id).startsWith("temp_");
    const localInput = tc.input || "";
    const localOutput = tc.expectedOutput || tc.output || "";
    const localWeight = tc.scoreWeight || 0;

    return (
      <div
        key={tc.id}
        className="rounded-lg overflow-hidden border border-gray-700"
        style={{ borderRadius: 8, background: "#1E1E2E" }}
      >
        <div className="flex items-center justify-between px-3 py-2 border-b border-gray-700 bg-[#2A2A3E]">
          <span className="text-xs font-semibold text-gray-400">
            {isNewTemp ? "New Test Case (Unsaved)" : "Test Case"}
          </span>
          <button
            onClick={onRemove}
            className="text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
        <div className="grid grid-cols-2">
          <div className="p-3 border-r border-gray-700">
            <div className="text-[10px] text-gray-400 mb-1 font-semibold uppercase tracking-wider">
              Input
            </div>
            <textarea
              value={localInput}
              onChange={(e) => updateCaseField(tc.id, "input", e.target.value)}
              rows={3}
              spellCheck={false}
              className="w-full outline-none resize-none text-xs font-mono text-gray-100 bg-transparent"
              placeholder="e.g. 5"
            />
          </div>
          <div className="p-3">
            <div className="text-[10px] text-gray-400 mb-1 font-semibold uppercase tracking-wider">
              Expected Output
            </div>
            <textarea
              value={localOutput}
              onChange={(e) => updateCaseField(tc.id, "expectedOutput", e.target.value)}
              rows={3}
              spellCheck={false}
              className="w-full outline-none resize-none text-xs font-mono text-gray-100 bg-transparent"
              placeholder="e.g. 10"
            />
          </div>
        </div>
        {showScore && (
          <div className="px-3 pb-3 border-t border-gray-800 flex items-center bg-[#1E1E2E] pt-2 gap-2">
            <label className="text-xs text-gray-400 font-semibold">Score Weight %</label>
            <input
              type="number"
              value={localWeight}
              onChange={(e) => updateCaseField(tc.id, "scoreWeight", Number(e.target.value))}
              className="w-16 text-xs rounded px-2 py-1 outline-none text-gray-100"
              style={{
                background: "#2D2D3E",
                border: "1px solid #4B5563",
              }}
              min={0}
              max={100}
            />
          </div>
        )}
      </div>
    );
  };

  const visible = localCases.filter((tc) => tc.isVisible);
  const hidden = localCases.filter((tc) => !tc.isVisible);

  return (
    <div className="flex flex-col gap-6 pb-6">
      {/* Visible Test Cases */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-bold text-gray-900">Visible Test Cases</h3>
          <Tooltip text="Students see these in the Testcase tab while working on the problem" />
          <span className="text-xs text-gray-400">({visible.length}/2)</span>
        </div>
        <div className="space-y-3">
          {visible.map((tc) => tcCardDark(tc, () => handleRemoveCase(tc), false))}
        </div>
        {visible.length < 2 && (
          <div className="mt-3">
            <button
              onClick={handleAddVisible}
              className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg border transition-all cursor-pointer font-medium bg-white text-[#8B5CF6] border-[#8B5CF6] hover:bg-[#F3EEFF]"
            >
              <Plus size={14} />
              Add Visible Case
            </button>
          </div>
        )}
      </div>

      {/* Hidden Test Cases */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-bold text-gray-900">Hidden Test Cases</h3>
          <Tooltip text="Used for scoring. Not visible to students during the problem" />
        </div>
        <div className="space-y-3">
          {hidden.map((tc) => tcCardDark(tc, () => handleRemoveCase(tc), isPartial))}
        </div>
        <div className="flex items-center gap-3 mt-3">
          <button
            onClick={handleAddHidden}
            className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg border transition-colors hover:bg-[#F3EEFF] cursor-pointer font-medium bg-white text-[#8B5CF6] border-[#8B5CF6]"
          >
            <Plus size={14} />
            Add Hidden Case
          </button>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end mt-4 pt-4 border-t border-gray-100">
        <button
          onClick={handleSaveAll}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-semibold rounded-lg shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Saving...
            </>
          ) : (
            <>
              <Check size={16} />
              Save Test Cases
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function SolutionsTabFixed({ problemId, allowedLanguages, onSolutionsSaved }) {
  const [activeLang, setActiveLanguage] = useState("");
  const [solutionsCode, setSolutionsCode] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (allowedLanguages.length > 0) {
      if (!allowedLanguages.includes(activeLang)) {
        setActiveLanguage(allowedLanguages[0]);
      }
    } else {
      setActiveLanguage("");
    }
  }, [allowedLanguages, activeLang]);

  useEffect(() => {
    if (problemId) {
      const loadEditorial = async () => {
        try {
          setLoading(true);
          const res = await getEditorial(problemId);
          const data = res.data?.data || {};
          // Map backend language keys (e.g. PYTHON) to friendly keys
          const mapped = {};
          Object.keys(data).forEach(k => {
            const friendly = k === 'CPP' ? 'C++' : k === 'JAVASCRIPT' ? 'JavaScript' : k.charAt(0) + k.slice(1).toLowerCase();
            mapped[friendly] = data[k];
          });
          setSolutionsCode(mapped);
        } catch (e) {
          console.error("Failed to load editorial solutions:", e);
        } finally {
          setLoading(false);
        }
      };
      loadEditorial();
    }
  }, [problemId]);

  const handleSaveSolutions = async () => {
    // Translate friendly keys back to backend enums, filtering to only allowed languages
    const payloadMap = {};
    allowedLanguages.forEach(friendlyKey => {
      let enumKey = friendlyKey === 'C++' ? 'CPP' : friendlyKey === 'JavaScript' ? 'JAVASCRIPT' : friendlyKey.toUpperCase();
      if (solutionsCode[friendlyKey] !== undefined) {
        payloadMap[enumKey] = solutionsCode[friendlyKey];
      } else if (DEFAULT_CODE[friendlyKey]) {
        payloadMap[enumKey] = DEFAULT_CODE[friendlyKey];
      }
    });

    try {
      setLoading(true);
      await updateSolutions(problemId, payloadMap);
      toast.success("Solutions saved successfully!");
      onSolutionsSaved?.();
    } catch (e) {
      console.error("Failed to save solutions:", e);
      toast.error("Failed to save solutions.");
    } finally {
      setLoading(false);
    }
  };

  if (allowedLanguages.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
        No allowed languages selected. Go to Details tab to configure.
      </div>
    );
  }

  const activeCode = solutionsCode[activeLang] || DEFAULT_CODE[activeLang] || "// Write your solution here\n";

  return (
    <div className="flex flex-col gap-4 pb-6">
      <div className="flex gap-0 border-b border-gray-200">
        {allowedLanguages.map((lang) => (
          <button
            key={lang}
            onClick={() => setActiveLanguage(lang)}
            className="relative px-4 py-2.5 text-sm transition-colors cursor-pointer font-medium"
            style={{
              color: activeLang === lang ? "#8B5CF6" : "#6B7280",
            }}
          >
            {lang}
            {activeLang === lang && (
              <span
                className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                style={{ background: "#8B5CF6" }}
              />
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8B5CF6]"></div>
        </div>
      ) : (
        <>
          <CodeBlock
            value={activeCode}
            onChange={(v) => setSolutionsCode((c) => ({ ...c, [activeLang]: v }))}
            minHeight={300}
          />

          <p className="text-xs text-gray-500 italic">
            This solution will be shown to students after their first submission.
          </p>
          <div className="flex justify-end">
            <button
              onClick={handleSaveSolutions}
              className="px-4 py-2 text-sm text-white rounded-lg hover:opacity-90 transition-opacity font-semibold cursor-pointer"
              style={{ background: "#8B5CF6", borderRadius: 8 }}
            >
              Save Solutions
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function ProblemEditorPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { problemId } = useParams();
  const isNew = !problemId;
  const [activeTab, setActiveTab] = useState("Details");
  const [loading, setLoading] = useState(!isNew);
  const [autoSaving, setAutoSaving] = useState(false);
  const [testCases, setTestCases] = useState([]);
  const [hasHiddenTestCase, setHasHiddenTestCase] = useState(false);
  const [hasOfficialSolution, setHasOfficialSolution] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    difficulty: "Easy",
    status: "Draft",
    tags: [],
    tagInput: "",
    languages: ["Python", "Java"],
    examples: [{ id: "e1", input: "", output: "", explanation: "" }],
    constraints: "",
    timeLimit: "2000",
    memLimit: "256",
    scoring: "Full Pass Only",
    boilerplates: {},
  });

  const checkSolutionsStatus = async () => {
    if (!problemId) return;
    try {
      const res = await getEditorial(problemId);
      const data = res.data?.data || {};
      const containsSolution = Object.keys(data).some(k => data[k] && data[k].trim());
      setHasOfficialSolution(containsSolution);
    } catch (e) {
      setHasOfficialSolution(false);
    }
  };

  const fetchProblemDetails = async () => {
    try {
      setLoading(true);
      const res = await getProblemDetails(problemId);
      const data = res.data?.data;
      if (data) {
        const fetchedBoilerplates = {};
        if (data.boilerplates) {
          Object.keys(data.boilerplates).forEach(k => {
            const friendly = k === 'CPP' ? 'C++' : k === 'JAVASCRIPT' ? 'JavaScript' : k.charAt(0) + k.slice(1).toLowerCase();
            fetchedBoilerplates[friendly] = data.boilerplates[k];
          });
        }

        setForm({
          title: data.title || "",
          description: data.description || "",
          difficulty: data.difficulty === 'EASY' ? 'Easy' : data.difficulty === 'MEDIUM' ? 'Medium' : 'Hard',
          status: data.status === 'PUBLISHED' ? 'Published' : data.status === 'DRAFT' ? 'Draft' : 'Archived',
          tags: data.tags || [],
          tagInput: "",
          languages: (data.allowedLanguages || []).map(l => BACKEND_LANG_MAP[l] || l),
          examples: data.examples?.map((ex, idx) => ({ id: `e_${idx}`, ...ex })) || [{ id: "e1", input: "", output: "", explanation: "" }],
          constraints: (data.constraints || []).join("\n"),
          timeLimit: data.timeLimitMs ? String(data.timeLimitMs) : "2000",
          memLimit: data.memoryLimitMb ? String(data.memoryLimitMb) : "256",
          scoring: data.scoringRule === 'FULL_PASS' ? 'Full Pass Only' : 'Partial Credit',
          boilerplates: fetchedBoilerplates,
        });
        setTestCases(data.visibleTestCases || []);
        const containsHidden = (data.visibleTestCases || []).some(tc => !tc.isVisible);
        setHasHiddenTestCase(containsHidden);
      }
    } catch (err) {
      console.error("Failed to load problem:", err);
    } finally {
      setLoading(false);
    }
  };

  // Restore intended tab after auto-save redirect
  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, []);

  useEffect(() => {
    if (!isNew) {
      fetchProblemDetails();
      checkSolutionsStatus();
    }
  }, [problemId]);

  // Build the payload from current form state
  const buildPayload = (status) => {
    const boilerplatesPayload = {};
    form.languages.forEach(friendlyKey => {
      const enumKey = friendlyKey === 'C++' ? 'CPP' : friendlyKey === 'JavaScript' ? 'JAVASCRIPT' : friendlyKey.toUpperCase();
      boilerplatesPayload[enumKey] = (form.boilerplates && form.boilerplates[friendlyKey])
        ? form.boilerplates[friendlyKey]
        : DEFAULT_CODE[friendlyKey] || "";
    });
    return {
      title: form.title || "Untitled Problem",
      description: form.description || "",
      difficulty: form.difficulty.toUpperCase(),
      tags: form.tags,
      allowedLanguages: form.languages.map(l => l === 'C++' ? 'CPP' : l === 'JavaScript' ? 'JAVASCRIPT' : l.toUpperCase()),
      status,
      examples: form.examples.map((ex, idx) => ({
        input: ex.input,
        output: ex.output,
        explanation: ex.explanation,
        orderIndex: idx
      })),
      constraints: form.constraints.split("\n").filter(c => c.trim()),
      timeLimitMs: parseInt(form.timeLimit, 10) || 2000,
      memoryLimitMb: parseInt(form.memLimit, 10) || 256,
      scoringRule: form.scoring === "Full Pass Only" ? "FULL_PASS" : "PARTIAL_CREDIT",
      boilerplates: boilerplatesPayload,
    };
  };

  // Auto-save draft then navigate to edit URL with intended tab
  const handleTabSwitch = async (tab) => {
    const requiresId = ["Test Cases", "Boilerplates", "Solutions"].includes(tab);
    if (requiresId && isNew) {
      try {
        setAutoSaving(true);
        const res = await createProblem(buildPayload("DRAFT"));
        const newId = res.data?.data?.id;
        if (newId) {
          navigate(`/orgadmin/coding-lab/problems/${newId}/edit`, {
            replace: true,
            state: { activeTab: tab }
          });
        }
      } catch (err) {
        toast.error("Auto-save failed: " + (err.response?.data?.message || err.message));
      } finally {
        setAutoSaving(false);
      }
      return;
    }
    setActiveTab(tab);
  };

  const handleSave = async (publishStatus) => {
    const isPublishing = publishStatus.toUpperCase() === "PUBLISHED";

    if (isPublishing) {
      if (!hasHiddenTestCase) {
        toast.warning("Cannot publish: A published problem must have at least one hidden test case.");
        return;
      }
      try {
        const editorialRes = await getEditorial(problemId);
        const editorialData = editorialRes.data?.data || {};
        const containsSolution = Object.keys(editorialData).some(
          k => editorialData[k] && editorialData[k].trim()
        );
        if (!containsSolution) {
          toast.warning("Cannot publish: A published problem must have at least one official language solution.");
          return;
        }
      } catch (e) {
        console.error("Failed to verify solutions:", e);
        toast.error("Cannot publish: Failed to verify official solutions. Please ensure you have added a solution.");
        return;
      }
    }

    const payload = buildPayload(isPublishing ? "PUBLISHED" : "DRAFT");

    try {
      setLoading(true);
      if (isNew) {
        await createProblem(payload);
        toast.success("Problem created successfully!");
      } else {
        await updateProblem(problemId, payload);
        toast.success("Problem updated successfully!");
      }
      navigate("/orgadmin/coding-lab/problems");
    } catch (err) {
      console.error("Failed to save problem:", err);
      toast.error("Failed to save problem: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const onAddTestCase = async (payload) => {
    await addTestCase(problemId, payload);
    await fetchProblemDetails();
  };

  const onDeleteTestCase = async (tcId) => {
    if (window.confirm("Are you sure you want to delete this test case?")) {
      await deleteTestCase(problemId, tcId);
      await fetchProblemDetails();
    }
  };

  const onSaveBoilerplates = async (payloadMap) => {
    try {
      setLoading(true);
      const res = await updateProblem(problemId, { boilerplates: payloadMap });
      const data = res.data?.data;
      if (data && data.boilerplates) {
        const fetchedBoilerplates = {};
        Object.keys(data.boilerplates).forEach(k => {
          const friendly = k === 'CPP' ? 'C++' : k === 'JAVASCRIPT' ? 'JavaScript' : k.charAt(0) + k.slice(1).toLowerCase();
          fetchedBoilerplates[friendly] = data.boilerplates[k];
        });
        setForm(f => ({ ...f, boilerplates: fetchedBoilerplates }));
      }
      toast.success("Boilerplates saved successfully!");
    } catch (e) {
      console.error("Failed to save boilerplates:", e);
      toast.error("Failed to save boilerplates: " + (e.response?.data?.message || e.message));
    } finally {
      setLoading(false);
    }
  };

  if (loading && isNew) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50/60">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/5 flex items-center justify-center animate-pulse border border-primary/10 text-primary">
            <Activity className="w-5 h-5 animate-spin" />
          </div>
          <p className="text-sm font-semibold text-slate-500 font-sans">Loading problem config…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 font-inter">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        
        {/* Breadcrumb + header bento card */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 pb-0 sm:pb-0 shadow-sm relative overflow-hidden flex-shrink-0">
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
          
          <div className="relative z-10">
            <Breadcrumb
              crumbs={[
                { label: "Admin", onClick: () => navigate("/orgadmin/coding-lab") },
                {
                  label: "Problems",
                  onClick: () => navigate("/orgadmin/coding-lab/problems"),
                },
                { label: isNew ? "New Problem" : form.title || "Edit Problem" },
              ]}
            />

            <div className="flex items-center justify-between mt-4">
              <h1 className="text-2xl font-bold text-slate-800 tracking-tight leading-none">
                {isNew ? "New Problem" : `Edit: ${form.title}`}
              </h1>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mt-6 relative z-10 border-t border-slate-100 pt-2">
            {ALL_TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => handleTabSwitch(tab)}
                  disabled={autoSaving}
                  className={`relative px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 rounded-lg ${
                    isActive ? "text-primary bg-primary/5" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {tab}
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-primary"
                    />
                  )}
                </button>
              );
            })}
            {autoSaving && (
              <div className="ml-3 flex items-center gap-2 text-xs text-slate-400 self-center font-semibold">
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-primary"></div>
                Saving draft…
              </div>
            )}
          </div>
        </div>

        {/* Tab content */}
        <div className="pt-2">
          {!isNew && (
            <>
              <WarningBanner
                show={!hasHiddenTestCase}
                message="This problem does not have any hidden test cases yet. You will not be able to publish this problem until you add at least one hidden test case under the 'Test Cases' tab."
              />
              <WarningBanner
                show={!hasOfficialSolution}
                message="This problem does not have any official language solutions yet. You will not be able to publish this problem until you add at least one official solution under the 'Solutions' tab."
              />
            </>
          )}

          {loading && !isNew ? (
            <div className="flex h-64 items-center justify-center bg-white rounded-[32px] border border-slate-200 shadow-sm p-8">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-primary/20 border-b-primary rounded-full animate-spin"></div>
                <p className="text-xs font-semibold text-slate-400">Loading tab content…</p>
              </div>
            </div>
          ) : (
            <div className="min-h-[400px]">
              {activeTab === "Details" && (
                <DetailsTab form={form} setForm={setForm} />
              )}
              {activeTab === "Examples" && (
                <ExamplesTab form={form} setForm={setForm} />
              )}
              {activeTab === "Test Cases" && (
                <TestCasesTab
                  problemId={problemId}
                  testCases={testCases}
                  onRefresh={fetchProblemDetails}
                  scoring={form.scoring}
                />
              )}
              {activeTab === "Boilerplates" && (
                <BoilerplatesTab
                  problemId={problemId}
                  allowedLanguages={form.languages}
                  boilerplates={form.boilerplates}
                  onSaveBoilerplates={onSaveBoilerplates}
                />
              )}
              {activeTab === "Solutions" && (
                <SolutionsTabFixed
                  problemId={problemId}
                  allowedLanguages={form.languages}
                  onSolutionsSaved={checkSolutionsStatus}
                />
              )}
            </div>
          )}
        </div>

        {/* Bottom action bar card widget */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between flex-shrink-0 mt-6">
          <button
            onClick={() => navigate("/orgadmin/coding-lab/problems")}
            className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl border border-slate-350 text-slate-655 bg-white hover:bg-slate-50 transition-all cursor-pointer"
          >
            Cancel
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleSave("Draft")}
              className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl border border-primary text-primary hover:bg-primary/5 transition-all cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              onClick={() => handleSave("Published")}
              className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-primary hover:bg-primary/95 rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer font-bold"
            >
              Publish
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

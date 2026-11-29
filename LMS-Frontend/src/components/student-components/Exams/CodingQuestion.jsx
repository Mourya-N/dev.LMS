import React, { useState, useEffect } from "react";
import { Play, Loader2, CheckCircle2, XCircle, AlertCircle, RefreshCw, Terminal, Cpu, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { runExamCode } from "../../../services/StudentService";

export default function CodingQuestion({ question, answer, onChange }) {
  const languages = [
    { value: "python", label: "Python 3" },
    { value: "java", label: "Java" },
    { value: "cpp", label: "C++" },
    { value: "c", label: "C" },
    { value: "javascript", label: "JavaScript" },
    { value: "typescript", label: "TypeScript" },
    { value: "go", label: "Go" },
    { value: "rust", label: "Rust" },
  ];

  const templates = {
    python: "# Write your Python 3 code here\nimport sys\n\ndef main():\n    # read input from sys.stdin\n    # print output to sys.stdout\n    line = sys.stdin.read()\n    print(line.strip())\n\nif __name__ == '__main__':\n    main()\n",
    java: "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNext()) {\n            System.out.println(sc.next());\n        }\n    }\n}\n",
    cpp: "#include <iostream>\nusing namespace std;\n\nint main() {\n    string s;\n    if (cin >> s) {\n        cout << s << endl;\n    }\n    return 0;\n}\n",
    c: "#include <stdio.h>\n\nint main() {\n    char buf[1024];\n    if (scanf(\"%s\", buf) == 1) {\n        printf(\"%s\\n\", buf);\n    }\n    return 0;\n}\n",
    javascript: "// Write your JavaScript (Node.js) code here\nconst fs = require('fs');\n\nfunction main() {\n    const input = fs.readFileSync(0, 'utf-8');\n    console.log(input.trim());\n}\n\nmain();\n",
    typescript: "// TypeScript (compiled via ts-node)\nprocess.stdin.resume();\nprocess.stdin.setEncoding('utf-8');\nlet inputData = '';\nprocess.stdin.on('data', (d) => { inputData += d; });\nprocess.stdin.on('end', () => {\n  console.log(inputData.trim());\n});\n",
    go: "package main\n\nimport (\n    \"bufio\"\n    \"fmt\"\n    \"os\"\n)\n\nfunc main() {\n    reader := bufio.NewReader(os.Stdin)\n    line, _ := reader.ReadString('\\n')\n    fmt.Print(line)\n}\n",
    rust: "use std::io;\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_line(&mut input).unwrap();\n    print!(\"{}\", input.trim());\n}\n",
  };

  const currentLanguage = answer?.language || "python";
  const currentCode = answer?.code || templates[currentLanguage] || "";

  // Execution states
  const [isRunning, setIsRunning] = useState(false);
  const [runResponse, setRunResponse] = useState(null);
  const [activeConsoleTab, setActiveConsoleTab] = useState("results"); // "results" | "stdout"
  const [selectedTestCaseIdx, setSelectedTestCaseIdx] = useState(0);

  // Sync code and template
  const handleLanguageChange = (lang) => {
    const oldTemplate = templates[currentLanguage];
    const isCodeUnchanged = !answer?.code || answer.code === oldTemplate;
    const newCode = isCodeUnchanged ? templates[lang] : currentCode;
    onChange(question.id, { code: newCode, language: lang });
    setRunResponse(null);
  };

  const handleCodeChange = (code) => {
    onChange(question.id, { code, language: currentLanguage });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const val = e.target.value;
      const newVal = val.substring(0, start) + "    " + val.substring(end);
      handleCodeChange(newVal);
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 4;
      }, 0);
    }
  };

  const handleRunCodeClick = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setRunResponse(null);
    setActiveConsoleTab("results");

    try {
      const res = await runExamCode(question.questionId, {
        code: currentCode,
        language: currentLanguage
      });
      setRunResponse(res.data);
    } catch (err) {
      console.error("Code run error:", err);
      setRunResponse({
        allPassed: false,
        results: [
          {
            input: "N/A",
            expectedOutput: "N/A",
            actualOutput: "",
            error: err.response?.data?.message || "Execution service failed. Please check backend connection.",
            status: "Error",
            passed: false
          }
        ]
      });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Language Selector */}
      <div className="flex items-center justify-between bg-slate-50 border border-slate-200/60 p-4 rounded-2xl">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">Code Editor</h3>
          <p className="text-xs text-slate-500">Select language and write your solution</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">Language:</span>
          <select
            value={currentLanguage}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all font-medium text-slate-800 cursor-pointer"
          >
            {languages.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Code Area */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-[#0B0F19] shadow-md">
        {/* Editor Toolbar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
          <span className="text-xs font-mono text-slate-400">
            solution.{
              { cpp: "cpp", java: "java", javascript: "js", typescript: "ts", c: "c", go: "go", rust: "rs" }[currentLanguage] || "py"
            }
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleCodeChange(templates[currentLanguage])}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Reset Code
            </button>
            <div className="w-px h-3.5 bg-slate-800" />
            <button
              type="button"
              onClick={handleRunCodeClick}
              disabled={isRunning}
              className="flex items-center gap-1.5 px-3 py-1 bg-primary hover:bg-primary/90 disabled:bg-slate-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              {isRunning ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  Run Code
                </>
              )}
            </button>
          </div>
        </div>

        {/* Textarea Code Space */}
        <textarea
          value={currentCode}
          onChange={(e) => handleCodeChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={16}
          placeholder="Write your code here..."
          className="w-full bg-[#090D16] text-[#E0E6ED] p-4 font-mono text-xs leading-relaxed outline-none border-none resize-none"
          style={{ tabSize: 4 }}
        />
      </div>

      {/* Compiler / Run Output console */}
      {(isRunning || runResponse) && (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          {/* Header tabs */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-slate-500" />
              <span className="text-xs font-semibold text-slate-700">Execution Console</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveConsoleTab("results")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeConsoleTab === "results" ? "bg-slate-200 text-slate-800" : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                Test Cases
              </button>
              <button
                onClick={() => setActiveConsoleTab("stdout")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeConsoleTab === "stdout" ? "bg-slate-200 text-slate-800" : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                Raw Output
              </button>
            </div>
          </div>

          <div className="p-4 min-h-36 max-h-72 overflow-y-auto">
            {isRunning ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                <span className="text-xs font-semibold text-slate-500">Compiling and running against test cases...</span>
              </div>
            ) : (
              <>
                {/* RESULTS TAB */}
                {activeConsoleTab === "results" && runResponse && (
                  <div className="grid grid-cols-12 gap-4">
                    {/* Left: Test case pills */}
                    <div className="col-span-4 flex flex-col gap-1.5 border-r border-slate-100 pr-3">
                      {runResponse.results?.map((tc, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedTestCaseIdx(idx)}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl text-left border text-xs font-semibold transition-all cursor-pointer ${
                            selectedTestCaseIdx === idx
                              ? "bg-slate-50 border-slate-300 shadow-xxs"
                              : "border-transparent hover:bg-slate-50/50"
                          }`}
                        >
                          <span>Test Case {idx + 1}</span>
                          {tc.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          )}
                        </button>
                      ))}
                    </div>

                    {/* Right: Selected test case details */}
                    <div className="col-span-8 space-y-3">
                      {(() => {
                        const tc = runResponse.results?.[selectedTestCaseIdx];
                        if (!tc) return null;
                        return (
                          <>
                            {/* Summary header */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                  tc.passed
                                    ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                    : "bg-rose-50 text-rose-600 border border-rose-100"
                                }`}>
                                  {tc.status}
                                </span>
                                {tc.runtimeMs != null && (
                                  <span className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold font-mono">
                                    <Clock className="w-3 h-3" />
                                    {tc.runtimeMs}ms
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Execution Error (Compile/Runtime errors) */}
                            {tc.error && (
                              <div className="rounded-xl border border-rose-100 bg-rose-50/30 p-3">
                                <span className="text-[10px] font-bold text-rose-500 uppercase tracking-wider block mb-1">Compiler / Runtime Log</span>
                                <pre className="font-mono text-xxs text-rose-800 whitespace-pre-wrap leading-relaxed">{tc.error}</pre>
                              </div>
                            )}

                            {/* I/O specs */}
                            <div className="grid grid-cols-1 gap-2.5">
                              <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5">
                                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Input</span>
                                <pre className="font-mono text-xxs text-slate-700 mt-1 whitespace-pre-wrap">{tc.input || "<empty>"}</pre>
                              </div>
                              <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5">
                                <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Expected Output</span>
                                <pre className="font-mono text-xxs text-slate-700 mt-1 whitespace-pre-wrap">{tc.expectedOutput}</pre>
                              </div>
                              {!tc.error && (
                                <div className={`border rounded-xl p-2.5 ${tc.passed ? "bg-emerald-50/20 border-emerald-100/50" : "bg-rose-50/20 border-rose-100/50"}`}>
                                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Actual Output</span>
                                  <pre className="font-mono text-xxs text-slate-700 mt-1 whitespace-pre-wrap">{tc.actualOutput || "<no stdout>"}</pre>
                                </div>
                              )}
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}

                {/* RAW OUTPUT TAB */}
                {activeConsoleTab === "stdout" && runResponse && (
                  <div className="space-y-3 font-mono text-xxs leading-relaxed">
                    {runResponse.results?.map((tc, idx) => (
                      <div key={idx} className="border-b border-slate-100 pb-2 last:border-b-0">
                        <span className="font-bold text-slate-500 block mb-1">--- Test Case {idx + 1} ({tc.status}) ---</span>
                        {tc.error ? (
                          <pre className="text-rose-600 whitespace-pre-wrap">{tc.error}</pre>
                        ) : (
                          <pre className="text-slate-800 whitespace-pre-wrap">{tc.actualOutput || "(no output)"}</pre>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Static instructions / Test Cases (from Admin) */}
      {!runResponse && !isRunning && question.codingTestCases && question.codingTestCases.length > 0 && (
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/50">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
            Sample Test Cases
          </h4>
          <div className="flex flex-col gap-4">
            {question.codingTestCases.map((tc, idx) => (
              <div key={idx} className="text-xs bg-white rounded-xl p-3 border border-slate-100">
                <div className="font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-slate-100 flex items-center justify-center text-[10px] text-slate-500">{idx + 1}</span>
                  Test Case {idx + 1} {tc.isSample && <span className="text-blue-500 text-[10px] font-normal uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">Sample</span>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-1">Input</span>
                    <pre className="font-mono text-slate-700 whitespace-pre-wrap leading-tight text-xxs">{tc.input || "<empty>"}</pre>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block mb-1">Expected Output</span>
                    <pre className="font-mono text-slate-700 whitespace-pre-wrap leading-tight text-xxs">{tc.expectedOutput}</pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useRef, useEffect } from 'react';
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import {
  ChevronDown, Sun, Moon, Plus, Minus, RotateCcw, Play, Send,
  Check, X, Lock, Trophy, AlertTriangle, Clock, Cpu, Zap, XOctagon
} from 'lucide-react';
import { Client } from '@stomp/stompjs';
import { runCode, submitCode, getMySubmissions } from '../../../services/CodingLabService';
import { useAuth } from '../../../context/AuthContext';

// ─── Constants & Mapping ──────────────────────────────────────────────────────

const BACKEND_LANG_MAP = {
  PYTHON: 'Python',
  JAVA: 'Java',
  C: 'C',
  CPP: 'C++',
  JAVASCRIPT: 'JavaScript',
  SQL: 'SQL'
};

const FRONTEND_LANG_MAP = {
  'Python': 'PYTHON',
  'Java': 'JAVA',
  'C': 'C',
  'C++': 'CPP',
  'JavaScript': 'JAVASCRIPT',
  'SQL': 'SQL'
};

const VERDICT_CONFIG = {
  ACCEPTED: {
    label: 'Accepted',
    icon: Trophy,
    bgGradient: 'linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%)',
    borderColor: '#10b981',
    textColor: '#6ee7b7',
    titleColor: '#d1fae5',
  },
  WRONG_ANSWER: {
    label: 'Wrong Answer',
    icon: XOctagon,
    bgGradient: 'linear-gradient(135deg, #450a0a 0%, #7f1d1d 50%, #991b1b 100%)',
    borderColor: '#ef4444',
    textColor: '#fca5a5',
    titleColor: '#fee2e2',
  },
  TIME_LIMIT_EXCEEDED: {
    label: 'Time Limit Exceeded',
    icon: Clock,
    bgGradient: 'linear-gradient(135deg, #451a03 0%, #78350f 50%, #92400e 100%)',
    borderColor: '#f59e0b',
    textColor: '#fcd34d',
    titleColor: '#fef3c7',
  },
  MEMORY_LIMIT_EXCEEDED: {
    label: 'Memory Limit Exceeded',
    icon: Clock,
    bgGradient: 'linear-gradient(135deg, #451a03 0%, #78350f 50%, #92400e 100%)',
    borderColor: '#f59e0b',
    textColor: '#fcd34d',
    titleColor: '#fef3c7',
  },
  RUNTIME_ERROR: {
    label: 'Runtime Error',
    icon: AlertTriangle,
    bgGradient: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #3730a3 100%)',
    borderColor: '#818cf8',
    textColor: '#a5b4fc',
    titleColor: '#e0e7ff',
  },
  COMPILATION_ERROR: {
    label: 'Compilation Error',
    icon: AlertTriangle,
    bgGradient: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #3730a3 100%)',
    borderColor: '#818cf8',
    textColor: '#a5b4fc',
    titleColor: '#e0e7ff',
  },
};

export function CodeEditorEnhanced({ problem, isLabExpired = false, labMode = false, labId = null }) {
  const { studentAuth } = useAuth();
  const [language, setLanguage] = useState('Python');
  const [theme, setTheme] = useState('dark');
  const [fontSize, setFontSize] = useState(14);
  const [code, setCode] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [activeBottomTab, setActiveBottomTab] = useState('testcase');
  const [activeTestCase, setActiveTestCase] = useState('custom');
  const [customInput, setCustomInput] = useState('');
  const [pasteDetected, setPasteDetected] = useState(false);

  // Quick Run state
  const [isRunning, setIsRunning] = useState(false);
  const [runResult, setRunResult] = useState(null);

  // Graded submit state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // Verdict enum
  const [submissionId, setSubmissionId] = useState(null);
  const [submitRuntime, setSubmitRuntime] = useState('');
  const [submitMemory, setSubmitMemory] = useState('');
  const [errorOutput, setErrorOutput] = useState('');
  const [submitTestCaseResults, setSubmitTestCaseResults] = useState([]);

  const textareaRef = useRef(null);
  const visibleCases = (problem?.visibleTestCases || []).filter(tc => tc.isVisible !== false && tc.visible !== false);

  const getBoilerplate = (langName) => {
    const langEnum = FRONTEND_LANG_MAP[langName];
    if (problem?.boilerplates && problem.boilerplates[langEnum]) {
      return problem.boilerplates[langEnum];
    }
    return '';
  };

  // Set default language and boilerplate code based on problem allowedLanguages
  useEffect(() => {
    if (problem) {
      const allowed = problem.allowedLanguages || [];
      if (allowed.length > 0) {
        const defaultLangEnum = allowed[0];
        const defaultFriendly = BACKEND_LANG_MAP[defaultLangEnum] || defaultLangEnum;
        setLanguage(defaultFriendly);
        setCode(getBoilerplate(defaultFriendly));
      }
      if (visibleCases.length > 0) {
        setActiveTestCase('case0');
      } else {
        setActiveTestCase('custom');
      }
      // Reset submission states
      setSubmitStatus(null);
      setRunResult(null);
      setPasteDetected(false);
      setSubmitTestCaseResults([]);
    }
  }, [problem?.id]);

  // WebSocket Subscription for Real-time Submission updates
  useEffect(() => {
    if (!studentAuth?.userId || !studentAuth?.token || !problem?.id) return;

    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const brokerURL = `${wsProtocol}//localhost:8080/ws/coding-labs/websocket`;

    const stompClient = new Client({
      brokerURL,
      connectHeaders: {
        Authorization: `Bearer ${studentAuth.token}`
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log('Stomp WebSocket connected');
        stompClient.subscribe(`/topic/submissions/${studentAuth.userId}`, (message) => {
          try {
            const submission = JSON.parse(message.body);
            console.log('Received WebSocket verdict update:', submission);
            if (submission.problemId === problem.id) {
              setSubmitStatus(submission.verdict);
              setSubmitRuntime(submission.runtimeMs !== null && submission.runtimeMs !== undefined ? `${submission.runtimeMs}ms` : '');
              setSubmitMemory(submission.memoryKb !== null && submission.memoryKb !== undefined ? `${submission.memoryKb} KB` : '');
              setErrorOutput(submission.errorOutput || '');
              setSubmitTestCaseResults(submission.testCaseResults || []);
              setIsSubmitting(false);
            }
          } catch (err) {
            console.error('Error parsing WS verdict message:', err);
          }
        });
      },
      onDisconnect: () => {
        console.log('Stomp WebSocket disconnected');
      },
      onStompError: (frame) => {
        console.error('Stomp broker reported error:', frame);
      }
    });

    stompClient.activate();

    return () => {
      stompClient.deactivate();
    };
  }, [studentAuth?.userId, studentAuth?.token, problem?.id]);

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    setCode(getBoilerplate(newLang));
    setPasteDetected(false);
  };

  const handleReset = () => {
    setCode(getBoilerplate(language));
    setPasteDetected(false);
    setShowResetConfirm(false);
  };

  const getCurrentInput = () => {
    if (activeTestCase === 'custom') return customInput;
    if (activeTestCase.startsWith('case')) {
      const idx = parseInt(activeTestCase.replace('case', ''), 10);
      if (visibleCases[idx]) return visibleCases[idx].input || '';
    }
    return '';
  };

  const getExpectedOutputForActiveCase = () => {
    if (activeTestCase.startsWith('case')) {
      const idx = parseInt(activeTestCase.replace('case', ''), 10);
      if (visibleCases[idx]) {
        return visibleCases[idx].expectedOutput || visibleCases[idx].output || '';
      }
    }
    return '';
  };

  const isLockedCase = activeTestCase !== 'custom';

  const handleRun = async () => {
    if (isRunning) return;

    // Client-side validation: don't hit the server if there's no code
    if (!code || !code.trim()) {
      setActiveBottomTab('result');
      setRunResult({
        status: 'Validation Error',
        error: 'Please write some code before clicking Run.',
      });
      return;
    }

    try {
      setActiveBottomTab('result');
      setIsRunning(true);
      setRunResult(null);

      const input = getCurrentInput();

      const runPayload = {
        problemId: problem.id,
        code,
        language: FRONTEND_LANG_MAP[language],
        stdin: input
      };

      const res = await runCode(runPayload);
      setRunResult(res.data || null);
    } catch (err) {
      console.error('Run failed:', err);
      // Distinguish network/timeout errors from real execution errors
      let errorMessage;
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        errorMessage = 'Request timed out. The judge server may be busy — please try again in a moment.';
      } else if (!err.response) {
        errorMessage = 'Could not reach the server. Check your connection and try again.';
      } else {
        errorMessage = err.response?.data?.message || 'Execution error.';
      }
      setRunResult({
        error: errorMessage,
        status: 'Error'
      });
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting || isLabExpired) return;
    
    setIsSubmitting(true);
    setActiveBottomTab('submit');
    setSubmitStatus(null);
    setErrorOutput('');
    setSubmitRuntime('');
    setSubmitMemory('');
    setSubmitTestCaseResults([]);

    const payload = {
      problemId: problem.id,
      labId: labMode ? labId : null,
      code,
      language: FRONTEND_LANG_MAP[language],
      pasteDetected
    };

    let pollInterval = null;

    try {
      const res = await submitCode(payload);
      const submission = res.data;
      const subId = submission.id;
      setSubmissionId(subId);

      // Start polling every 2 seconds until verdict is loaded as fallback
      let attempts = 0;
      pollInterval = setInterval(async () => {
        attempts++;
        if (attempts > 30) { // 60s timeout
          clearInterval(pollInterval);
          setIsSubmitting(false);
          setSubmitStatus('TIME_LIMIT_EXCEEDED');
          return;
        }
        try {
          const subRes = await getMySubmissions(problem.id);
          const list = subRes.data || [];
          const found = list.find(s => s.id === subId);
          if (found && found.verdict !== 'PENDING') {
            clearInterval(pollInterval);
            setSubmitStatus(prevStatus => {
              if (prevStatus !== found.verdict) {
                setSubmitRuntime(found.runtimeMs !== null && found.runtimeMs !== undefined ? `${found.runtimeMs}ms` : '');
                setSubmitMemory(found.memoryKb !== null && found.memoryKb !== undefined ? `${found.memoryKb} KB` : '');
                setErrorOutput(found.errorOutput || '');
                setSubmitTestCaseResults(found.testCaseResults || []);
              }
              return found.verdict;
            });
            setIsSubmitting(false);
          }
        } catch (pollErr) {
          console.error('Error polling submission:', pollErr);
        }
      }, 2000);

    } catch (err) {
      console.error('Submission failed:', err);
      setIsSubmitting(false);
      setSubmitStatus('RUNTIME_ERROR');
      setErrorOutput(err.response?.data?.message || 'Failed to submit code for grading.');
    }
  };

  const lineCount = code.split('\n').length;
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  const verdictCfg = submitStatus ? VERDICT_CONFIG[submitStatus] : null;
  const VerdictIcon = verdictCfg?.icon;

  // Bottom tabs definition
  const bottomTabs = [
    { key: 'testcase', label: 'Testcase' },
    { key: 'result', label: 'Result' },
    ...(submitStatus || isSubmitting ? [{ key: 'submit', label: 'Submit Result' }] : []),
  ];

  const isDark = theme === 'dark';
  const bgMain = isDark ? 'bg-[#1E1E2E]' : 'bg-white';
  const bgToolbar = isDark ? 'bg-[#2A2A3E]' : 'bg-gray-50';
  const borderEditor = isDark ? 'border-gray-700' : 'border-gray-200';
  const borderInput = isDark ? 'border-gray-600' : 'border-gray-300';
  const textMain = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSub = isDark ? 'text-gray-300' : 'text-gray-700';
  const textMuted = isDark ? 'text-gray-400' : 'text-gray-500';
  const bgSelect = isDark ? 'bg-[#1E1E2E] text-gray-200' : 'bg-white text-gray-800';
  const hoverBg = isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100';

  return (
    <div className={`h-full flex flex-col ${bgMain} ${textMain}`}>
      {/* Toolbar */}
      <div className={`h-12 ${bgToolbar} border-b ${borderEditor} flex items-center justify-between px-4 flex-shrink-0`}>
        <div className="flex items-center gap-4">
          {/* Language dropdown */}
          <div className="relative">
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className={`appearance-none ${bgSelect} px-3 py-1.5 pr-8 rounded-lg border ${borderInput} focus:border-[#8B5CF6] focus:outline-none text-sm cursor-pointer`}
            >
              {(problem?.allowedLanguages || []).map((langEnum) => {
                const friendlyName = BACKEND_LANG_MAP[langEnum] || langEnum;
                return (
                  <option key={langEnum} value={friendlyName}>{friendlyName}</option>
                );
              })}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Theme toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={`p-1.5 rounded ${hoverBg} ${textSub} transition-colors cursor-pointer`}
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Font size */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setFontSize(Math.max(10, fontSize - 2))}
              className={`p-1.5 rounded ${hoverBg} ${textSub} transition-colors cursor-pointer`}
              title="Decrease font size"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              onClick={() => setFontSize(Math.min(24, fontSize + 2))}
              className={`p-1.5 rounded ${hoverBg} ${textSub} transition-colors cursor-pointer`}
              title="Increase font size"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Reset button */}
          <div className="relative">
            <button
              onClick={() => setShowResetConfirm(!showResetConfirm)}
              className={`flex items-center gap-2 px-3 py-1.5 border ${borderInput} rounded-lg text-sm ${textSub} ${hoverBg} transition-colors cursor-pointer`}
            >
              <RotateCcw className="w-4 h-4" />
              Reset Code
            </button>
            {showResetConfirm && (
              <div className="absolute top-full mt-2 left-0 bg-white rounded-xl shadow-xl border border-gray-200 p-4 w-64 z-50 animate-in fade-in zoom-in-95 duration-150">
                <p className="text-sm text-gray-700 mb-3">
                  This will reset to the default template. Are you sure?
                </p>
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReset}
                    className="px-3 py-1.5 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 font-semibold cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Run and Submit buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleRun}
            disabled={isRunning}
            className="flex items-center gap-2 px-4 py-1.5 border border-[#8B5CF6] text-[#8B5CF6] rounded-lg hover:bg-[#8B5CF6] hover:text-white transition-colors text-sm font-medium cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Run
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting || isLabExpired}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg transition-all text-sm font-medium ${
              isSubmitting || isLabExpired
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED] cursor-pointer shadow-sm hover:shadow'
            }`}
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-gray-400 border-t-white rounded-full animate-spin" />
                Judging...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Submit
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor and bottom section with vertical resize */}
      <PanelGroup direction="vertical" className="flex-1">
        {/* Editor area */}
        <Panel defaultSize={65} minSize={40}>
          <div className={`h-full ${bgMain} overflow-auto`}>
            <div className="flex">
              {/* Line numbers */}
              <div className={`${isDark ? 'bg-[#1E1E2E] text-gray-600' : 'bg-gray-50 text-gray-400 border-r border-gray-200'} text-right pr-4 pl-4 py-4 select-none font-mono`} style={{ fontSize: `${fontSize}px`, lineHeight: '1.6' }}>
                {lineNumbers.map((num) => (
                  <div key={num}>{num}</div>
                ))}
              </div>
              {/* Code textarea */}
              <textarea
                ref={textareaRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onPaste={() => setPasteDetected(true)}
                className={`flex-1 p-4 pl-4 font-mono resize-none focus:outline-none ${bgMain} ${textMain}`}
                style={{ fontSize: `${fontSize}px`, lineHeight: '1.6' }}
                spellCheck={false}
              />
            </div>
          </div>
        </Panel>

        {/* Horizontal divider */}
        <PanelResizeHandle className={`h-1 ${isDark ? 'bg-gray-700' : 'bg-gray-200'} hover:bg-[#8B5CF6] transition-colors relative group`} style={{ height: '4px' }}>
          <div className="absolute inset-x-0 -top-1 -bottom-1 group-hover:bg-[#8B5CF6]/10" />
        </PanelResizeHandle>

        {/* Bottom section */}
        <Panel defaultSize={35} minSize={20}>
          <div className={`h-full border-t ${borderEditor} flex flex-col ${bgMain}`}>
            {/* Tabs */}
            <div className={`h-10 ${bgToolbar} border-b ${borderEditor} flex items-center px-4 flex-shrink-0 gap-6`}>
              {bottomTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveBottomTab(tab.key)}
                  className={`text-sm font-medium relative pb-1 flex items-center gap-1.5 transition-colors cursor-pointer ${
                    activeBottomTab === tab.key ? 'text-[#8B5CF6]' : `${textMuted} ${isDark ? 'hover:text-gray-200' : 'hover:text-gray-800'}`
                  }`}
                >
                  {tab.key === 'submit' && submitStatus && (
                    <span
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: verdictCfg?.borderColor }}
                    />
                  )}
                  {tab.key === 'submit' && isSubmitting && !submitStatus && (
                    <div className="w-3 h-3 border-2 border-gray-500 border-t-[#8B5CF6] rounded-full animate-spin" />
                  )}
                  {tab.label}
                  {activeBottomTab === tab.key && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#8B5CF6]" />
                  )}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="flex-1 overflow-y-auto p-4">

              {/* ── TESTCASE TAB ── */}
              {activeBottomTab === 'testcase' && (
                <div className="space-y-4">
                  {/* Sample case tabs */}
                  <div className="flex items-center gap-2 flex-wrap">
                    {visibleCases.map((tc, idx) => (
                      <button
                        key={tc.id}
                        onClick={() => setActiveTestCase(`case${idx}`)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          activeTestCase === `case${idx}`
                            ? 'bg-[#8B5CF6] text-white'
                            : `${bgToolbar} ${textSub} ${hoverBg} border ${borderInput}`
                        }`}
                      >
                        Case {idx + 1}
                        <Lock className="w-3 h-3 text-gray-400" />
                      </button>
                    ))}
                    <button
                      onClick={() => setActiveTestCase('custom')}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        activeTestCase === 'custom'
                          ? 'bg-[#8B5CF6] text-white'
                          : `${bgToolbar} ${textSub} ${hoverBg} border ${borderInput}`
                      }`}
                    >
                      Custom Input
                    </button>
                  </div>

                  {/* Input area */}
                  <div className="space-y-2">
                    {isLockedCase && (
                      <div className={`text-xs ${textMuted} flex items-center gap-1`}>
                        <Lock className="w-3 h-3" />
                        Read only
                      </div>
                    )}
                    <textarea
                      value={getCurrentInput()}
                      onChange={(e) => {
                        if (!isLockedCase) {
                          setCustomInput(e.target.value);
                        }
                      }}
                      disabled={isLockedCase}
                      className={`w-full h-28 ${bgMain} ${textMain} font-mono text-sm p-3 rounded-lg border transition-colors resize-none ${
                        isLockedCase
                          ? 'border-gray-700 cursor-not-allowed opacity-60'
                          : `${borderInput} focus:border-[#8B5CF6] focus:outline-none`
                      }`}
                      placeholder={isLockedCase ? '' : 'Enter your test input here...'}
                    />
                  </div>
                </div>
              )}

              {/* ── RESULT TAB ── */}
              {activeBottomTab === 'result' && (
                <div className="space-y-4">
                  {isRunning ? (
                    <div className="flex flex-col items-center justify-center py-12 gap-2 text-gray-400 text-sm">
                      <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
                      <span>Executing code...</span>
                    </div>
                  ) : runResult ? (
                    <>
                      {/* Status */}
                      <div className="flex items-center gap-2 mb-4">
                        <span className="text-xs text-gray-500 font-medium">Status:</span>
                        <span className={`text-sm font-bold ${
                          runResult.status === 'Accepted' ? 'text-green-500' : 'text-red-500'
                        }`}>
                          {runResult.status || (runResult.error ? 'Compilation/Runtime Error' : 'Finished')}
                        </span>
                      </div>

                      {/* Error details if compilation error */}
                      {runResult.error && (
                        <div>
                          <div className="text-xs text-red-400 mb-2 font-medium">Error Details</div>
                          <pre className="bg-red-950/20 text-red-300 font-mono text-xs p-3 rounded-lg border border-red-900/50 whitespace-pre-wrap">
                            {runResult.error}
                          </pre>
                        </div>
                      )}

                      {/* Output */}
                      {runResult.output !== undefined && (
                        <div>
                          {getExpectedOutputForActiveCase() ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <div className="text-xs text-gray-400 mb-2 font-medium">Your Output</div>
                                <pre className={`font-mono text-sm p-3 rounded-lg border min-h-[80px] whitespace-pre-wrap ${bgToolbar} ${textSub} ${borderInput}`}>
                                  {runResult.output || '(No stdout output)'}
                                </pre>
                              </div>
                              <div>
                                <div className="text-xs text-gray-400 mb-2 font-medium">Expected Output</div>
                                <pre className={`font-mono text-sm p-3 rounded-lg border min-h-[80px] whitespace-pre-wrap ${bgToolbar} ${textSub} ${borderInput}`}>
                                  {getExpectedOutputForActiveCase()}
                                </pre>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div className="text-xs text-gray-400 mb-2 font-medium">Output</div>
                              <pre className={`font-mono text-sm p-3 rounded-lg border min-h-[80px] whitespace-pre-wrap ${bgToolbar} ${textSub} ${borderInput}`}>
                                {runResult.output || '(No stdout output)'}
                              </pre>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center justify-center py-12 text-gray-500 text-sm">
                      Run your code to see output here.
                    </div>
                  )}
                </div>
              )}


              {/* ── SUBMIT RESULT TAB ── */}
              {activeBottomTab === 'submit' && (
                <div className="space-y-4">
                  {isSubmitting ? (
                    <div className="flex items-center gap-3 p-4 rounded-xl border border-purple-500/30 bg-purple-500/5">
                      <div className="w-6 h-6 border-2 border-purple-500/30 border-t-purple-400 rounded-full animate-spin flex-shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-[#c4b5fd]">
                          Evaluating solution...
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Running compilation checks and hidden test cases
                        </div>
                      </div>
                    </div>
                  ) : verdictCfg ? (
                    <div style={{
                      borderRadius: '14px',
                      border: `1.5px solid ${verdictCfg.borderColor}`,
                      background: verdictCfg.bgGradient,
                      padding: '20px',
                      position: 'relative',
                      overflow: 'hidden',
                    }}>
                      <div className="flex items-center gap-3 mb-4">
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '10px',
                          background: `${verdictCfg.borderColor}22`,
                          border: `1.5px solid ${verdictCfg.borderColor}`,
                          display: 'flex', alignItems: 'center', justifycontent: 'center', flexShrink: 0,
                        }}>
                          <VerdictIcon className="w-5 h-5" style={{ color: verdictCfg.textColor }} />
                        </div>
                        <div>
                          <div className="text-lg font-bold" style={{ color: verdictCfg.titleColor, lineHeight: 1.2 }}>
                            {verdictCfg.label}
                          </div>
                          {submitStatus === 'ACCEPTED' && (
                            <div className="text-xs mt-1" style={{ color: verdictCfg.textColor }}>
                              All test cases passed successfully.
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Error details if compilation error */}
                      {errorOutput && (
                        <div className="mt-3">
                          <div className="text-xs text-red-300 font-semibold mb-1">Execution output:</div>
                          <pre className="bg-black/40 text-red-200 p-3 rounded-lg font-mono text-xs max-h-40 overflow-y-auto whitespace-pre-wrap border border-red-950">
                            {errorOutput}
                          </pre>
                        </div>
                      )}

                      {/* Stats row */}
                      {submitStatus === 'ACCEPTED' && (
                        <div className="flex gap-4 mt-3">
                          {[
                            { icon: Zap, label: 'Runtime', value: submitRuntime || 'N/A', color: '#6ee7b7' },
                            { icon: Cpu, label: 'Memory', value: submitMemory || 'N/A', color: '#6ee7b7' },
                          ].map(({ icon: Icon, label, value, color }) => (
                            <div key={label} className="flex-1 p-2.5 rounded-lg bg-black/25 border border-white/5">
                              <div className="flex items-center gap-1.5 mb-1">
                                <Icon className="w-3.5 h-3.5" style={{ color }} />
                                <span className="text-[10px] text-gray-400 font-semibold">{label}</span>
                              </div>
                              <div className="text-sm font-bold" style={{ color }}>{value}</div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Grouped Test Case Results */}
                      {submitTestCaseResults && submitTestCaseResults.length > 0 && (
                        <div className="mt-4 space-y-4 border-t border-gray-700/50 pt-4">
                          {/* Visible Tests */}
                          {submitTestCaseResults.some(tc => tc.visible) && (
                            <div>
                              <div className="text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-wider">Visible Tests</div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {submitTestCaseResults.filter(tc => tc.visible).map((tc, idx) => (
                                  <div
                                    key={tc.index}
                                    className={`flex items-center gap-2 p-2 rounded-lg border text-xs font-mono bg-black/20 ${
                                      tc.passed
                                        ? 'border-green-500/20 text-green-300'
                                        : 'border-red-500/20 text-red-300'
                                    }`}
                                  >
                                    <span className="font-bold">{tc.passed ? '✔' : '✖'}</span>
                                    <span>Case {idx + 1} {tc.passed ? 'Passed' : `Failed (${tc.verdict})`}</span>
                                    <span className="ml-auto text-[10px] text-gray-500 font-sans">
                                      {tc.runtimeMs !== null && tc.runtimeMs !== undefined ? `${tc.runtimeMs}ms` : ''}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Hidden Tests */}
                          {submitTestCaseResults.some(tc => !tc.visible) && (
                            <div>
                              <div className="text-[10px] font-bold text-gray-400 mb-2 uppercase tracking-wider">Hidden Tests</div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {submitTestCaseResults.filter(tc => !tc.visible).map((tc, idx) => (
                                  <div
                                    key={tc.index}
                                    className={`flex items-center gap-2 p-2 rounded-lg border text-xs font-mono bg-black/20 ${
                                      tc.passed
                                        ? 'border-green-500/20 text-green-300'
                                        : 'border-red-500/20 text-red-300'
                                    }`}
                                  >
                                    <span className="font-bold">{tc.passed ? '✔' : '✖'}</span>
                                    <span>Case {idx + 1} {tc.passed ? 'Passed' : `Failed (${tc.verdict})`}</span>
                                    <span className="ml-auto text-[9px] text-gray-500 font-sans italic">Hidden Case</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        </Panel>
      </PanelGroup>

      {/* Keyboard hints */}
      <div className="h-6 bg-[#2A2A3E] border-t border-gray-700 flex items-center px-4 text-xs text-gray-500 flex-shrink-0">
        <span className="mr-4">Ctrl+Enter: Run</span>
        <span className="mr-4">Ctrl+S: Save</span>
        <span>Ctrl+/: Comment</span>
      </div>
    </div>
  );
}

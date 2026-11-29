import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { getAssignmentQuestionsForStudent, submitAssignment } from "../../services/StudentService";
import { useAuth } from "../../context/AuthContext";
import { useOrg } from "../../context/OrgContext";
import { toast } from "react-toastify";
import { limitTo250Words } from "../../utils/textUtils";
import { CheckCircle2, Check, X, Info, AlertTriangle, Monitor, CheckCircle, Play } from "lucide-react";
import defaultOrgLogo from "../../assets/apple.png";
import MCQQuestion from "./Exams/MCQQuestion";
import LongAnswerQuestion from "./Exams/LongAnswerQuestion";

function AttemptAssignment() {
  const { contentId } = useParams();
  const { studentAuth } = useAuth();
  const { orgLogo, orgName } = useOrg();
  const navigate = useNavigate();
  const location = useLocation();
  const assignmentMeta = location.state?.assignment || {};


  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: answerText }
  const [selectedOptions, setSelectedOptions] = useState({}); // { questionId: selectedOptionId }
  const [flaggedQuestions, setFlaggedQuestions] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [isLoadedFromStorage, setIsLoadedFromStorage] = useState(false);

  // Proctoring State
  const [checklistCompleted, setChecklistCompleted] = useState(false);
  const [permissions, setPermissions] = useState({ fullscreen: false });
  const [proctorWarnings, setProctorWarnings] = useState(0);
  const [isTerminated, setIsTerminated] = useState(false);
  const [terminationReason, setTerminationReason] = useState("");
  const lastWarningTimeRef = useRef(0);

  // Timer states
  const [timeLeft, setTimeLeft] = useState(null);

  // Load questions on mount
  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const res = await getAssignmentQuestionsForStudent(contentId);
      const questionList = res.data || [];
      setQuestions(questionList);

      const assignedTimer = (questionList.length > 0 && questionList[0].timer) || assignmentMeta.timer || 0;
      if (assignedTimer > 0) {
        const durationSeconds = assignedTimer * 60;
        const storageKey = `assignment_startedAt_${contentId}`;
        const savedStartedAt = localStorage.getItem(storageKey);

        if (savedStartedAt) {
          const elapsed = Math.floor((Date.now() - Number(savedStartedAt)) / 1000);
          const remaining = Math.max(0, durationSeconds - elapsed);
          setTimeLeft(remaining);
        } else {
          localStorage.setItem(storageKey, String(Date.now()));
          setTimeLeft(durationSeconds);
        }
      }
    } catch (err) {
      console.error("Error fetching assignment questions:", err);
      toast.error("Failed to load questions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [contentId]);

  // Load answers/options/flagged from localStorage once studentAuth and contentId are available
  useEffect(() => {
    if (!studentAuth?.userId || !contentId) return;

    const savedAnswers = localStorage.getItem(`assignment_answers_${studentAuth.userId}_${contentId}`);
    const savedOptions = localStorage.getItem(`assignment_options_${studentAuth.userId}_${contentId}`);
    const savedFlagged = localStorage.getItem(`assignment_flagged_${studentAuth.userId}_${contentId}`);

    if (savedAnswers) {
      try {
        setAnswers(JSON.parse(savedAnswers));
      } catch (e) {
        console.error("Error parsing saved answers", e);
      }
    }
    if (savedOptions) {
      try {
        setSelectedOptions(JSON.parse(savedOptions));
      } catch (e) {
        console.error("Error parsing saved options", e);
      }
    }
    if (savedFlagged) {
      try {
        setFlaggedQuestions(new Set(JSON.parse(savedFlagged)));
      } catch (e) {
        console.error("Error parsing saved flagged questions", e);
      }
    }
    setIsLoadedFromStorage(true);
  }, [studentAuth?.userId, contentId]);

  // Save answers/options/flagged to localStorage when they change (only after loading is complete)
  useEffect(() => {
    if (!isLoadedFromStorage || !studentAuth?.userId || !contentId) return;
    localStorage.setItem(`assignment_answers_${studentAuth.userId}_${contentId}`, JSON.stringify(answers));
  }, [answers, studentAuth?.userId, contentId, isLoadedFromStorage]);

  useEffect(() => {
    if (!isLoadedFromStorage || !studentAuth?.userId || !contentId) return;
    localStorage.setItem(`assignment_options_${studentAuth.userId}_${contentId}`, JSON.stringify(selectedOptions));
  }, [selectedOptions, studentAuth?.userId, contentId, isLoadedFromStorage]);

  useEffect(() => {
    if (!isLoadedFromStorage || !studentAuth?.userId || !contentId) return;
    localStorage.setItem(`assignment_flagged_${studentAuth.userId}_${contentId}`, JSON.stringify(Array.from(flaggedQuestions)));
  }, [flaggedQuestions, studentAuth?.userId, contentId, isLoadedFromStorage]);

  // Timer countdown hook
  useEffect(() => {
    if (timeLeft === null) return;

    if (timeLeft <= 0 && !result && !submitting) {
      handleAutoSubmit();
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft, result, submitting]);

  // Fullscreen change listener for proctoring
  useEffect(() => {
    if (!checklistCompleted || isTerminated) return;
    const handleFullscreenChange = () => {
      if (document.fullscreenElement == null) {
        handleTabSwitchViolation("Exited fullscreen");
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, [checklistCompleted, isTerminated, proctorWarnings]);

  // Tab switching / window blur listeners for proctoring
  useEffect(() => {
    if (!checklistCompleted || isTerminated) return;
    const handleVisibilityChange = () => {
      if (document.hidden) handleTabSwitchViolation("Tab switching");
    };
    const handleWindowBlur = () => handleTabSwitchViolation("Tab switching");
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, [checklistCompleted, isTerminated, proctorWarnings]);

  const handleAutoSubmit = async () => {
    toast.warning("Time's up! Submitting assignment automatically...", { autoClose: 3000 });
    await executeSubmission(true);
  };

  const handleSubmit = async () => {
    await executeSubmission(false);
  };

  const executeSubmission = async (isAuto = false) => {
    if (submitting) return;
    setSubmitting(true);

    localStorage.removeItem(`assignment_startedAt_${contentId}`);

    try {
      const payload = {
        contentId,
        studentId: studentAuth.userId,
        questionAttempts: questions.map(q => ({
          questionId: q.id,
          selectedOptionId: q.type === "MCQ" ? selectedOptions[q.id] || null : null,
          answerText: q.type === "LONG_ANSWER" ? answers[q.id] || "" : ""
        }))
      };

      const res = await submitAssignment(payload);

      // Clear autosave storage
      localStorage.removeItem(`assignment_answers_${studentAuth.userId}_${contentId}`);
      localStorage.removeItem(`assignment_options_${studentAuth.userId}_${contentId}`);
      localStorage.removeItem(`assignment_flagged_${studentAuth.userId}_${contentId}`);

      setResult(res.data);
      toast.success(isAuto ? "Assignment automatically submitted!" : "Assignment submitted successfully!");
    } catch (err) {
      console.error("Error submitting assignment:", err);
      toast.error("Failed to submit assignment");
    } finally {
      setSubmitting(false);
    }
  };

  // ─── PROCTORING HANDLERS ────────────────────────────────────────────────────

  const enableFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
      setPermissions((prev) => ({ ...prev, fullscreen: true }));
      toast.success("Fullscreen mode enabled!");
    } catch (err) {
      console.error("Fullscreen entry failed", err);
      toast.error("Failed to enter fullscreen. Please try again.");
    }
  };

  const startAttemptAfterChecklist = () => {
    if (!permissions.fullscreen) {
      toast.error("Please enable fullscreen to proceed.");
      return;
    }
    setChecklistCompleted(true);
    toast.success("Assignment quiz started! Good luck.");
  };

  const triggerProctorTermination = (reason) => {
    setIsTerminated(true);
    setTerminationReason(reason);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    toast.error(`Assignment auto-submitted: ${reason}`);
    executeSubmission(true);
  };

  const handleTabSwitchViolation = (type = "Tab switching") => {
    if (isTerminated) return;
    const now = Date.now();
    if (now - lastWarningTimeRef.current < 5000) return;
    lastWarningTimeRef.current = now;
    setProctorWarnings((prev) => {
      const nextCount = prev + 1;
      if (nextCount > 3) {
        triggerProctorTermination(`${type} limit exceeded`);
      } else {
        toast.warning(`⚠ Proctor Warning: ${type} detected! Warning (${nextCount}/3).`);
      }
      return nextCount;
    });
  };

  // ─────────────────────────────────────────────────────────────────────────────

  const formatTimeLeft = (seconds) => {
    if (seconds == null) return "--:--";
    const mm = Math.floor(seconds / 60);
    const ss = seconds % 60;
    return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
  };

  const handleMCQSelect = (questionId, optionId) => {
    setSelectedOptions(prev => ({
      ...prev,
      [questionId]: optionId
    }));
  };

  const handleTextChange = (questionId, text) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: text
    }));
  };

  const toggleMarkedForReview = () => {
    const currentQ = questions[currentIdx];
    if (!currentQ) return;
    setFlaggedQuestions(prev => {
      const updated = new Set(prev);
      if (updated.has(currentQ.id)) {
        updated.delete(currentQ.id);
        toast.success("Flag removed!");
      } else {
        updated.add(currentQ.id);
        toast.success("Question flagged!");
      }
      return updated;
    });
  };

  const handleClearResponse = () => {
    const currentQ = questions[currentIdx];
    if (!currentQ) return;
    if (currentQ.type === "MCQ") {
      setSelectedOptions(prev => ({ ...prev, [currentQ.id]: null }));
    } else {
      setAnswers(prev => ({ ...prev, [currentQ.id]: "" }));
    }
    toast.info("Answer cleared!");
  };

  const goPrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(prev => prev - 1);
    }
  };

  const goNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-gray-50 flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-600 mb-4"></div>
        <p className="text-gray-500 font-semibold">Loading assignment details...</p>
      </div>
    );
  }

  // SCREEN 1: Results and Score Review View
  if (result) {
    const score = Number(result.score ?? 0);
    const totalQuestions = questions.length || 1;
    const percentage = Math.round((score / totalQuestions) * 100);
    const isPassed = percentage >= 40; // Default passing percentage 40%

    if (showDetails) {
      return (
        <div className="min-h-screen bg-gray-50 py-10 px-4 md:px-8">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Header Score Card */}
            <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
              <div className="p-8 bg-gradient-to-r from-violet-600 to-indigo-700 text-white flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <h1 className="text-3xl font-bold mb-1">Detailed Score Breakdown</h1>
                  <p className="text-violet-100 font-medium">Practice Review for "{assignmentMeta.contentName || "Assignment"}"</p>
                </div>
                <div className="flex gap-6 text-center">
                  <div className="bg-white/10 px-6 py-3 rounded-2xl backdrop-blur-sm">
                    <p className="text-xs text-violet-200 uppercase tracking-widest font-bold mb-1">Score</p>
                    <p className="text-3xl font-bold">{score} / {totalQuestions}</p>
                  </div>
                  <div className="bg-white/10 px-6 py-3 rounded-2xl backdrop-blur-sm">
                    <p className="text-xs text-violet-200 uppercase tracking-widest font-bold mb-1">Accuracy</p>
                    <p className="text-3xl font-bold">{percentage}%</p>
                  </div>
                </div>
              </div>

              <div className="p-8 border-t border-gray-100 flex justify-between bg-gray-50/50">
                <button
                  onClick={() => navigate("/student/assignments")}
                  className="px-6 py-3 border border-gray-300 hover:bg-gray-100 text-gray-700 rounded-xl font-bold transition-all cursor-pointer"
                >
                  Back to Assignments
                </button>
              </div>
            </div>

            {/* Detailed Question review */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 px-1">Questions & Correct Answers</h2>

              {questions.map((q, qIdx) => {
                const qaAttempt = result.questionResults?.find(qr => qr.questionId === q.id) || {};
                const isCorrect = qaAttempt.correct;
                const studentSelection = selectedOptions[q.id];
                const studentText = answers[q.id];

                return (
                  <div key={q.id} className="bg-white rounded-3xl border border-gray-200 p-6 md:p-8 shadow-sm space-y-6 relative overflow-hidden">
                    <div className={`absolute top-0 right-0 px-6 py-1.5 rounded-bl-2xl text-xs font-bold uppercase tracking-widest ${isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                      {isCorrect ? "Correct" : "Incorrect"}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-widest text-primary">Question {qIdx + 1}</span>
                        <span className="text-gray-300">•</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest ${q.difficulty === "EASY" ? "bg-emerald-50 text-emerald-600" : q.difficulty === "MEDIUM" ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-600"}`}>{q.difficulty || "MEDIUM"}</span>
                        <span className="text-gray-300">•</span>
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{q.marks || 1} Marks</span>
                      </div>

                      <h3 className="text-xl font-bold text-gray-900 leading-snug pr-20">{q.title}</h3>
                      {q.description && <p className="text-sm text-gray-500 leading-relaxed">{limitTo250Words(q.description)}</p>}
                    </div>

                    {q.type === "MCQ" ? (
                      <div className="space-y-3 pt-2">
                        {q.options && q.options.map((opt) => {
                          const wasSelected = String(studentSelection) === String(opt.id);
                          const correct = opt.correct;

                          let borderClass = "border-gray-100";
                          let bgClass = "bg-white";
                          let badgeText = null;

                          if (correct) {
                            borderClass = "border-emerald-500 bg-emerald-50/50";
                            badgeText = (
                              <span className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-100 px-2 py-1 rounded-lg">
                                <Check className="w-3.5 h-3.5" /> Correct Answer
                              </span>
                            );
                          } else if (wasSelected && !correct) {
                            borderClass = "border-rose-400 bg-rose-50/40";
                            badgeText = (
                              <span className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-rose-700 uppercase tracking-wider bg-rose-100 px-2 py-1 rounded-lg">
                                <X className="w-3.5 h-3.5" /> Your Answer
                              </span>
                            );
                          }

                          return (
                            <div key={opt.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${borderClass} ${bgClass}`}>
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${wasSelected ? (correct ? "border-emerald-600 bg-emerald-600" : "border-rose-500 bg-rose-500") : "border-gray-300 bg-white"}`}>
                                {wasSelected && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
                              </div>
                              <span className="font-semibold text-gray-800">{opt.optionText}</span>
                              {badgeText}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="space-y-4 pt-2">
                        <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200">
                          <p className="text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">Your Submitted Answer</p>
                          <p className="text-gray-800 font-medium whitespace-pre-wrap leading-relaxed">{studentText || "No answer submitted."}</p>
                        </div>
                        {q.keyAnswer && (
                          <div className="p-5 bg-primary/5 rounded-2xl border border-primary/10">
                            <p className="text-xs font-bold uppercase text-primary tracking-wider mb-2">Correct Key Answer Reference</p>
                            <p className="text-violet-900 font-semibold whitespace-pre-wrap leading-relaxed">{q.keyAnswer}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-4 flex justify-center">
              <button
                onClick={() => navigate("/student/assignments")}
                className="px-10 py-4 bg-primary/90 hover:bg-violet-700 text-white rounded-2xl font-bold shadow-xl shadow-violet-200 transition-all text-lg cursor-pointer"
              >
                Done Reviewing
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center animate-in fade-in zoom-in duration-200">
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-xl w-full text-center space-y-5">
          <div className={`mx-auto w-14 h-14 rounded-full flex items-center justify-center ${
            isPassed ? "bg-emerald-50 text-emerald-500" : "bg-red-50 text-red-500"
          }`}>
            {isPassed ? <CheckCircle2 size={32} /> : <X size={32} />}
          </div>
          <div className="space-y-1.5">
            <span className={`inline-block text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
              isPassed ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
            }`}>
              {isPassed ? "PASSED" : "FAILED"}
            </span>
            <h2 className="text-xl font-bold text-gray-900">Assignment Completed!</h2>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              Your responses for the assignment practice session of <span className="font-bold text-gray-800">"{assignmentMeta.contentName || "Assignment"}"</span> have been recorded.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-3 text-left">
            <div className="bg-gray-50 rounded-xl p-3 border">
              <span className="text-[9px] font-bold text-gray-400 uppercase block">Score</span>
              <span className="text-sm font-bold text-gray-900">{score}</span>
              <span className="text-[10px] text-gray-400"> / {totalQuestions}</span>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 border">
              <span className="text-[9px] font-bold text-gray-400 uppercase block">Percentage</span>
              <span className={`text-sm font-bold ${isPassed ? "text-emerald-600" : "text-red-600"}`}>{percentage}%</span>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 border">
              <span className="text-[9px] font-bold text-gray-400 uppercase block">Passing</span>
              <span className="text-sm font-bold text-gray-600">40%</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3">
            <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  isPassed ? "bg-emerald-500" : "bg-red-500"
                }`}
                style={{ width: `${Math.min(percentage, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-[9px] text-gray-400 mt-1">
              <span>0%</span>
              <span className="text-gray-500">Passing: 40%</span>
              <span>100%</span>
            </div>
          </div>

          <div className="bg-primary/5 rounded-2xl p-4 border border-primary/10 flex items-center gap-3 text-left">
            <Info size={18} className="text-primary shrink-0" />
            <p className="text-xs text-violet-900 font-medium leading-relaxed">
              Click the button below to view your test score, review correct options, and see the correct key answer for each question.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
            <button
              onClick={() => setShowDetails(true)}
              className="py-2.5 bg-primary/90 text-white rounded-2xl font-bold text-xs hover:bg-violet-700 transition-all shadow-lg shadow-violet-200 cursor-pointer"
            >
              View Score & Correct Answers
            </button>
            <button
              onClick={() => navigate("/student/assignments")}
              className="py-2.5 bg-gray-100 text-gray-700 rounded-2xl font-bold text-xs hover:bg-gray-200 transition-all border cursor-pointer"
            >
              Back to Assignments
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── PRE-QUIZ CHECKLIST SCREEN ─────────────────────────────────────────────
  if (!checklistCompleted) {
    return (
      <div className="fixed inset-0 z-[9999] bg-[#1a1b1f] flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-[#22242A] rounded-2xl shadow-2xl overflow-hidden border border-[#2d3037]">

          {/* Header */}
          <div className="p-6 pb-4 border-b border-[#2d3037]">
            <h2 className="text-xl font-bold text-white">Before you start</h2>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">
              Please enable the following requirements to start the assignment quiz:
            </p>
          </div>

          {/* Checklist Body */}
          <div className="p-6 space-y-4">

            {/* Fullscreen */}
            <div className="flex items-center justify-between bg-[#2a2d35] p-4 rounded-xl border border-[#353942]">
              <div className="flex items-center gap-3">
                <Monitor className={`w-5 h-5 ${permissions.fullscreen ? "text-green-500" : "text-slate-400"}`} />
                <div>
                  <span className="text-sm font-semibold text-white">Fullscreen mode</span>
                  <p className="text-xs text-slate-500 mt-0.5">Required to prevent tab switching during quiz</p>
                </div>
              </div>
              {permissions.fullscreen ? (
                <CheckCircle className="w-6 h-6 text-green-500 shrink-0" />
              ) : (
                <button
                  type="button"
                  onClick={enableFullscreen}
                  className="bg-[#4F46E5] hover:bg-[#4338CA] text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer"
                >
                  Enable
                </button>
              )}
            </div>

            {/* Proctoring rules info */}
            <div className="flex items-start gap-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
              <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-300 leading-relaxed">
                Switching tabs or exiting fullscreen during the quiz will count as a proctoring violation.
                <strong className="text-yellow-200"> 3 violations will result in automatic submission.</strong>
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 pt-2 bg-[#1b1c21] border-t border-[#2d3037] flex flex-col gap-3">
            <div className="text-[11px] text-yellow-500 font-semibold tracking-wide text-center">
              You must enable fullscreen to proceed.
            </div>
            <button
              type="button"
              onClick={startAttemptAfterChecklist}
              disabled={!permissions.fullscreen}
              className="w-full bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <Play className="w-4 h-4 fill-white" /> Let's Start the Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }
  // ──────────────────────────────────────────────────────────────────────────────

  const currentQ = questions[currentIdx] || {};

  // Stats calculation
  const isMarked = flaggedQuestions.has(currentQ.id);
  const markedCount = flaggedQuestions.size;
  const answeredCount = questions.filter(q => {
    const hasAns = (q.type === "MCQ" && selectedOptions[q.id] !== undefined && selectedOptions[q.id] !== null && selectedOptions[q.id] !== "") ||
                   (q.type === "LONG_ANSWER" && answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== "");
    return hasAns;
  }).length;
  const notAnsweredCount = questions.length - answeredCount;

  return (
    <div className="fixed inset-0 z-40 bg-white w-screen h-screen flex flex-col select-none">
      {/* 1. TOP HEADER (Dark background) */}
      <header className="h-16 bg-[#111827] text-white border-b border-slate-800 flex items-center justify-between pl-3 pr-6 shrink-0">
        <div className="flex items-center gap-3">
          <img
            src={orgLogo || defaultOrgLogo}
            alt="Logo"
            className="w-11 h-11 object-cover rounded-full shrink-0 shadow-md"
          />
          <div className="flex flex-col leading-tight">
            <h1 className="font-bold text-base text-white tracking-wide truncate">
              {orgName || localStorage.getItem("organizationName") || "Assignment Workspace"}
            </h1>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
              Student Hub
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {timeLeft !== null && (
            <div className={`bg-[#1f2937] border px-4 py-1.5 rounded-lg font-mono font-bold text-sm text-white border-slate-700`}>
              Time left: {formatTimeLeft(timeLeft)}
            </div>
          )}

          {/* Proctoring warning badge */}
          {checklistCompleted && proctorWarnings > 0 && (
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${
              proctorWarnings >= 3
                ? "bg-red-900/60 text-red-300 border-red-700 animate-pulse"
                : "bg-yellow-900/60 text-yellow-300 border-yellow-700"
            }`}>
              <AlertTriangle className="w-3.5 h-3.5" />
              {proctorWarnings}/3 Warnings
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="bg-[#8E1A1A] hover:bg-[#A92222] text-white px-5 py-2 rounded-lg font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit and end attempt"}
          </button>
        </div>
      </header>

      {/* Proctoring termination overlay */}
      {isTerminated && (
        <div className="absolute inset-0 z-50 bg-black/85 flex items-center justify-center">
          <div className="bg-[#1a1b1f] border border-red-700 rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Quiz Terminated</h2>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              Your assignment has been automatically submitted due to a proctoring violation:
            </p>
            <div className="bg-red-900/30 border border-red-700/40 rounded-xl px-4 py-3 text-sm font-semibold text-red-300 mb-4">
              {terminationReason}
            </div>
            <p className="text-xs text-slate-500">Please wait while your responses are being submitted...</p>
          </div>
        </div>
      )}

      {/* 2. BODY CONTENT (Sidebar + Question area + Answer panel) */}
      <div className="flex flex-1 h-[calc(100vh-4rem)] overflow-hidden">
        
        {/* LEFT SIDEBAR (Dark background) */}
        <aside className="w-64 bg-[#0F131E] border-r border-slate-800 text-slate-300 flex flex-col shrink-0">
          <div className="p-4 border-b border-slate-800">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">Course</span>
            <h2 className="text-base font-bold text-white mt-1 leading-snug truncate">
              {assignmentMeta.courseName || "Assignment Course"}
            </h2>
          </div>

          <div className="p-4 border-b border-slate-800">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">Assignment</span>
            <h2 className="text-base font-bold text-white mt-1 leading-snug truncate">
              {assignmentMeta.contentName || "Practice Session"}
            </h2>
          </div>

          {/* Question statistics */}
          <div className="p-4 border-b border-slate-800 space-y-3">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">Question Stats</span>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  Answered
                </span>
                <span className="font-bold text-emerald-400 font-mono">{answeredCount}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  Marked for Review
                </span>
                <span className="font-bold font-mono text-amber-600">{markedCount}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  Not Answered
                </span>
                <span className="font-bold text-rose-400 font-mono">{notAnsweredCount}</span>
              </div>
            </div>
          </div>

          {/* Questions Grid */}
          <div className="p-4 flex-1 overflow-y-auto">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold mb-3">Questions</span>
            <div className="grid grid-cols-4 gap-2">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIdx;
                const isQMarked = flaggedQuestions.has(q.id);
                const isQAnswered = (q.type === "MCQ" && selectedOptions[q.id] !== undefined && selectedOptions[q.id] !== null && selectedOptions[q.id] !== "") ||
                                    (q.type === "LONG_ANSWER" && answers[q.id] !== undefined && answers[q.id] !== null && answers[q.id] !== "");

                let bgClass = "bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100 hover:text-slate-800";
                if (isQMarked) {
                  bgClass = "bg-amber-500 text-white hover:bg-amber-600 border-amber-500";
                } else if (isQAnswered) {
                  bgClass = "bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-600";
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`w-10 h-10 rounded-lg text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${bgClass} ${
                      isCurrent ? "ring-2 ring-primary ring-offset-2 ring-offset-white" : ""
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Workspace Area: Split Screen columns */}
        <main className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-200">
          
          {/* Left Column: Question Details */}
          <section className="bg-white overflow-y-auto p-8 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="text-sm font-semibold text-slate-500">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={currentIdx === 0}
                  className="border border-slate-200 hover:border-slate-300 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white transition"
                >
                  Previous question
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={currentIdx === questions.length - 1}
                  className="border border-slate-200 hover:border-slate-300 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white transition"
                >
                  Next question
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-col">
              {currentQ.type === "MCQ" && (
                <div className="flex items-center gap-2 mb-2 text-xxs font-bold text-emerald-600 uppercase bg-emerald-50 px-2.5 py-1 rounded w-fit tracking-wider">
                  <span>Single correct answer</span>
                </div>
              )}
              {currentQ.type === "LONG_ANSWER" && (
                <div className="flex items-center gap-2 mb-2 text-xxs font-bold text-indigo-600 uppercase bg-indigo-50 px-2.5 py-1 rounded w-fit tracking-wider">
                  <span>Long answer question</span>
                </div>
              )}
              <span className="text-xs font-mono text-slate-400 mb-4 block">
                +{currentQ.marks || 1} on correct answer.
              </span>

              <h2 className="text-xl font-bold text-slate-900 leading-snug">
                {currentQ.title || "Loading question..."}
              </h2>

              {currentQ.description && (
                <div className="mt-4 text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {limitTo250Words(currentQ.description)}
                </div>
              )}
            </div>
          </section>

          {/* Right Column: Answer Panel */}
          <section className="bg-[#FAFBFD] overflow-y-auto p-8 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 min-h-[38px]">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
                {currentQ.type === "MCQ" ? "Select Answer" : "Your Answer"}
              </h3>
            </div>

            <div className="flex-1 mt-6">
              {currentQ.type === "MCQ" && (
                <MCQQuestion
                  question={currentQ}
                  selectedOptionId={selectedOptions[currentQ.id] || null}
                  onSelect={handleMCQSelect}
                />
              )}

              {currentQ.type === "LONG_ANSWER" && (
                <LongAnswerQuestion
                  question={currentQ}
                  answer={answers[currentQ.id] || ""}
                  onChange={handleTextChange}
                />
              )}
            </div>

            {/* Answer Actions */}
            <div className="mt-8 pt-4 border-t border-slate-100 flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={toggleMarkedForReview}
                className="hover:bg-amber-600 text-white px-4 py-1.5 rounded-lg font-semibold text-xs transition-all bg-amber-500 border border-amber-500 shadow-sm cursor-pointer"
              >
                {isMarked ? "Unmark Review" : "Mark for Review"}
              </button>
              <button
                type="button"
                onClick={handleClearResponse}
                className="border border-slate-200 hover:border-slate-300 text-slate-600 px-4 py-1.5 rounded-lg font-semibold text-xs transition-all bg-white cursor-pointer"
              >
                Clear response
              </button>
            </div>
          </section>

        </main>
      </div>

    </div>
  );
}

export default AttemptAssignment;

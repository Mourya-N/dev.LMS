import React, { useState, useEffect } from "react";
import {
  X,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Briefcase,
  FileText,
  Loader2,
  ChevronRight,
  ChevronLeft,
  Target,
  Sparkles,
  ArrowRight,
  Search,
  Zap,
} from "lucide-react";

const JOB_ROLES = [
  "Software Engineer",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Analyst",
  "DevOps Engineer",
  "Machine Learning Engineer",
  "Product Manager",
  "UI/UX Designer",
  "QA Engineer",
  "Mobile Developer",
  "Cloud Engineer",
  "Cybersecurity Analyst",
  "Business Analyst",
  "Database Administrator",
];

export default function ResumeScoreModal({
  isOpen,
  onClose,
  resumeId,
  onAnalyze,
}) {
  const [step, setStep] = useState("form"); // 'form' | 'loading' | 'results'
  const [jobRole, setJobRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [scoreData, setScoreData] = useState(null);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [animatedScore, setAnimatedScore] = useState(0);

  // Reset when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep("form");
      setJobRole("");
      setJobDescription("");
      setScoreData(null);
      setError("");
      setSearchQuery("");
      setAnimatedScore(0);
    }
  }, [isOpen]);

  // Animate score when results arrive
  useEffect(() => {
    if (step === "results" && scoreData) {
      const target = scoreData.overallScore || 0;
      let current = 0;
      const timer = setInterval(() => {
        current += 1;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        setAnimatedScore(current);
      }, 15);
      return () => clearInterval(timer);
    }
  }, [step, scoreData]);

  const filteredRoles = JOB_ROLES.filter((r) =>
    r.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAnalyze = async () => {
    if (!jobRole) {
      setError("Please select a job role.");
      return;
    }
    setError("");
    setStep("loading");

    try {
      const result = await onAnalyze(jobRole, jobDescription);
      setScoreData(result);
      setStep("results");
    } catch (err) {
      console.error("Score analysis error:", err);
      setError("Failed to analyze resume. Please try again.");
      setStep("form");
    }
  };

  if (!isOpen) return null;

  const getScoreColor = (score, max = 100) => {
    const pct = max > 0 ? (score / max) * 100 : 0;
    if (pct >= 80) return "#22C55E";
    if (pct >= 60) return "#F59E0B";
    if (pct >= 40) return "#F97316";
    return "#EF4444";
  };

  const getScoreLabel = (score) => {
    if (score >= 85) return "Excellent";
    if (score >= 70) return "Good";
    if (score >= 50) return "Average";
    if (score >= 30) return "Below Average";
    return "Needs Work";
  };

  const getScoreEmoji = (score) => {
    if (score >= 85) return "🎯";
    if (score >= 70) return "✅";
    if (score >= 50) return "⚠️";
    return "🔴";
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      style={{ animation: "fadeIn 0.2s ease-out" }}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full overflow-hidden"
        style={{
          maxWidth: step === "results" ? "580px" : "500px",
          maxHeight: "90vh",
          animation: "slideUp 0.3s ease-out",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ============ STEP 1: FORM ============ */}
        {step === "form" && (
          <>
            {/* Header */}
            <div className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary via-[#7C3AED] to-primary/80" />
              <div className="absolute inset-0 opacity-10">
                <div className="absolute top-4 right-8 w-20 h-20 border border-white/30 rounded-full" />
                <div className="absolute bottom-2 left-6 w-12 h-12 border border-white/20 rounded-full" />
              </div>
              <div className="relative px-6 py-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/15 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <Target size={20} className="text-white" />
                  </div>
                  <div>
                    <h2 className="font-bold text-white text-lg">
                      ATS Score Analyzer
                    </h2>
                    <p className="text-white/70 text-xs">
                      Check how well your resume matches a job role
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="text-white/60 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Job Role Selection */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2">
                  <Briefcase size={14} className="text-primary" />
                  Select Job Role
                  <span className="text-red-400 text-xs">*</span>
                </label>

                {/* Search box */}
                <div className="relative mb-2">
                  <Search
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search roles..."
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-gray-50"
                  />
                </div>

                {/* Role grid */}
                <div className="grid grid-cols-2 gap-1.5 max-h-[200px] overflow-y-auto pr-1 custom-scrollbar">
                  {filteredRoles.map((role) => (
                    <button
                      key={role}
                      onClick={() => {
                        setJobRole(role);
                        setError("");
                      }}
                      className={`text-left text-xs px-3 py-2.5 rounded-lg border transition-all ${
                        jobRole === role
                          ? "border-primary bg-primary/10 text-primary font-medium shadow-sm"
                          : "border-gray-150 bg-white hover:border-primary/40 hover:bg-primary/5 text-gray-600"
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>

                {filteredRoles.length === 0 && (
                  <p className="text-xs text-gray-400 text-center py-3">
                    No matching roles found
                  </p>
                )}
              </div>

              {/* Job Description (Optional) */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-2">
                  <FileText size={14} className="text-primary" />
                  Job Description
                  <span className="text-gray-400 text-xs font-normal ml-1">
                    (optional)
                  </span>
                </label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description here to get a more accurate score. The analyzer will extract relevant keywords from it..."
                  rows={4}
                  className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none bg-gray-50 placeholder:text-gray-400"
                />
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-center gap-2 text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg">
                  <AlertCircle size={14} />
                  {error}
                </div>
              )}

              {/* Analyze Button */}
              <button
                onClick={handleAnalyze}
                disabled={!jobRole}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white text-sm font-semibold py-3 rounded-xl transition-all shadow-lg shadow-primary/20 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Sparkles size={16} />
                Analyze Resume
                <ArrowRight size={14} />
              </button>
            </div>
          </>
        )}

        {/* ============ STEP: LOADING ============ */}
        {step === "loading" && (
          <div className="flex flex-col items-center justify-center py-20 px-6">
            <div className="relative w-20 h-20 mb-6">
              <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
              <div
                className="absolute inset-0 border-4 border-transparent border-t-primary rounded-full"
                style={{ animation: "spin 0.8s linear infinite" }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Zap size={24} className="text-primary" />
              </div>
            </div>
            <h3 className="text-base font-bold text-gray-800 mb-1">
              Analyzing Your Resume
            </h3>
            <p className="text-xs text-gray-500 text-center max-w-xs">
              Matching keywords, evaluating sections, and calculating your ATS
              compatibility score for{" "}
              <span className="font-semibold text-primary">{jobRole}</span>
            </p>
          </div>
        )}

        {/* ============ STEP 2: RESULTS ============ */}
        {step === "results" && scoreData && (
          <div
            className="overflow-y-auto"
            style={{ maxHeight: "90vh" }}
          >
            {/* Results Header */}
            <div className="relative overflow-hidden">
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(135deg, ${getScoreColor(scoreData.overallScore)}15, ${getScoreColor(scoreData.overallScore)}05)`,
                }}
              />
              <div className="relative px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp
                    size={18}
                    style={{ color: getScoreColor(scoreData.overallScore) }}
                  />
                  <div>
                    <h2 className="font-bold text-gray-800 text-base">
                      ATS Analysis Results
                    </h2>
                    <p className="text-xs text-gray-500">
                      {scoreData.jobRole}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-100"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Score Circle */}
            <div className="flex justify-center py-5">
              <div className="relative w-36 h-36">
                <svg
                  className="w-36 h-36 -rotate-90"
                  viewBox="0 0 120 120"
                >
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#F3F4F6"
                    strokeWidth="8"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke={getScoreColor(animatedScore)}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${(animatedScore / 100) * 327} 327`}
                    style={{ transition: "stroke-dasharray 0.3s ease-out" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xs mb-0.5">
                    {getScoreEmoji(scoreData.overallScore)}
                  </span>
                  <span
                    className="text-3xl font-bold"
                    style={{
                      color: getScoreColor(scoreData.overallScore),
                    }}
                  >
                    {animatedScore}
                  </span>
                  <span className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase">
                    {getScoreLabel(scoreData.overallScore)}
                  </span>
                </div>
              </div>
            </div>

            {/* Keyword Match Banner */}
            <div className="mx-6 mb-4 p-3 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-blue-700 flex items-center gap-1.5">
                  <Target size={13} />
                  Keyword Match Rate
                </span>
                <span
                  className="text-sm font-bold"
                  style={{
                    color: getScoreColor(
                      scoreData.keywordMatchPercentage
                    ),
                  }}
                >
                  {scoreData.keywordMatchPercentage}%
                </span>
              </div>
              <div className="w-full h-2 bg-blue-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: `${scoreData.keywordMatchPercentage}%`,
                    backgroundColor: getScoreColor(
                      scoreData.keywordMatchPercentage
                    ),
                  }}
                />
              </div>
              <div className="flex justify-between mt-1.5">
                <span className="text-[10px] text-green-600 font-medium">
                  {scoreData.matchedKeywords?.length || 0} matched
                </span>
                <span className="text-[10px] text-red-500 font-medium">
                  {scoreData.missingKeywords?.length || 0} missing
                </span>
              </div>
            </div>

            {/* Matched / Missing Keywords */}
            <div className="mx-6 mb-4 grid grid-cols-2 gap-3">
              {/* Matched */}
              <div className="border border-green-100 rounded-xl p-3 bg-green-50/50">
                <h5 className="text-[10px] font-bold text-green-700 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <CheckCircle size={11} />
                  Matched Keywords
                </h5>
                <div className="flex flex-wrap gap-1 max-h-[100px] overflow-y-auto">
                  {(scoreData.matchedKeywords || []).map((kw, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium"
                    >
                      {kw}
                    </span>
                  ))}
                  {(!scoreData.matchedKeywords ||
                    scoreData.matchedKeywords.length === 0) && (
                    <span className="text-[10px] text-gray-400 italic">
                      None found
                    </span>
                  )}
                </div>
              </div>

              {/* Missing */}
              <div className="border border-red-100 rounded-xl p-3 bg-red-50/50">
                <h5 className="text-[10px] font-bold text-red-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <AlertCircle size={11} />
                  Missing Keywords
                </h5>
                <div className="flex flex-wrap gap-1 max-h-[100px] overflow-y-auto">
                  {(scoreData.missingKeywords || [])
                    .slice(0, 15)
                    .map((kw, i) => (
                      <span
                        key={i}
                        className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium"
                      >
                        {kw}
                      </span>
                    ))}
                  {scoreData.missingKeywords?.length > 15 && (
                    <span className="text-[10px] text-gray-400">
                      +{scoreData.missingKeywords.length - 15} more
                    </span>
                  )}
                  {(!scoreData.missingKeywords ||
                    scoreData.missingKeywords.length === 0) && (
                    <span className="text-[10px] text-gray-400 italic">
                      All matched!
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="px-6 pb-4 space-y-2">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Category Breakdown
              </h4>
              {Object.entries(scoreData.categoryScores || {}).map(
                ([category, score]) => {
                  const maxMap = {
                    "Skills Match": 100,
                    "Experience Match": 100,
                    "Education Match": 100,
                    "Formatting Score": 100,
                  };
                  const max = maxMap[category] || 20;
                  const pct = Math.round((score / max) * 100);
                  return (
                    <div key={category}>
                      <div className="flex justify-between text-xs mb-0.5">
                        <span className="text-gray-600 font-medium">
                          {category}
                        </span>
                        <span
                          className="font-bold"
                          style={{ color: getScoreColor(score, max) }}
                        >
                          {score}/{max}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: getScoreColor(score, max),
                          }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            {/* Suggestions */}
            {scoreData.suggestions?.length > 0 && (
              <div className="px-6 pb-4 space-y-1.5">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Suggestions
                </h4>
                {scoreData.suggestions.map((s, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2 text-xs rounded-lg p-2.5 ${
                      i === 0
                        ? scoreData.overallScore >= 70
                          ? "bg-green-50 text-green-700 border border-green-100"
                          : scoreData.overallScore >= 50
                            ? "bg-amber-50 text-amber-700 border border-amber-100"
                            : "bg-red-50 text-red-700 border border-red-100"
                        : "bg-gray-50 text-gray-600"
                    }`}
                  >
                    {i === 0 ? (
                      <Sparkles
                        size={13}
                        className="mt-0.5 shrink-0"
                      />
                    ) : (
                      <ChevronRight
                        size={13}
                        className="text-gray-400 mt-0.5 shrink-0"
                      />
                    )}
                    <span>{s}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Footer Buttons */}
            <div className="px-6 pb-6 flex gap-3">
              <button
                onClick={() => {
                  setStep("form");
                  setScoreData(null);
                  setAnimatedScore(0);
                }}
                className="flex-1 flex items-center justify-center gap-1.5 text-gray-600 text-sm font-medium py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <ChevronLeft size={14} />
                Try Another Role
              </button>
              <button
                onClick={onClose}
                className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white text-sm font-semibold py-2.5 rounded-xl transition-all shadow-md shadow-primary/20"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
}

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, Calendar, Award, Code, BookOpen, AlertCircle, Clock } from "lucide-react";
import { AdminSecondaryNav } from "./AdminSecondaryNav";
import { getStudentPerformanceDetails } from "../../../services/CodingLabService";

const difficultyBadgeColors = {
  EASY: 'bg-emerald-50 text-emerald-600 border border-emerald-100/50',
  MEDIUM: 'bg-amber-50 text-amber-600 border border-amber-100/50',
  HARD: 'bg-rose-50 text-rose-600 border border-rose-100/50',
};

const verdictBadgeColors = {
  ACCEPTED: 'bg-emerald-50 text-emerald-600 border border-emerald-100/50',
  WRONG_ANSWER: 'bg-rose-50 text-rose-600 border border-rose-100/50',
  TIME_LIMIT_EXCEEDED: 'bg-amber-50 text-amber-600 border border-amber-100/50',
  MEMORY_LIMIT_EXCEEDED: 'bg-amber-50 text-amber-600 border border-amber-100/50',
  COMPILE_ERROR: 'bg-slate-100 text-slate-500 border border-slate-200',
  RUNTIME_ERROR: 'bg-rose-50 text-rose-600 border border-rose-100/50',
  PENDING: 'bg-primary/5 text-primary border border-primary/20',
};

export function StudentDetailsPage() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await getStudentPerformanceDetails(studentId);
        setDetails(res.data);
      } catch (err) {
        console.error("Failed to load student details:", err);
        setError(err.response?.data?.message || "Failed to load student performance details.");
      } finally {
        setLoading(false);
      }
    };

    if (studentId) {
      fetchDetails();
    }
  }, [studentId]);

  const formatTimestamp = (isoString) => {
    if (!isoString) return "—";
    const normalized =
      isoString.endsWith("Z") || isoString.includes("+")
        ? isoString
        : isoString + "Z";
    const date = new Date(normalized);
    if (isNaN(date.getTime())) return "—";
    return date.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getDifficultyLabel = (difficulty) => {
    switch (difficulty) {
      case "EASY": return "Easy";
      case "MEDIUM": return "Medium";
      case "HARD": return "Hard";
      default: return difficulty;
    }
  };

  const getVerdictLabel = (verdict) => {
    switch (verdict) {
      case "ACCEPTED": return "Accepted";
      case "WRONG_ANSWER": return "Wrong Answer";
      case "TIME_LIMIT_EXCEEDED": return "TLE";
      case "MEMORY_LIMIT_EXCEEDED": return "MLE";
      case "COMPILE_ERROR": return "Compile Error";
      case "RUNTIME_ERROR": return "Runtime Error";
      case "PENDING": return "Pending";
      default: return verdict;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <AdminSecondaryNav />
        
        {/* Back Link */}
        <button
          onClick={() => navigate("/orgadmin/coding-lab/performance")}
          className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-primary hover:text-primary/80 transition-colors mb-5 cursor-pointer"
        >
          <ChevronLeft size={16} /> Back to Students
        </button>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-40 gap-3">
            <div className="w-8 h-8 border-2 border-primary/20 border-b-primary rounded-full animate-spin"></div>
            <p className="text-xs font-semibold text-slate-400">Loading student details…</p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-100/50 rounded-[32px] p-8 text-center max-w-lg mx-auto mt-10 shadow-sm">
            <AlertCircle className="mx-auto text-rose-500 mb-2" size={32} />
            <h3 className="text-rose-800 font-bold mb-1">Error Loading Data</h3>
            <p className="text-rose-600 text-sm font-semibold">{error}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Student Header Card */}
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
              <div className="relative z-10">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight leading-tight">{details.studentName}</h1>
                <p className="text-slate-500 text-xs font-semibold mt-1">Coding lab portfolio performance summary</p>
              </div>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Card 1: Problems Solved */}
              <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100/50 flex items-center justify-center text-emerald-600">
                  <Award size={24} />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Problems Solved
                  </span>
                  <span className="text-2xl font-bold text-slate-800">{details.problemsSolved}</span>
                </div>
              </div>

              {/* Card 2: Total Submissions */}
              <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center text-primary">
                  <Code size={24} />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Total Submissions
                  </span>
                  <span className="text-2xl font-bold text-slate-800">{details.totalSubmissions}</span>
                </div>
              </div>

              {/* Card 3: Last Active */}
              <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center text-primary">
                  <Calendar size={24} />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Last Active
                  </span>
                  <span className="text-sm font-semibold text-slate-800 block mt-1">
                    {formatTimestamp(details.lastSubmission)}
                  </span>
                </div>
              </div>
            </div>

            {/* Middle Section: Difficulty Breakdown */}
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
                <BookOpen size={18} className="text-slate-500" /> Solved Difficulty Breakdown
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Easy */}
                <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-emerald-700 bg-emerald-50 border border-emerald-100/50">
                      Easy Solved
                    </span>
                    <span className="text-lg font-bold text-slate-800">
                      {details.difficultyBreakdown?.easySolved || 0}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mt-3">
                    <div
                      className="bg-emerald-500 h-1.5 rounded-full"
                      style={{
                        width: `${Math.min(
                          100,
                          ((details.difficultyBreakdown?.easySolved || 0) /
                            Math.max(1, details.problemsSolved)) *
                            100
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Medium */}
                <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-amber-700 bg-amber-50 border border-amber-100/50">
                      Medium Solved
                    </span>
                    <span className="text-lg font-bold text-slate-800">
                      {details.difficultyBreakdown?.mediumSolved || 0}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mt-3">
                    <div
                      className="bg-amber-500 h-1.5 rounded-full"
                      style={{
                        width: `${Math.min(
                          100,
                          ((details.difficultyBreakdown?.mediumSolved || 0) /
                            Math.max(1, details.problemsSolved)) *
                            100
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>

                {/* Hard */}
                <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-rose-700 bg-rose-50 border border-rose-100/50">
                      Hard Solved
                    </span>
                    <span className="text-lg font-bold text-slate-800">
                      {details.difficultyBreakdown?.hardSolved || 0}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mt-3">
                    <div
                      className="bg-rose-500 h-1.5 rounded-full"
                      style={{
                        width: `${Math.min(
                          100,
                          ((details.difficultyBreakdown?.hardSolved || 0) /
                            Math.max(1, details.problemsSolved)) *
                            100
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Submission History Section */}
            <div className="rounded-[32px] border border-slate-200 bg-white overflow-hidden shadow-sm p-0">
              <div className="p-6 border-b border-slate-100">
                <h2 className="text-base font-bold text-slate-800">Submission History</h2>
                <p className="text-xs text-slate-500 mt-0.5">All past coding submissions for this student</p>
              </div>

              {details.recentSubmissions && details.recentSubmissions.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-12">#</th>
                        <th className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]">Problem Title</th>
                        <th className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-28">Difficulty</th>
                        <th className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-36">Verdict</th>
                        <th className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-28">Runtime</th>
                        <th className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-28">Memory</th>
                        <th className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-48">Submitted At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {details.recentSubmissions.map((sub, idx) => {
                        const diffBadge = difficultyBadgeColors[sub.difficulty] || 'bg-slate-100 text-slate-655 border border-slate-200';
                        const verdictBadge = verdictBadgeColors[sub.verdict] || 'bg-slate-100 text-slate-655 border border-slate-200';
                        const memoryMb = sub.memory ? (sub.memory / 1024).toFixed(1) : null;

                        return (
                          <tr key={idx} className="hover:bg-slate-50/50 transition-all duration-300">
                            <td className="py-4.5 px-6 text-slate-400 text-xs font-mono font-semibold">{idx + 1}</td>
                            <td className="py-4.5 px-6 font-semibold text-slate-800">{sub.problemTitle}</td>
                            <td className="py-4.5 px-6">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${diffBadge}`}>
                                {getDifficultyLabel(sub.difficulty)}
                              </span>
                            </td>
                            <td className="py-4.5 px-6">
                              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${verdictBadge}`}>
                                {getVerdictLabel(sub.verdict)}
                              </span>
                            </td>
                            <td className="py-4.5 px-6 text-slate-500 font-semibold font-mono text-xs">
                              {sub.runtime !== null ? `${sub.runtime} ms` : "—"}
                            </td>
                            <td className="py-4.5 px-6 text-slate-500 font-semibold font-mono text-xs">
                              {memoryMb !== null ? `${memoryMb} MB` : "—"}
                            </td>
                            <td className="py-4.5 px-6 text-xs text-slate-400 font-semibold">
                              {formatTimestamp(sub.submittedAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-16 text-center text-slate-450 text-sm font-semibold">
                  This student has no submission history.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

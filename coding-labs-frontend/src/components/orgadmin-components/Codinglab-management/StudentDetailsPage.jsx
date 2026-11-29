import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ChevronLeft, Calendar, Award, Code, BookOpen, AlertCircle } from "lucide-react";
import { AdminSecondaryNav } from "./AdminSecondaryNav";
import { getStudentPerformanceDetails } from "../../../services/coding-labs/students";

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
    // Backend returns LocalDateTime with no timezone suffix (e.g. "2026-07-03T01:14:00").
    // Appending 'Z' tells the browser it is UTC, so it converts correctly to local time.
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

  const getDifficultyStyle = (difficulty) => {
    switch (difficulty) {
      case "EASY":
        return { color: "#16A34A", bg: "#DCFCE7", label: "Easy" };
      case "MEDIUM":
        return { color: "#D97706", bg: "#FEF3C7", label: "Medium" };
      case "HARD":
        return { color: "#DC2626", bg: "#FEE2E2", label: "Hard" };
      default:
        return { color: "#6B7280", bg: "#F3F4F6", label: difficulty };
    }
  };

  const getVerdictStyle = (verdict) => {
    switch (verdict) {
      case "ACCEPTED":
        return { color: "#16A34A", bg: "#DCFCE7", label: "Accepted" };
      case "WRONG_ANSWER":
        return { color: "#DC2626", bg: "#FEE2E2", label: "Wrong Answer" };
      case "TIME_LIMIT_EXCEEDED":
        return { color: "#D97706", bg: "#FEF3C7", label: "TLE" };
      case "MEMORY_LIMIT_EXCEEDED":
        return { color: "#D97706", bg: "#FEF3C7", label: "MLE" };
      case "COMPILE_ERROR":
        return { color: "#4B5563", bg: "#F3F4F6", label: "Compile Error" };
      case "RUNTIME_ERROR":
        return { color: "#DC2626", bg: "#FEE2E2", label: "Runtime Error" };
      case "PENDING":
        return { color: "#8B5CF6", bg: "#F3EEFF", label: "Pending" };
      default:
        return { color: "#6B7280", bg: "#F3F4F6", label: verdict };
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F9FAFB]">
      <AdminSecondaryNav />
      <div className="flex-1 overflow-y-auto p-6">
        {/* Back Link */}
        <button
          onClick={() => navigate("/orgadmin/coding-lab/performance")}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#8B5CF6] transition-colors mb-5 cursor-pointer font-medium"
        >
          <ChevronLeft size={16} /> Back to Students
        </button>

        {loading ? (
          <div className="flex justify-center items-center py-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8B5CF6]"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center max-w-lg mx-auto mt-10">
            <AlertCircle className="mx-auto text-red-500 mb-2" size={32} />
            <h3 className="text-red-800 font-semibold mb-1">Error Loading Data</h3>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Student Header */}
            <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
              <h1 className="text-2xl font-bold text-gray-900">{details.studentName}</h1>
              <p className="text-sm text-gray-500 mt-1">Coding lab portfolio performance summary.</p>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Problems Solved */}
              <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-green-50 rounded-lg text-green-600">
                  <Award size={24} />
                </div>
                <div>
                  <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">
                    Problems Solved
                  </span>
                  <span className="text-2xl font-bold text-gray-900">{details.problemsSolved}</span>
                </div>
              </div>

              {/* Card 2: Total Submissions */}
              <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                  <Code size={24} />
                </div>
                <div>
                  <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">
                    Total Submissions
                  </span>
                  <span className="text-2xl font-bold text-gray-900">{details.totalSubmissions}</span>
                </div>
              </div>

              {/* Card 3: Last Active */}
              <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-purple-50 rounded-lg text-purple-600">
                  <Calendar size={24} />
                </div>
                <div>
                  <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block">
                    Last Active
                  </span>
                  <span className="text-sm font-semibold text-gray-900 block mt-1">
                    {formatTimestamp(details.lastSubmission)}
                  </span>
                </div>
              </div>
            </div>

            {/* Middle Section: Difficulty Breakdown */}
            <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
              <h2 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                <BookOpen size={18} className="text-gray-500" /> Solved Difficulty Breakdown
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Easy */}
                <div className="bg-[#FAFAFA] rounded-lg p-4 border border-gray-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-green-700 bg-green-50">
                      Easy Solved
                    </span>
                    <span className="text-lg font-bold text-gray-900">
                      {details.difficultyBreakdown?.easySolved || 0}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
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
                <div className="bg-[#FAFAFA] rounded-lg p-4 border border-gray-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-amber-700 bg-amber-50">
                      Medium Solved
                    </span>
                    <span className="text-lg font-bold text-gray-900">
                      {details.difficultyBreakdown?.mediumSolved || 0}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-amber-500 h-2 rounded-full"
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
                <div className="bg-[#FAFAFA] rounded-lg p-4 border border-gray-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-red-700 bg-red-50">
                      Hard Solved
                    </span>
                    <span className="text-lg font-bold text-gray-900">
                      {details.difficultyBreakdown?.hardSolved || 0}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className="bg-red-500 h-2 rounded-full"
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
            <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-base font-bold text-gray-900">Submission History</h2>
                <p className="text-xs text-gray-500 mt-0.5">Showing all past coding submissions for this student.</p>
              </div>

              {details.recentSubmissions && details.recentSubmissions.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: "1px solid #F3F4F6", background: "#FCFCFD" }}>
                      <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500">#</th>
                      <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500">Problem Title</th>
                      <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500">Difficulty</th>
                      <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500">Verdict</th>
                      <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500">Runtime</th>
                      <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500">Memory</th>
                      <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500">Submitted At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {details.recentSubmissions.map((sub, idx) => {
                      const diffStyle = getDifficultyStyle(sub.difficulty);
                      const verdStyle = getVerdictStyle(sub.verdict);
                      const memoryMb = sub.memory ? (sub.memory / 1024).toFixed(1) : null;

                      return (
                        <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <td className="py-3.5 px-6 text-gray-400 text-xs">{idx + 1}</td>
                          <td className="py-3.5 px-6 font-semibold text-gray-900">{sub.problemTitle}</td>
                          <td className="py-3.5 px-6">
                            <span
                              className="px-2 py-0.5 rounded-full text-xs font-medium"
                              style={{ background: diffStyle.bg, color: diffStyle.color }}
                            >
                              {diffStyle.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-6">
                            <span
                              className="px-2 py-0.5 rounded-full text-xs font-semibold"
                              style={{ background: verdStyle.bg, color: verdStyle.color }}
                            >
                              {verdStyle.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-6 text-gray-600 font-medium">
                            {sub.runtime !== null ? `${sub.runtime} ms` : "—"}
                          </td>
                          <td className="py-3.5 px-6 text-gray-600 font-medium">
                            {memoryMb !== null ? `${memoryMb} MB` : "—"}
                          </td>
                          <td className="py-3.5 px-6 text-xs text-gray-500">
                            {formatTimestamp(sub.submittedAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              ) : (
                <div className="py-16 text-center text-gray-400 text-sm">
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

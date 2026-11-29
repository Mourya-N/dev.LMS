import { useState, useEffect } from "react";
import { X, RefreshCw } from "lucide-react";
import { getAdminSubmissions } from "../../../services/coding-labs/submissions";

const formatVerdict = (v) => {
  if (!v) return "";
  const parts = v.split("_");
  return parts.map((p) => p.charAt(0) + p.slice(1).toLowerCase()).join(" ");
};

const getVerdictStyle = (v) => {
  if (v === "ACCEPTED") {
    return { bg: "#DCFCE7", color: "#16A34A" };
  } else if (v === "WRONG_ANSWER") {
    return { bg: "#FEF9C3", color: "#D97706" };
  } else if (v === "TIME_LIMIT_EXCEEDED") {
    return { bg: "#FEE2E2", color: "#DC2626" };
  } else {
    return { bg: "#F3F4F6", color: "#6B7280" }; // fallback (e.g. Runtime Error)
  }
};

const formatLanguage = (l) => {
  if (!l) return "";
  if (l === "CPP") return "C++";
  if (l === "JAVASCRIPT") return "JavaScript";
  return l.charAt(0) + l.slice(1).toLowerCase();
};

const formatTime = (timeStr) => {
  if (!timeStr) return "";
  // Backend returns LocalDateTime with no timezone suffix.
  // Appending 'Z' tells the browser it is UTC so relative times are correct.
  const normalized =
    timeStr.endsWith("Z") || timeStr.includes("+") ? timeStr : timeStr + "Z";
  const d = new Date(normalized);
  const diffMs = new Date() - d;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};


export function RecentSubmissions() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const res = await getAdminSubmissions({ size: 10 });
      // The backend returns a PageResponse inside ApiResponse
      const data = res.data?.data?.content || res.data?.content || [];
      setSubmissions(data);
    } catch (err) {
      console.error("Failed to fetch recent submissions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  return (
    <div
      className="bg-white rounded-xl p-5 flex flex-col h-full border border-gray-100"
      style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900">
          Recent Submissions
        </h3>
        <button
          onClick={fetchSubmissions}
          disabled={loading}
          className="p-1 rounded-lg text-gray-400 hover:text-[#8B5CF6] hover:bg-gray-50 transition-colors cursor-pointer"
          title="Refresh"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="overflow-auto flex-1">
        {loading && submissions.length === 0 ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#8B5CF6]"></div>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Student Name", "Problem", "Verdict", "Language", "Time"].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => {
                const vs = getVerdictStyle(s.verdict);
                return (
                  <tr
                    key={s.id}
                    className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => setSelected(s)}
                  >
                    <td className="py-2.5 px-3 font-semibold text-gray-900">
                      {s.studentName || s.userId || "Unknown"}
                    </td>
                    <td className="py-2.5 px-3 text-gray-600 font-medium">
                      {s.problemTitle || "Untitled"}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
                        style={{ background: vs.bg, color: vs.color }}
                      >
                        {formatVerdict(s.verdict)}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-gray-600 font-medium">
                      {formatLanguage(s.language)}
                    </td>
                    <td className="py-2.5 px-3 text-gray-400 text-xs font-medium">
                      {formatTime(s.createdAt)}
                    </td>
                  </tr>
                );
              })}
              {submissions.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-400 text-sm">
                    No submissions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs">
          <div
            className="bg-white rounded-xl p-6 w-[480px] max-w-full mx-4 border border-gray-100"
            style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.12)" }}
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-gray-900">Submission Detail</h4>
              <button
                onClick={() => setSelected(null)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4 text-sm font-medium">
              <div>
                <span className="text-gray-500 font-normal">Student</span>
                <div className="font-semibold text-gray-900 mt-0.5">
                  {selected.studentName || selected.userId || "Unknown"}
                </div>
              </div>
              <div>
                <span className="text-gray-500 font-normal">Problem</span>
                <div className="font-semibold text-gray-900 mt-0.5">
                  {selected.problemTitle || "Untitled"}
                </div>
              </div>
              <div>
                <span className="text-gray-500 font-normal">Language</span>
                <div className="font-semibold text-gray-900 mt-0.5">
                  {formatLanguage(selected.language)}
                </div>
              </div>
              <div>
                <span className="text-gray-500 font-normal">Verdict</span>
                <div className="mt-0.5">
                  <span
                    className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold"
                    style={{
                      background: getVerdictStyle(selected.verdict).bg,
                      color: getVerdictStyle(selected.verdict).color,
                    }}
                  >
                    {formatVerdict(selected.verdict)}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-sm font-normal text-gray-500 mb-1">Code</div>
            <pre className="bg-gray-50 rounded-lg p-3 text-xs text-gray-800 overflow-auto max-h-48 font-mono border border-gray-100">
              {selected.code || "// No code saved for this submission"}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

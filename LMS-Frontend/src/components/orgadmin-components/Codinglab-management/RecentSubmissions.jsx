import { useState, useEffect } from "react";
import { X, RefreshCw } from "lucide-react";
import { getAdminSubmissions } from "../../../services/CodingLabService";

const formatVerdict = (v) => {
  if (!v) return "";
  const parts = v.split("_");
  return parts.map((p) => p.charAt(0) + p.slice(1).toLowerCase()).join(" ");
};

const getVerdictStyle = (v) => {
  if (v === "ACCEPTED") {
    return { className: "bg-emerald-50 text-emerald-600 border border-emerald-100/50" };
  } else if (v === "WRONG_ANSWER") {
    return { className: "bg-rose-50 text-rose-600 border border-rose-100/50" };
  } else if (v === "TIME_LIMIT_EXCEEDED" || v === "MEMORY_LIMIT_EXCEEDED") {
    return { className: "bg-amber-50 text-amber-600 border border-amber-100/50" };
  } else {
    return { className: "bg-slate-50 text-slate-500 border border-slate-200" };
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
      className="bg-white p-6 flex flex-col h-full"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
          Recent Submissions
        </h3>
        <button
          onClick={fetchSubmissions}
          disabled={loading}
          className="p-1 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/5 transition-all cursor-pointer"
          title="Refresh"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="overflow-auto flex-1">
        {loading && submissions.length === 0 ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-6 h-6 border-2 border-primary/20 border-b-primary rounded-full animate-spin"></div>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                {["Student Name", "Problem", "Verdict", "Language", "Time"].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left py-3 px-4 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {submissions.map((s) => {
                const vs = getVerdictStyle(s.verdict);
                return (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50/50 cursor-pointer transition-all duration-300"
                    onClick={() => setSelected(s)}
                  >
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {s.studentName || s.userId || "Unknown"}
                    </td>
                    <td className="py-3 px-4 text-slate-655 font-semibold text-xs">
                      {s.problemTitle || "Untitled"}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${vs.className}`}
                      >
                        {formatVerdict(s.verdict)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-bold uppercase tracking-wider text-xxs">
                      {formatLanguage(s.language)}
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-xs font-semibold">
                      {formatTime(s.createdAt)}
                    </td>
                  </tr>
                );
              })}
              {submissions.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 text-sm font-semibold">
                    No submissions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div
            className="bg-white rounded-[32px] p-6 w-[480px] max-w-full mx-4 border border-slate-200 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider text-xs">Submission Detail</h4>
              <button
                onClick={() => setSelected(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-5 text-xs font-semibold">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Student</span>
                <div className="font-bold text-slate-800 mt-1">
                  {selected.studentName || selected.userId || "Unknown"}
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Problem</span>
                <div className="font-bold text-slate-800 mt-1">
                  {selected.problemTitle || "Untitled"}
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Language</span>
                <div className="font-bold text-slate-800 mt-1">
                  {formatLanguage(selected.language)}
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Verdict</span>
                <div className="mt-1">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getVerdictStyle(selected.verdict).className}`}
                  >
                    {formatVerdict(selected.verdict)}
                  </span>
                </div>
              </div>
            </div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Code</div>
            <pre className="bg-slate-50 rounded-2xl p-4 text-xs text-slate-800 overflow-auto max-h-48 font-mono border border-slate-100 select-all">
              {selected.code || "// No code saved for this submission"}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

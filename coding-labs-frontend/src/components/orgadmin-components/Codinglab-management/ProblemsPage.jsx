import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Search, Plus, Pencil, Eye, EyeOff, Trash2, ChevronLeft, ChevronRight,
} from "lucide-react";
import { DIFFICULTY_STYLE, STATUS_STYLE } from "./types";
import { AdminSecondaryNav } from "./AdminSecondaryNav";
import { getAdminProblems, deleteProblem, updateProblemStatus } from "../../../services/coding-labs/problems";

const FILTERS = ["All", "Published", "Draft", "Archived"];
const PAGE_SIZE = 6;

const BACKEND_LANG_MAP = {
  PYTHON: 'Python',
  JAVA: 'Java',
  C: 'C',
  CPP: 'C++',
  JAVASCRIPT: 'JS',
  SQL: 'SQL'
};

export function ProblemsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      const res = await getAdminProblems({
        search: search || undefined,
        status: filter !== "All" ? filter.toUpperCase() : undefined,
        page: page - 1,
        size: PAGE_SIZE
      });
      const data = res.data?.data;
      setProblems(data?.content || []);
      setTotalElements(data?.totalElements || 0);
    } catch (err) {
      console.error("Failed to load admin problems:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems();
  }, [search, filter, page]);

  const totalPages = Math.max(1, Math.ceil(totalElements / PAGE_SIZE));

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const nextStatus = currentStatus === "PUBLISHED" ? "ARCHIVED" : "PUBLISHED";
      await updateProblemStatus(id, nextStatus);
      toast.success(`Problem ${nextStatus === "PUBLISHED" ? "published" : "archived"} successfully!`);
      fetchProblems();
    } catch (err) {
      console.error("Failed to toggle status:", err);
      toast.error(err.response?.data?.message || "Failed to update problem status.");
    }
  };

  const handleDeleteProblem = async (id) => {
    if (window.confirm("Are you sure you want to delete this problem?")) {
      try {
        await deleteProblem(id);
        fetchProblems();
      } catch (err) {
        console.error("Failed to delete problem:", err);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F9FAFB]">
      <AdminSecondaryNav />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-gray-900">Problems</h1>
          <button
            onClick={() => navigate("/orgadmin/coding-lab/problems/new")}
            className="flex items-center gap-2 px-4 py-2 text-white text-sm rounded-lg transition-opacity hover:opacity-90 cursor-pointer"
            style={{ background: "#8B5CF6", borderRadius: 8 }}
          >
            <Plus size={16} />
            New Problem
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 flex-1 max-w-xs">
            <Search size={16} className="text-gray-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search problems…"
              className="flex-1 text-sm outline-none bg-transparent text-gray-900 placeholder-gray-400"
            />
          </div>
          <div className="flex items-center gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => { setFilter(f); setPage(1); }}
                className="px-4 py-2 text-sm rounded-lg border transition-all cursor-pointer"
                style={{
                  borderRadius: 8,
                  background: filter === f ? "#8B5CF6" : "#fff",
                  color: filter === f ? "#fff" : "#6B7280",
                  borderColor: filter === f ? "#8B5CF6" : "#E5E7EB",
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8B5CF6]"></div>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #F3F4F6" }}>
                  {["#", "Title", "Difficulty", "Tags", "Languages", "Status", "Submissions", "Pass Rate", "Actions"].map((h) => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-medium text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {problems.map((p, idx) => {
                  const displayDifficulty = p.difficulty === "EASY" ? "Easy" : p.difficulty === "MEDIUM" ? "Medium" : "Hard";
                  const displayStatus = p.status === "PUBLISHED" ? "Published" : p.status === "DRAFT" ? "Draft" : "Archived";

                  const ds = DIFFICULTY_STYLE[displayDifficulty] || { color: "#6B7280", bg: "#F3F4F6" };
                  const ss = STATUS_STYLE[displayStatus] || { color: "#6B7280", bg: "#F3F4F6" };
                  
                  const languages = (p.allowedLanguages || []).map(l => BACKEND_LANG_MAP[l] || l);
                  const submissions = p.totalSubmissions || 0;
                  const passRate = p.totalSubmissions > 0 ? Math.round((p.totalAccepted / p.totalSubmissions) * 100) : 0;

                  return (
                    <tr key={p.id} className="border-b border-gray-50 transition-colors"
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#F9FAFB")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "")}>
                      <td className="py-3 px-4 text-gray-400 text-xs">{(page - 1) * PAGE_SIZE + idx + 1}</td>
                      <td className="py-3 px-4">
                        <button
                          className="font-semibold text-gray-900 hover:text-[#8B5CF6] transition-colors text-left cursor-pointer"
                          onClick={() => navigate(`/orgadmin/coding-lab/problems/${p.id}/edit`)}
                        >
                          {p.title}
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: ds.bg, color: ds.color }}>
                          {displayDifficulty}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1 flex-wrap">
                          {(p.tags || []).slice(0, 2).map((t) => (
                            <span key={t} className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-600">{t}</span>
                          ))}
                          {p.tags?.length > 2 && (
                            <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100 text-gray-500">+{p.tags.length - 2}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1 flex-wrap">
                          {languages.slice(0, 3).map((l) => (
                            <span key={l} className="px-1.5 py-0.5 rounded text-xs font-medium" style={{ background: "#F3EEFF", color: "#8B5CF6" }}>{l}</span>
                          ))}
                          {languages.length > 3 && (
                            <span className="px-1.5 py-0.5 rounded text-xs bg-gray-100 text-gray-500">+{languages.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{ background: ss.bg, color: ss.color }}>
                          {displayStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600 font-medium">{submissions.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        {submissions > 0 ? (
                          <span className="font-semibold" style={{ color: passRate >= 70 ? "#16A34A" : passRate >= 50 ? "#D97706" : "#DC2626" }}>
                            {passRate}%
                          </span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <button onClick={() => navigate(`/orgadmin/coding-lab/problems/${p.id}/edit`)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-[#8B5CF6] hover:bg-[#F3EEFF] transition-colors cursor-pointer" title="Edit">
                            <Pencil size={14} />
                          </button>
                          <button onClick={() => handleToggleStatus(p.id, p.status)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-[#8B5CF6] hover:bg-[#F3EEFF] transition-colors cursor-pointer"
                            title={p.status === "PUBLISHED" ? "Archive" : "Publish"}>
                            {p.status === "PUBLISHED" ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                          <button onClick={() => handleDeleteProblem(p.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer" title="Delete">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {problems.length === 0 && (
                  <tr><td colSpan={9} className="py-12 text-center text-gray-400 text-sm">No problems found</td></tr>
                )}
              </tbody>
            </table>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-xs text-gray-500">
              Showing {Math.min((page - 1) * PAGE_SIZE + 1, totalElements)}–{Math.min(page * PAGE_SIZE, totalElements)} of {totalElements} problems
            </span>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 disabled:opacity-40 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors disabled:cursor-not-allowed cursor-pointer">
                <ChevronLeft size={13} /> Prev
              </button>
              <span className="text-xs text-gray-600 px-1 font-medium">Page {page} of {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 disabled:opacity-40 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors disabled:cursor-not-allowed cursor-pointer">
                Next <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
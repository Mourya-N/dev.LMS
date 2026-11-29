import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Search, Plus, Pencil, Eye, EyeOff, Trash2, ChevronLeft, ChevronRight, Activity
} from "lucide-react";
import { DIFFICULTY_STYLE, STATUS_STYLE } from "./types";
import { AdminSecondaryNav } from "./AdminSecondaryNav";
import { getAdminProblems, deleteProblem, updateProblemStatus } from "../../../services/CodingLabService";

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

const diffStyleMap = {
  Easy: 'bg-emerald-50 text-emerald-600 border border-emerald-100/50',
  Medium: 'bg-amber-50 text-amber-600 border border-amber-100/50',
  Hard: 'bg-rose-50 text-rose-600 border border-rose-100/50',
};

const statusStyleMap = {
  Published: 'bg-emerald-50 text-emerald-600 border border-emerald-100/50',
  Draft: 'bg-slate-50 text-slate-500 border border-slate-200',
  Archived: 'bg-rose-50 text-rose-600 border border-rose-100/50',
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
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <AdminSecondaryNav />
        
        {/* Page Header */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
          
          <div className="relative z-10">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight leading-none">Problems</h1>
            <p className="text-slate-500 text-xs font-semibold mt-1.5 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-primary" />
              Manage coding lab problem repository
            </p>
          </div>

          <button
            onClick={() => navigate("/orgadmin/coding-lab/problems/new")}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer relative z-10"
          >
            <Plus size={15} />
            New Problem
          </button>
        </div>

        {/* Filter bar card */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 flex-1 max-w-sm">
            <Search size={16} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search problems by name or tag…"
              className="flex-1 text-sm outline-none bg-transparent text-slate-800 placeholder-slate-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => { setFilter(f); setPage(1); }}
                className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
                  filter === f
                    ? "bg-primary border-primary text-white shadow-sm"
                    : "bg-white border-slate-200 text-slate-500 hover:bg-primary/5 hover:text-primary hover:border-primary/20"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Table Container Bento card */}
        <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm overflow-hidden p-0">
          {loading ? (
            <div className="flex flex-col justify-center items-center py-20 gap-3">
              <div className="w-8 h-8 border-2 border-primary/20 border-b-primary rounded-full animate-spin"></div>
              <p className="text-xs font-semibold text-slate-400">Loading problem list…</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-12">#</th>
                    <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]">Title</th>
                    <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-28">Difficulty</th>
                    <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-40">Tags</th>
                    <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-48">Languages</th>
                    <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-28">Status</th>
                    <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-28">Submissions</th>
                    <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-24">Pass Rate</th>
                    <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-28">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {problems.map((p, idx) => {
                    const displayDifficulty = p.difficulty === "EASY" ? "Easy" : p.difficulty === "MEDIUM" ? "Medium" : "Hard";
                    const displayStatus = p.status === "PUBLISHED" ? "Published" : p.status === "DRAFT" ? "Draft" : "Archived";

                    const diffStyle = diffStyleMap[displayDifficulty] || 'bg-slate-100 text-slate-500 border border-slate-200';
                    const statusStyle = statusStyleMap[displayStatus] || 'bg-slate-100 text-slate-500 border border-slate-200';
                    
                    const languages = (p.allowedLanguages || []).map(l => BACKEND_LANG_MAP[l] || l);
                    const submissions = p.totalSubmissions || 0;
                    const passRate = p.totalSubmissions > 0 ? Math.round((p.totalAccepted / p.totalSubmissions) * 100) : 0;

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/50 transition-all duration-300">
                        <td className="py-4 px-6 text-slate-400 text-xs font-mono font-semibold">{(page - 1) * PAGE_SIZE + idx + 1}</td>
                        <td className="py-4 px-6">
                          <button
                            className="font-semibold text-slate-800 hover:text-primary transition-colors text-left cursor-pointer"
                            onClick={() => navigate(`/orgadmin/coding-lab/problems/${p.id}/edit`)}
                          >
                            {p.title}
                          </button>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${diffStyle}`}>
                            {displayDifficulty}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex gap-1 flex-wrap">
                            {(p.tags || []).slice(0, 2).map((t) => (
                              <span key={t} className="px-2 py-0.5 rounded bg-slate-150 text-slate-655 text-xxs font-semibold uppercase tracking-wider">{t}</span>
                            ))}
                            {p.tags?.length > 2 && (
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-500 text-xxs font-semibold">+{p.tags.length - 2}</span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex gap-1 flex-wrap">
                            {languages.slice(0, 3).map((l) => (
                              <span key={l} className="px-1.5 py-0.5 rounded bg-primary/5 text-primary border border-primary/10 text-xxs font-bold uppercase tracking-wider">{l}</span>
                            ))}
                            {languages.length > 3 && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-xxs font-bold">+{languages.length - 3}</span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusStyle}`}>
                            {displayStatus}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-600 font-semibold font-mono text-xs">{submissions.toLocaleString()}</td>
                        <td className="py-4 px-6">
                          {submissions > 0 ? (
                            <span className="font-bold text-xs font-mono" style={{ color: passRate >= 70 ? "#10B981" : passRate >= 50 ? "#F59E0B" : "#EF4444" }}>
                              {passRate}%
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1">
                            <button onClick={() => navigate(`/orgadmin/coding-lab/problems/${p.id}/edit`)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/5 transition-all cursor-pointer" title="Edit">
                              <Pencil size={14} />
                            </button>
                            <button onClick={() => handleToggleStatus(p.id, p.status)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/5 transition-all cursor-pointer"
                              title={p.status === "PUBLISHED" ? "Archive" : "Publish"}>
                              {p.status === "PUBLISHED" ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                            <button onClick={() => handleDeleteProblem(p.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer" title="Delete">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {problems.length === 0 && (
                    <tr>
                      <td colSpan={9} className="py-16 text-center text-slate-400 text-sm font-semibold">
                        No problems found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Showing {Math.min((page - 1) * PAGE_SIZE + 1, totalElements)}–{Math.min(page * PAGE_SIZE, totalElements)} of {totalElements} problems
            </span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setPage((p) => Math.max(1, p - 1))} 
                disabled={page === 1}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl border border-slate-200 text-slate-600 disabled:opacity-40 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft size={13} /> Prev
              </button>
              <span className="text-xs text-slate-600 px-1 font-semibold">Page {page} of {totalPages}</span>
              <button 
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))} 
                disabled={page === totalPages}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl border border-slate-200 text-slate-600 disabled:opacity-40 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all disabled:cursor-not-allowed cursor-pointer"
              >
                Next <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
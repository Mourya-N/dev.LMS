import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown, Activity } from "lucide-react";
import { AdminSecondaryNav } from "./AdminSecondaryNav";
import { getStudentPerformanceList } from "../../../services/CodingLabService";

const PAGE_SIZE = 10;

export function StudentPerformancePage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);
  const [sortBy, setSortBy] = useState("totalSubmissions");
  const [sortDir, setSortDir] = useState("desc");

  // Search debounce handler
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setSearch(searchTerm);
      setPage(1);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const fetchStudentPerformance = async () => {
    try {
      setLoading(true);
      const res = await getStudentPerformanceList({
        search: search || undefined,
        page: page - 1,
        size: PAGE_SIZE,
        sortBy,
        sortDir,
      });
      const data = res.data;
      setStudents(data?.content || []);
      setTotalElements(data?.totalElements || 0);
    } catch (err) {
      console.error("Failed to load student performance data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentPerformance();
  }, [search, page, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(totalElements / PAGE_SIZE));

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir("desc");
    }
    setPage(1);
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return <ArrowUpDown size={13} className="text-slate-400 ml-1 inline" />;
    return sortDir === "asc" ? (
      <ArrowUp size={13} className="text-primary ml-1 inline" />
    ) : (
      <ArrowDown size={13} className="text-primary ml-1 inline" />
    );
  };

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

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <AdminSecondaryNav />
        
        {/* Page Header */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
          
          <div className="relative z-10">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight leading-none">Student Performance</h1>
            <p className="text-slate-500 text-xs font-semibold mt-1.5 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-primary" />
              Monitor coding activity, problem solving progress, and submission stats
            </p>
          </div>
        </div>

        {/* Filter / Search Bar card */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 w-full sm:max-w-sm">
            <Search size={16} className="text-slate-400" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by student name or email…"
              className="flex-1 text-sm outline-none bg-transparent text-slate-800 placeholder-slate-400"
            />
          </div>
        </div>

        {/* Data Table Bento card */}
        <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm overflow-hidden p-0">
          {loading ? (
            <div className="flex flex-col justify-center items-center py-20 gap-3">
              <div className="w-8 h-8 border-2 border-primary/20 border-b-primary rounded-full animate-spin"></div>
              <p className="text-xs font-semibold text-slate-400">Loading performance data…</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-12">#</th>
                    <th
                      onClick={() => handleSort("studentName")}
                      className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-100/50 transition-colors select-none"
                    >
                      Student Name {getSortIcon("studentName")}
                    </th>
                    <th
                      onClick={() => handleSort("problemsSolved")}
                      className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-100/50 transition-colors select-none"
                    >
                      Problems Solved {getSortIcon("problemsSolved")}
                    </th>
                    <th
                      onClick={() => handleSort("totalSubmissions")}
                      className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-100/50 transition-colors select-none"
                    >
                      Total Submissions {getSortIcon("totalSubmissions")}
                    </th>
                    <th
                      onClick={() => handleSort("lastSubmission")}
                      className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] cursor-pointer hover:bg-slate-100/50 transition-colors select-none"
                    >
                      Last Active {getSortIcon("lastSubmission")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((student, idx) => (
                    <tr
                      key={student.studentId}
                      onClick={() => navigate(`/orgadmin/coding-lab/performance/${student.studentId}`)}
                      className="hover:bg-slate-50/50 transition-all duration-300 cursor-pointer"
                    >
                      <td className="py-4 px-6 text-slate-400 text-xs font-mono font-semibold">{(page - 1) * PAGE_SIZE + idx + 1}</td>
                      <td className="py-4 px-6">
                        <div className="font-semibold text-slate-800 hover:text-primary transition-colors">
                          {student.studentName}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-500 font-semibold font-mono text-xs">{student.problemsSolved}</td>
                      <td className="py-4 px-6 text-slate-500 font-semibold font-mono text-xs">{student.totalSubmissions}</td>
                      <td className="py-4 px-6 text-slate-400 text-xs font-semibold">{formatTimestamp(student.lastSubmission)}</td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-16 text-center text-slate-400 text-sm font-semibold">
                        No students found matching search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Showing {totalElements === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–
              {Math.min(page * PAGE_SIZE, totalElements)} of {totalElements} students
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl border border-slate-200 text-slate-600 disabled:opacity-40 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft size={13} /> Prev
              </button>
              <span className="text-xs text-slate-600 px-1 font-semibold">
                Page {page} of {totalPages}
              </span>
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

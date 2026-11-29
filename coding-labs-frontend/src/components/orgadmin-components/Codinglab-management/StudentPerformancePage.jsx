import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { AdminSecondaryNav } from "./AdminSecondaryNav";
import { getStudentPerformanceList } from "../../../services/coding-labs/students";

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
    if (sortBy !== field) return <ArrowUpDown size={13} className="text-gray-400 ml-1 inline" />;
    return sortDir === "asc" ? (
      <ArrowUp size={13} className="text-[#8B5CF6] ml-1 inline" />
    ) : (
      <ArrowDown size={13} className="text-[#8B5CF6] ml-1 inline" />
    );
  };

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

  return (
    <div className="flex flex-col h-full bg-[#F9FAFB]">
      <AdminSecondaryNav />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Student Performance</h1>
            <p className="text-sm text-gray-500 mt-1">
              Monitor coding activity, problem solving progress, and submission stats.
            </p>
          </div>
        </div>

        {/* Filter / Search Bar */}
        <div className="flex items-center gap-3 mb-5">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 flex-1 max-w-sm">
            <Search size={16} className="text-gray-400" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by student name or email…"
              className="flex-1 text-sm outline-none bg-transparent text-gray-900 placeholder-gray-400"
            />
          </div>
        </div>

        {/* Data Table Card */}
        <div className="bg-white rounded-xl overflow-hidden" style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8B5CF6]"></div>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #F3F4F6" }}>
                  <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500">#</th>
                  <th
                    onClick={() => handleSort("studentName")}
                    className="text-left py-3 px-6 text-xs font-semibold text-gray-500 cursor-pointer hover:bg-gray-50 transition-colors select-none"
                  >
                    Student Name {getSortIcon("studentName")}
                  </th>
                  <th
                    onClick={() => handleSort("problemsSolved")}
                    className="text-left py-3 px-6 text-xs font-semibold text-gray-500 cursor-pointer hover:bg-gray-50 transition-colors select-none"
                  >
                    Problems Solved {getSortIcon("problemsSolved")}
                  </th>
                  <th
                    onClick={() => handleSort("totalSubmissions")}
                    className="text-left py-3 px-6 text-xs font-semibold text-gray-500 cursor-pointer hover:bg-gray-50 transition-colors select-none"
                  >
                    Total Submissions {getSortIcon("totalSubmissions")}
                  </th>
                  <th
                    onClick={() => handleSort("lastSubmission")}
                    className="text-left py-3 px-6 text-xs font-semibold text-gray-500 cursor-pointer hover:bg-gray-50 transition-colors select-none"
                  >
                    Last Active {getSortIcon("lastSubmission")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, idx) => (
                  <tr
                    key={student.studentId}
                    onClick={() => navigate(`/orgadmin/coding-lab/performance/${student.studentId}`)}
                    className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <td className="py-4 px-6 text-gray-400 text-xs">{(page - 1) * PAGE_SIZE + idx + 1}</td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-gray-900 hover:text-[#8B5CF6] transition-colors">
                        {student.studentName}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-600 font-medium">{student.problemsSolved}</td>
                    <td className="py-4 px-6 text-gray-600 font-medium">{student.totalSubmissions}</td>
                    <td className="py-4 px-6 text-gray-500 text-xs">{formatTimestamp(student.lastSubmission)}</td>
                  </tr>
                ))}
                {students.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-16 text-center text-gray-400 text-sm">
                      No students found matching search criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
            <span className="text-xs text-gray-500">
              Showing {totalElements === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–
              {Math.min(page * PAGE_SIZE, totalElements)} of {totalElements} students
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 disabled:opacity-40 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft size={13} /> Prev
              </button>
              <span className="text-xs text-gray-600 px-1 font-medium">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 disabled:opacity-40 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors disabled:cursor-not-allowed cursor-pointer"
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

import React, { useEffect, useState, useMemo } from "react";
import { getAssignmentReportList, getAssignmentReportResults, getAllCourses } from "../../../services/OrgAdminService";
import { useAuth } from "../../../context/AuthContext";
import { toast } from "react-toastify";
import {
  Award,
  BookOpen,
  TrendingUp,
  Users,
  Search,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  ChevronRight,
  Sparkles,
  Download,
  FileBarChart2
} from "lucide-react";
import PageHeader from "../../common-components/PageHeader";
import SearchableSelect from "../../common-components/SearchableSelect";

const ASSIGNMENT_TYPE_LABELS = {
  QUIZ: "Quiz",
  TASK: "Task",
  CODING: "Coding",
};

function AssignmentReports() {
  const { auth } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [results, setResults] = useState([]);
  const [loadingAssignments, setLoadingAssignments] = useState(true);
  const [loadingResults, setLoadingResults] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [assignmentSearchQuery, setAssignmentSearchQuery] = useState("");
  const [assignmentFilterType, setAssignmentFilterType] = useState("ALL");
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("ALL");

  // Fetch all assignments and courses for this organization
  const fetchData = async () => {
    try {
      setLoadingAssignments(true);
      const coursesRes = await getAllCourses(auth.organizationId);
      setCourses(coursesRes.data || []);
      
      const assignmentsRes = await getAssignmentReportList(auth.organizationId, selectedCourseId);
      setAssignments(assignmentsRes.data || []);
    } catch (error) {
      console.error("Error fetching assignments/courses for reports", error);
      toast.error("Failed to load list");
    } finally {
      setLoadingAssignments(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCourseId]);

  // Fetch results for selected assignment
  const handleSelectAssignment = async (assignment) => {
    setSelectedAssignment(assignment);
    setSearchQuery("");
    try {
      setLoadingResults(true);
      const response = await getAssignmentReportResults(assignment.id, assignment.type);
      setResults(response.data || []);
    } catch (error) {
      console.error("Error fetching assignment results", error);
      toast.error("Failed to load student performance results");
      setResults([]);
    } finally {
      setLoadingResults(false);
    }
  };

  const handleBack = () => {
    setSelectedAssignment(null);
    setResults([]);
  };

  // Compute stats for selected assignment results
  const stats = useMemo(() => {
    if (!results.length) {
      return { total: 0, average: 0, highest: 0, passRate: 0 };
    }

    const total = results.length;
    let sumPct = 0;
    let highestScore = 0;
    let passed = 0;

    results.forEach((r) => {
      const score = Number(r.score ?? 0);
      const pct   = Number(r.percentage ?? 0);
      sumPct += pct;
      if (score > highestScore) highestScore = score;
      const isPass = r.status?.toUpperCase() === "PASSED" || pct >= 50;
      if (isPass) passed++;
    });

    return {
      total,
      average: Math.round(sumPct / total),
      highest: highestScore,
      passRate: Math.round((passed / total) * 100),
    };
  }, [results, selectedAssignment]);

  // Filtered results by search
  const filteredResults = useMemo(() => {
    if (!searchQuery.trim()) return results;
    const q = searchQuery.toLowerCase();
    return results.filter((r) => {
      const name = (r.studentName ?? "").toLowerCase();
      const email = (r.studentEmail ?? "").toLowerCase();
      return name.includes(q) || email.includes(q);
    });
  }, [results, searchQuery]);

  const filteredAssignments = useMemo(() => {
    return assignments.filter((assignment) => {
      const matchesType = assignmentFilterType === "ALL" || assignment.type === assignmentFilterType;
      const matchesSearch =
        !assignmentSearchQuery.trim() ||
        assignment.title?.toLowerCase().includes(assignmentSearchQuery.toLowerCase());
      return matchesType && matchesSearch;
    });
  }, [assignments, assignmentFilterType, assignmentSearchQuery]);

  // CSV Export
  const handleExportCSV = () => {
    if (!results.length || !selectedAssignment) return;
    
    const headers = ["Student Name", "Email", "Score", "Max Marks", "Percentage", "Status", "Finished At"];
    const rows = results.map(r => {
      const pct = Math.round(Number(r.percentage ?? 0));
      const dateObj = r.finishedAt ? new Date(r.finishedAt) : null;
      const dateString = dateObj
        ? dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })
        : "N/A";
      return [
        r.studentName ?? "-",
        r.studentEmail ?? "-",
        r.score ?? 0,
        r.maxMarks ?? 100,
        `${pct}%`,
        r.status ?? "Submitted",
        dateString
      ];
    });

    const csvString = [headers.join(","), ...rows.map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    const filename = `${selectedAssignment.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_report.csv`;
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="py-5 px-4 md:px-8 lg:px-10 w-full min-h-screen flex flex-col font-inter bg-transparent text-slate-800">
      
      {/* State 1: Dashboard with Assignments List */}
      {!selectedAssignment ? (
        <>
          {/* Bento Header Grid */}
          <div className="grid grid-cols-12 gap-6 mb-8 mt-4">
            {/* Welcome & Overview Banner (col-span-8) */}
            <div className="col-span-12 lg:col-span-8 rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none" />
              <div className="relative z-10 max-w-lg">
                <div className="flex items-center gap-2 mb-3">
                  <span className="p-2 bg-primary/5 text-primary rounded-xl border border-primary/10">
                    <FileBarChart2 size={16} />
                  </span>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Reports Console</span>
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">
                  Assignment Performance Reports
                </h1>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Filter by course or type and click on any assignment to view details, analytics, student grades, and download reports.
                </p>
              </div>
              <div className="relative z-10 shrink-0 w-24 h-24 bg-gradient-to-br from-primary/10 to-violet-500/10 rounded-3xl flex items-center justify-center border border-primary/20">
                <TrendingUp size={36} className="text-primary animate-pulse" />
              </div>
            </div>

            {/* Quick Status / Categories (col-span-4) */}
            <div className="col-span-12 lg:col-span-4 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
              <div className="absolute bottom-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mb-8 -mr-8 pointer-events-none" />
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Items</span>
                <span className="text-[10px] font-bold bg-emerald-500 text-white px-2 py-0.5 rounded-full">
                  Live Reports
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Total Assignments</span>
                  <span className="font-bold text-slate-800">{assignments.length}</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full" style={{ width: "70%" }} />
                </div>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold mt-4">
                Click on any assignment below to enter the detail metrics.
              </p>
            </div>
          </div>

          {/* Search and Filter Inputs */}
          <div className="mb-6 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100/50">
            <div className="w-full sm:w-72 relative">
              <input
                className="brand-input pl-9"
                type="text"
                placeholder="Search assignment title…"
                value={assignmentSearchQuery}
                onChange={(e) => setAssignmentSearchQuery(e.target.value)}
              />
              <Search size={14} className="text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
              <SearchableSelect
                className="sm:w-48"
                value={selectedCourseId}
                onChange={setSelectedCourseId}
                placeholder="All Courses"
                options={[
                  { value: "ALL", label: "All Courses" },
                  ...courses.map((course) => ({ value: course.id, label: course.title })),
                ]}
              />

              <SearchableSelect
                className="sm:w-44"
                value={assignmentFilterType}
                onChange={setAssignmentFilterType}
                placeholder="All Types"
                options={[
                  { value: "ALL", label: "All Types" },
                  { value: "QUIZ", label: "Quiz" },
                  { value: "TASK", label: "Task" },
                  { value: "CODING", label: "Coding" },
                ]}
              />
            </div>
          </div>

          {/* Loading States */}
          {loadingAssignments ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 rounded-[32px] border border-slate-100 animate-pulse bg-white/40 shadow-sm"
                />
              ))}
            </div>
          ) : assignments.length === 0 ? (
            <div className="rounded-[32px] border border-slate-200 bg-white text-center py-20 flex flex-col items-center justify-center p-6 shadow-sm">
              <BookOpen size={48} className="text-slate-300 mb-3" />
              <h3 className="font-bold text-slate-800 text-lg">No Assignments Found</h3>
              <p className="text-slate-400 text-sm mt-1 max-w-sm leading-relaxed">
                No assignments, tasks or quizzes have been uploaded for the selected filter.
              </p>
            </div>
          ) : filteredAssignments.length === 0 ? (
            <div className="rounded-[32px] border border-slate-200 bg-white text-center py-16 flex flex-col items-center justify-center p-6 shadow-sm">
              <BookOpen size={40} className="text-slate-300 mb-2" />
              <h3 className="font-bold text-slate-800 text-base">No Matching Assignments</h3>
              <p className="text-slate-400 text-xs mt-1">
                Try adjusting your search queries or category filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAssignments.map((assignment) => (
                <div
                  key={assignment.id}
                  onClick={() => handleSelectAssignment(assignment)}
                  className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-350 cursor-pointer flex flex-col justify-between h-48 group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-primary/5 text-primary border border-primary/10">
                        {ASSIGNMENT_TYPE_LABELS[assignment.type] || assignment.type || "Assignment"}
                      </span>
                      {assignment.dueDate && (
                        <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                          <Clock size={12} /> Due: {assignment.dueDate}
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-slate-800 text-sm group-hover:text-primary transition-colors truncate">
                      {assignment.title}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-semibold mt-1.5 line-clamp-2 leading-relaxed">
                      Course: {assignment.courseName}
                    </p>
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-100 pt-4 mt-4 relative z-10">
                    <span className="text-[10px] text-slate-400 font-bold">
                      Max Marks: {assignment.totalMarks || 100}
                    </span>
                    <span className="text-[10px] font-bold text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                      <span>View Report</span>
                      <ChevronRight size={12} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* State 2: Detailed Assignment Report */
        <>
          {/* Back Navigation & Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 mt-4">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="p-2 hover:bg-slate-100 border border-slate-200 rounded-xl transition shadow-sm bg-white cursor-pointer"
                aria-label="Back to assignments list"
              >
                <ArrowLeft size={16} className="text-slate-600" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/5 text-primary border border-primary/10">
                    {ASSIGNMENT_TYPE_LABELS[selectedAssignment.type] || selectedAssignment.type}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">Assignment Report</span>
                </div>
                <h1 className="text-lg md:text-xl font-bold text-slate-800 tracking-tight mt-0.5">
                  {selectedAssignment.title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleExportCSV}
                disabled={results.length === 0}
                className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-primary hover:bg-[#854BE3] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition shadow-sm border-0 cursor-pointer"
              >
                <Download size={14} />
                <span>Export CSV</span>
              </button>
              
              <div className="text-xs text-slate-500 font-semibold flex items-center gap-4 bg-white border border-slate-200 p-2.5 rounded-xl shadow-sm">
                <span className="flex items-center gap-1"><Award size={14} className="text-primary" /> Max Marks: {selectedAssignment.totalMarks || 100}</span>
              </div>
            </div>
          </div>

          {/* loading indicator for results */}
          {loadingResults ? (
            <div className="flex flex-col items-center justify-center min-h-[40vh] gap-3">
              <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-500 font-semibold">Generating report card data...</p>
            </div>
          ) : (
            <>
              {/* Analytics Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                
                {/* Stat 1: Total Submissions */}
                <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-all duration-300">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-primary border border-purple-100 shrink-0">
                    <Users size={20} />
                  </div>
                  <div>
                    <span className="text-2xl font-bold text-slate-800 block leading-tight">{stats.total}</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5">Total Submissions</span>
                  </div>
                </div>

                {/* Stat 2: Average Grade */}
                <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-all duration-300">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100 shrink-0">
                    <TrendingUp size={20} />
                  </div>
                  <div>
                    <span className="text-2xl font-bold text-slate-800 block leading-tight">{stats.average}%</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5">Average Grade</span>
                  </div>
                </div>

                {/* Stat 3: Highest Score */}
                <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-all duration-300">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100 shrink-0">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <span className="text-2xl font-bold text-slate-800 block leading-tight">{stats.highest}</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5">Highest Mark</span>
                  </div>
                </div>

                {/* Stat 4: Pass Rate */}
                <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-all duration-300">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-100 shrink-0">
                    <CheckCircle size={20} />
                  </div>
                  <div>
                    <span className="text-2xl font-bold text-slate-800 block leading-tight">{stats.passRate}%</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5">Pass Rate</span>
                  </div>
                </div>

              </div>

              {/* Students Submission Table */}
              <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm overflow-hidden flex-1 flex flex-col p-6 sm:p-8">
                
                {/* Table Header Controls */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
                  <h3 className="font-bold text-slate-800 text-sm self-start sm:self-auto">Student Performance Records</h3>
                  <div className="w-full sm:w-72 relative">
                    <input
                      type="text"
                      placeholder="Search student by name..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="brand-input pl-9 text-xs"
                    />
                    <Search size={14} className="text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Table container */}
                <div className="overflow-x-auto flex-1 border border-slate-100 rounded-2xl">
                  {filteredResults.length === 0 ? (
                    <div className="text-center py-16 text-slate-400 text-xs font-semibold">
                      {searchQuery ? "No matching records found." : "No submissions recorded for this assignment yet."}
                    </div>
                  ) : (
                    <table className="brand-table">
                      <thead>
                        <tr className="brand-table-header bg-slate-50 border-b border-slate-150">
                          <th className="px-6 py-3.5 text-left font-bold text-xs uppercase tracking-wider text-slate-500">Student Name</th>
                          <th className="px-6 py-3.5 text-left font-bold text-xs uppercase tracking-wider text-slate-500">Email</th>
                          <th className="px-6 py-3.5 text-left font-bold text-xs uppercase tracking-wider text-slate-500">Score</th>
                          <th className="px-6 py-3.5 text-left font-bold text-xs uppercase tracking-wider text-slate-500">Grade Bar</th>
                          <th className="px-6 py-3.5 text-left font-bold text-xs uppercase tracking-wider text-slate-500">Status</th>
                          <th className="px-6 py-3.5 text-right font-bold text-xs uppercase tracking-wider text-slate-500">Finished At</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {filteredResults.map((r, idx) => {
                          const score    = Number(r.score ?? 0);
                          const pct      = Number(r.percentage ?? 0);
                          const totalMarks = Number(selectedAssignment?.totalMarks ?? 100);
                          const displayPct = Math.round(pct);

                          const isPass = r.status?.toUpperCase() === "PASSED" || pct >= 50;

                          // Format submitted date
                          const dateObj = r.finishedAt ? new Date(r.finishedAt) : null;
                          const dateString = dateObj
                            ? dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                            : "N/A";

                          return (
                            <tr key={idx} className="brand-table-row hover:bg-slate-50/40">
                              <td className="px-6 py-4 font-semibold text-slate-800 text-xs">
                                {r.studentName ?? "-"}
                              </td>
                              <td className="px-6 py-4 text-slate-500 text-xs font-semibold">
                                {r.studentEmail ?? "-"}
                              </td>
                              <td className="px-6 py-4 text-slate-700 font-bold text-xs">
                                {score} <span className="text-slate-400 text-[10px] font-normal">/ {totalMarks}</span>
                              </td>
                              <td className="px-6 py-4 min-w-[120px]">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden max-w-[100px]">
                                    <div
                                      className={`h-full rounded-full transition-all duration-500 ${
                                        isPass ? "bg-primary" : "bg-[#FF5B5B]"
                                      }`}
                                      style={{ width: `${Math.min(displayPct, 100)}%` }}
                                    />
                                  </div>
                                  <span className="text-[10px] font-bold text-slate-500">{displayPct}%</span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2.5 py-0.5 rounded-full ${
                                  isPass
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                    : "bg-red-50 text-red-700 border border-red-100"
                                }`}>
                                  {isPass ? (
                                    <><CheckCircle size={10} /><span>Passed</span></>
                                  ) : (
                                    <><XCircle size={10} /><span>Failed</span></>
                                  )}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right text-xs text-slate-450 font-semibold">
                                <span className="flex items-center gap-1 justify-end">
                                  <Calendar size={12} className="text-slate-400" />
                                  <span>{dateString}</span>
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  )}
                </div>

              </div>
            </>
          )}
        </>
      )}

    </div>
  );
}

export default AssignmentReports;

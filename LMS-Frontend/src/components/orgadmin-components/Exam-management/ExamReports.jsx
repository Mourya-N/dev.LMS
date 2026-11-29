import React, { useEffect, useState, useMemo } from "react";
import { getExamsByOrgId, getExamResults, getAllCourses, getProctoringReport } from "../../../services/OrgAdminService";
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
  BarChart2,
  ShieldAlert,
  Camera,
  X as XIcon,
  AlertOctagon
} from "lucide-react";
import PageHeader from "../../common-components/PageHeader";
import SearchableSelect from "../../common-components/SearchableSelect";

const EXAM_TYPE_LABELS = {
  DAILY_TEST: "Daily Test",
  WEEKLY_TEST: "Weekly Test",
  MONTHLY_TEST: "Monthly Test",
  FINAL_EXAM: "Final Exam",
};

function ExamReports() {
  const { auth } = useAuth();
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [results, setResults] = useState([]);
  const [loadingExams, setLoadingExams] = useState(true);
  const [loadingResults, setLoadingResults] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [examSearchQuery, setExamSearchQuery] = useState("");
  const [examFilterType, setExamFilterType] = useState("ALL");
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("ALL");
  const [proctoringModal, setProctoringModal] = useState(null); // { attemptId, report }
  const [loadingProctoring, setLoadingProctoring] = useState(false);

  // Fetch all exams and courses for this organization
  const fetchData = async () => {
    try {
      setLoadingExams(true);
      const [examsRes, coursesRes] = await Promise.all([
        getExamsByOrgId(auth.organizationId),
        getAllCourses(auth.organizationId),
      ]);
      setExams(examsRes.data || []);
      setCourses(coursesRes.data || []);
    } catch (error) {
      console.error("Error fetching exams/courses for reports", error);
      toast.error("Failed to load list");
    } finally {
      setLoadingExams(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Fetch results for selected exam
  const handleSelectExam = async (exam) => {
    setSelectedExam(exam);
    setSearchQuery("");
    try {
      setLoadingResults(true);
      const response = await getExamResults(exam.id);
      // Support nested shapes or flat arrays
      const list = response?.data?.results || response?.data || [];
      setResults(Array.isArray(list) ? list : []);
    } catch (error) {
      console.error("Error fetching exam results", error);
      toast.error("Failed to load exam performance results");
      setResults([]);
    } finally {
      setLoadingResults(false);
    }
  };

  const handleBack = () => {
    setSelectedExam(null);
    setResults([]);
    setProctoringModal(null);
  };

  const handleViewProctoringReport = async (attemptId) => {
    if (!attemptId) return toast.warn("No attempt ID available for this result.");
    setLoadingProctoring(true);
    try {
      const res = await getProctoringReport(attemptId);
      setProctoringModal({ attemptId, report: res.data });
    } catch (err) {
      console.error("Error fetching proctoring report", err);
      toast.error("Failed to load proctoring report");
    } finally {
      setLoadingProctoring(false);
    }
  };

  // Compute stats for selected exam results
  const stats = useMemo(() => {
    if (!results.length) {
      return { total: 0, average: 0, highest: 0, passRate: 0 };
    }

    const total = results.length;
    let sumPct = 0;
    let highestScore = 0;
    let passed = 0;

    const passingPct = Number(selectedExam?.passingPercentage ?? 40);
    results.forEach((r) => {
      const score = Number(r.score ?? 0);
      const pct   = Number(r.percentage ?? 0);
      sumPct += pct;
      if (score > highestScore) highestScore = score;
      const isPass = r.status?.toUpperCase() === "PASSED" || pct >= passingPct;
      if (isPass) passed++;
    });

    return {
      total,
      average: Math.round(sumPct / total),
      highest: highestScore,
      passRate: Math.round((passed / total) * 100),
    };
  }, [results, selectedExam]);

  // Filtered results by search
  const filteredResults = useMemo(() => {
    if (!searchQuery.trim()) return results;
    const q = searchQuery.toLowerCase();
    return results.filter((r) => {
      const name = (r.studentName ?? r.name ?? "").toLowerCase();
      const email = (r.studentEmail ?? r.email ?? "").toLowerCase();
      return name.includes(q) || email.includes(q);
    });
  }, [results, searchQuery]);

  const filteredExams = useMemo(() => {
    return exams.filter((exam) => {
      const matchesCourse = selectedCourseId === "ALL" || String(exam.courseId) === String(selectedCourseId);
      const matchesType = examFilterType === "ALL" || exam.type === examFilterType;
      const matchesSearch =
        !examSearchQuery.trim() ||
        exam.title?.toLowerCase().includes(examSearchQuery.toLowerCase()) ||
        exam.description?.toLowerCase().includes(examSearchQuery.toLowerCase());
      return matchesCourse && matchesType && matchesSearch;
    });
  }, [exams, selectedCourseId, examFilterType, examSearchQuery]);

  return (
    <div className="py-5 px-4 md:px-8 lg:px-10 w-full min-h-screen flex flex-col font-inter bg-transparent text-slate-800">
      
      {/* State 1: Dashboard with Exams List */}
      {!selectedExam ? (
        <>
          {/* Bento Header Grid */}
          <div className="grid grid-cols-12 gap-6 mb-8 mt-4">
            {/* Welcome & Overview Banner (col-span-8) */}
            <div className="col-span-12 lg:col-span-8 rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none" />
              <div className="relative z-10 max-w-lg">
                <div className="flex items-center gap-2 mb-3">
                  <span className="p-2 bg-primary/5 text-primary rounded-xl border border-primary/10">
                    <BarChart2 size={16} />
                  </span>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Reports Console</span>
                </div>
                <h1 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">
                  Exam Performance Reports
                </h1>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Analyze aggregate student grades, performance metrics, and question-by-question attempts to optimize your assessment strategies.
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
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Exams</span>
                <span className="text-[10px] font-bold bg-emerald-500 text-white px-2 py-0.5 rounded-full">
                  Live Reports
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Total Managed Exams</span>
                  <span className="font-bold text-slate-800">{exams.length}</span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-primary h-full rounded-full" style={{ width: "70%" }} />
                </div>
              </div>
              <p className="text-[10px] text-slate-400 font-semibold mt-4">
                Click on any examination below to enter the detail metrics.
              </p>
            </div>
          </div>

          {/* Search and Filter Inputs */}
          <div className="mb-6 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100/50">
            <div className="w-full sm:w-72 relative">
              <input
                className="brand-input pl-9"
                type="text"
                placeholder="Search exam title or description…"
                value={examSearchQuery}
                onChange={(e) => setExamSearchQuery(e.target.value)}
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
                value={examFilterType}
                onChange={setExamFilterType}
                placeholder="All Types"
                options={[
                  { value: "ALL", label: "All Types" },
                  { value: "DAILY_TEST", label: "Daily Test" },
                  { value: "WEEKLY_TEST", label: "Weekly Test" },
                  { value: "MONTHLY_TEST", label: "Monthly Test" },
                  { value: "FINAL_EXAM", label: "Final Exam" },
                ]}
              />
            </div>
          </div>

          {/* Loading States */}
          {loadingExams ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 rounded-[32px] border border-slate-100 animate-pulse bg-white/40 shadow-sm"
                />
              ))}
            </div>
          ) : exams.length === 0 ? (
            <div className="rounded-[32px] border border-slate-200 bg-white text-center py-20 flex flex-col items-center justify-center p-6 shadow-sm">
              <BookOpen size={48} className="text-slate-300 mb-3" />
              <h3 className="font-bold text-slate-800 text-lg">No Exams Found</h3>
              <p className="text-slate-400 text-sm mt-1 max-w-sm leading-relaxed">
                You haven't created any exams yet. Go to the Exams section to add exams before viewing reports.
              </p>
            </div>
          ) : filteredExams.length === 0 ? (
            <div className="rounded-[32px] border border-slate-200 bg-white text-center py-16 flex flex-col items-center justify-center p-6 shadow-sm">
              <BookOpen size={40} className="text-slate-300 mb-2" />
              <h3 className="font-bold text-slate-800 text-base">No Matching Exams</h3>
              <p className="text-slate-400 text-xs mt-1">
                Try adjusting your search queries or category filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredExams.map((exam) => (
                <div
                  key={exam.id}
                  onClick={() => handleSelectExam(exam)}
                  className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-350 cursor-pointer flex flex-col justify-between h-48 group relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-primary/5 text-primary border border-primary/10">
                        {EXAM_TYPE_LABELS[exam.type] || exam.type || "Test"}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
                        <Clock size={12} /> {exam.duration || 60}m
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-800 text-sm group-hover:text-primary transition-colors truncate">
                      {exam.title}
                    </h3>
                    <p className="text-[11px] text-slate-450 font-semibold mt-1.5 line-clamp-2 leading-relaxed">
                      {exam.description || "No description provided."}
                    </p>
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-100 pt-4 mt-4 relative z-10">
                    <span className="text-[10px] text-slate-450 font-bold">
                      Max Marks: {exam.totalMarks || 100}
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
        /* State 2: Detailed Exam Report */
        <>
          {/* Back Navigation & Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 mt-4">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="p-2 hover:bg-slate-100 border border-slate-200 rounded-xl transition shadow-sm bg-white cursor-pointer"
                aria-label="Back to exams list"
              >
                <ArrowLeft size={16} className="text-slate-600" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary/5 text-primary border border-primary/10">
                    {EXAM_TYPE_LABELS[selectedExam.type] || selectedExam.type || "Test"}
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">Exam Report</span>
                </div>
                <h1 className="text-lg md:text-xl font-bold text-slate-800 tracking-tight mt-0.5">
                  {selectedExam.title}
                </h1>
              </div>
            </div>

            <div className="text-xs text-slate-500 font-semibold flex items-center gap-4 bg-white border border-slate-200 p-2.5 rounded-xl self-start md:self-auto shadow-sm">
              <span className="flex items-center gap-1"><Clock size={14} className="text-primary" /> Duration: {selectedExam.duration || 60} mins</span>
              <span className="flex items-center gap-1"><Award size={14} className="text-primary" /> Max Marks: {selectedExam.totalMarks || 100}</span>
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
                
                {/* Stat 1: Total Attendees */}
                <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-all duration-300">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-primary border border-purple-100 shrink-0">
                    <Users size={20} />
                  </div>
                  <div>
                    <span className="text-2xl font-bold text-slate-800 block leading-tight">{stats.total}</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5">Total Attendees</span>
                  </div>
                </div>

                {/* Stat 2: Average Score */}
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
                      {searchQuery ? "No matching records found." : "No attempts recorded for this exam yet."}
                    </div>
                  ) : (
                    <table className="brand-table">
                      <thead>
                        <tr className="brand-table-header bg-slate-50 border-b border-slate-150">
                          <th className="px-4 py-3.5 text-left font-bold text-xs uppercase tracking-wider text-slate-500">Student Name</th>
                          <th className="px-4 py-3.5 text-left font-bold text-xs uppercase tracking-wider text-slate-500">Email</th>
                          <th className="px-4 py-3.5 text-left font-bold text-xs uppercase tracking-wider text-slate-500">Score</th>
                          <th className="px-4 py-3.5 text-left font-bold text-xs uppercase tracking-wider text-slate-500">Grade Bar</th>
                          <th className="px-4 py-3.5 text-left font-bold text-xs uppercase tracking-wider text-slate-500">Status</th>
                          <th className="px-4 py-3.5 text-center font-bold text-xs uppercase tracking-wider text-slate-500">Tab</th>
                          <th className="px-4 py-3.5 text-center font-bold text-xs uppercase tracking-wider text-slate-500">Face</th>
                          <th className="px-4 py-3.5 text-center font-bold text-xs uppercase tracking-wider text-slate-500">Voice</th>
                          <th className="px-4 py-3.5 text-center font-bold text-xs uppercase tracking-wider text-slate-500">Terminated</th>
                          <th className="px-4 py-3.5 text-right font-bold text-xs uppercase tracking-wider text-slate-500">Finished At</th>
                          <th className="px-4 py-3.5 text-right font-bold text-xs uppercase tracking-wider text-slate-500">Proctor Logs</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 bg-white">
                        {filteredResults.map((r, idx) => {
                          const score    = Number(r.score ?? 0);
                          const pct      = Number(r.percentage ?? 0);
                          const totalMarks = Number(selectedExam?.totalMarks ?? 100);
                          const displayPct = Math.round(pct);
                          const passingPct = Number(selectedExam?.passingPercentage ?? 40);

                          const isPass = r.status?.toUpperCase() === "PASSED" || pct >= passingPct;

                          // Format submitted date
                          const dateObj = r.submittedAt ? new Date(r.submittedAt) : null;
                          const dateString = dateObj
                            ? dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                            : "N/A";

                          return (
                            <tr key={idx} className="brand-table-row hover:bg-slate-50/40">
                              <td className="px-4 py-4 font-semibold text-slate-800 text-xs">
                                {r.studentName ?? r.name ?? "-"}
                              </td>
                              <td className="px-4 py-4 text-slate-500 text-xs font-semibold">
                                {r.studentEmail ?? r.email ?? "-"}
                              </td>
                              <td className="px-4 py-4 text-slate-700 font-bold text-xs">
                                {score} <span className="text-slate-400 text-[10px] font-normal">/ {totalMarks}</span>
                              </td>
                              <td className="px-4 py-4 min-w-[100px]">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden max-w-[80px]">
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
                              <td className="px-4 py-4">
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
                              {/* Proctoring Columns */}
                              <td className="px-4 py-4 text-center">
                                <span className={`text-xs font-bold ${(r.tabSwitchCount ?? 0) > 0 ? "text-amber-600" : "text-slate-400"}`}>
                                  {r.tabSwitchCount ?? 0}
                                </span>
                              </td>
                              <td className="px-4 py-4 text-center">
                                <span className={`text-xs font-bold ${(r.faceViolationCount ?? 0) > 0 ? "text-orange-600" : "text-slate-400"}`}>
                                  {r.faceViolationCount ?? 0}
                                </span>
                              </td>
                              <td className="px-4 py-4 text-center">
                                <span className={`text-xs font-bold ${(r.voiceViolationCount ?? 0) > 0 ? "text-violet-600" : "text-slate-400"}`}>
                                  {r.voiceViolationCount ?? 0}
                                </span>
                              </td>
                              <td className="px-4 py-4 text-center">
                                {r.terminated ? (
                                  <span className="inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-100">
                                    <AlertOctagon size={9} /> Yes
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-slate-400 font-semibold">—</span>
                                )}
                              </td>
                              <td className="px-4 py-4 text-right text-xs text-slate-450 font-semibold">
                                <span className="flex items-center gap-1 justify-end">
                                  <Calendar size={12} className="text-slate-400" />
                                  <span>{dateString}</span>
                                </span>
                              </td>
                              <td className="px-4 py-4 text-right">
                                {r.attemptId ? (
                                  <button
                                    type="button"
                                    onClick={() => handleViewProctoringReport(r.attemptId)}
                                    disabled={loadingProctoring}
                                    className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg bg-primary/5 text-primary border border-primary/10 hover:bg-primary/10 transition-all cursor-pointer disabled:opacity-50"
                                  >
                                    <ShieldAlert size={11} /> Logs
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-slate-300 font-semibold">N/A</span>
                                )}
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

      {/* ── PROCTORING DETAIL MODAL ── */}
      {proctoringModal && (
        <div className="fixed inset-0 z-[20000] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center text-primary">
                  <ShieldAlert size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Proctoring Report</h3>
                  <p className="text-xs text-slate-500 font-medium">Attempt #{proctoringModal.attemptId}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProctoringModal(null)}
                className="p-2 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                <XIcon size={16} className="text-slate-500" />
              </button>
            </div>

            {/* Violation Counts */}
            {proctoringModal.report && (
              <div className="px-6 pt-5 grid grid-cols-3 gap-4">
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-center">
                  <span className="text-2xl font-bold text-amber-700">{proctoringModal.report.tabSwitchCount ?? 0}</span>
                  <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mt-1">Tab Switches</p>
                </div>
                <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 text-center">
                  <span className="text-2xl font-bold text-orange-700">{proctoringModal.report.faceViolationCount ?? 0}</span>
                  <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mt-1">Face / Phone</p>
                </div>
                <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 text-center">
                  <span className="text-2xl font-bold text-violet-700">{proctoringModal.report.voiceViolationCount ?? 0}</span>
                  <p className="text-[10px] font-bold text-violet-500 uppercase tracking-widest mt-1">Voice Detections</p>
                </div>
              </div>
            )}

            {/* Termination Reason */}
            {proctoringModal.report?.terminated && (
              <div className="mx-6 mt-4 bg-red-50 border border-red-100 rounded-xl p-3 flex items-start gap-2">
                <AlertOctagon size={14} className="text-red-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-red-700">Exam Terminated</p>
                  <p className="text-[11px] text-red-600 mt-0.5">{proctoringModal.report.terminationReason || "Proctoring violation limit exceeded"}</p>
                </div>
              </div>
            )}

            {/* Violation Log Entries */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Violation Event Log</p>
              {(!proctoringModal.report?.logs || proctoringModal.report.logs.length === 0) ? (
                <div className="text-center py-8 text-slate-400 text-xs font-semibold">
                  No violation events recorded.
                </div>
              ) : (
                proctoringModal.report.logs.map((log, i) => (
                  <div key={i} className="flex items-start gap-3 bg-slate-50 border border-slate-100 rounded-xl p-3">
                    <div className="w-8 h-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center shrink-0">
                      <Camera size={14} className="text-slate-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-700">{log.violationType?.replace(/_/g, " ")}</span>
                        <span className="text-[10px] text-slate-400 font-semibold shrink-0">
                          {log.createdAt ? new Date(log.createdAt).toLocaleTimeString() : ""}
                        </span>
                      </div>
                      {log.imageUrl && log.imageUrl.startsWith("data:image") && (
                        <img
                          src={log.imageUrl}
                          alt="Violation capture"
                          className="mt-2 rounded-lg border border-slate-200 max-h-32 object-cover"
                        />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-6 pt-0 border-t border-slate-100 mt-2">
              <button
                type="button"
                onClick={() => setProctoringModal(null)}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold text-sm transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default ExamReports;

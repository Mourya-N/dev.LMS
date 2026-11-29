import React, { useEffect, useState, useMemo } from "react";
import { getExamsByOrgId, getAllCourses } from "../../../services/OrgAdminService";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import ExamCard from "./ExamCard";
import PageHeader from "../../common-components/PageHeader";
import SearchableSelect from "../../common-components/SearchableSelect";
import { ClipboardList, Search } from "lucide-react";

const EXAM_TYPE_LABELS = {
  DAILY_TEST: "Daily Test",
  WEEKLY_TEST: "Weekly Test",
  MONTHLY_TEST: "Monthly Test",
  FINAL_EXAM: "Final Exam",
};

function ExamsAvailable() {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const { auth } = useAuth();

  // Temporary filter states
  const [tempCourseId, setTempCourseId] = useState("");
  const [tempFilterType, setTempFilterType] = useState("ALL");
  const [tempSearchQuery, setTempSearchQuery] = useState("");

  // Applied filter states
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchExams = async () => {
    try {
      const response = await getExamsByOrgId(auth.organizationId);
      setExams(response.data || []);
      console.log("AVAILABLE EXAMS", response.data);
    } catch (error) {
      console.error("Error fetching exams", error);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await getAllCourses(auth.organizationId);
      setCourses(response.data || []);
    } catch (error) {
      console.error("Error fetching courses", error);
    }
  };

  useEffect(() => {
    fetchExams();
    fetchCourses();
  }, []);

  const handleSearch = () => {
    setSelectedCourseId(tempCourseId);
    setFilterType(tempFilterType);
    setSearchQuery(tempSearchQuery);
  };

  const totalExamsCount = exams.length;
  const dailyTestsCount = exams.filter((e) => e.type === "DAILY_TEST").length;
  const weeklyTestsCount = exams.filter((e) => e.type === "WEEKLY_TEST").length;
  const monthlyTestsCount = exams.filter((e) => e.type === "MONTHLY_TEST").length;
  const finalExamsCount = exams.filter((e) => e.type === "FINAL_EXAM").length;

  const filteredExams = useMemo(() => {
    return exams.filter((exam) => {
      const matchesType = filterType === "ALL" || exam.type === filterType;
      const matchesSearch =
        !searchQuery.trim() ||
        exam.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCourse =
        !selectedCourseId || String(exam.courseId) === String(selectedCourseId);
      return matchesType && matchesSearch && matchesCourse;
    });
  }, [exams, filterType, searchQuery, selectedCourseId]);

  return (
    <div className="py-5 px-4 md:px-8 lg:px-10 w-full min-h-screen flex flex-col font-inter bg-transparent text-slate-800">
      {/* Bento Page Header */}
      <div className="grid grid-cols-12 gap-6 mb-8 mt-4">
        {/* Header Title Banner (col-span-8) */}
        <div className="col-span-12 lg:col-span-8 rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none" />
          <div className="relative z-10 max-w-lg">
            <div className="flex items-center gap-2 mb-3">
              <span className="p-2 bg-primary/5 text-primary rounded-xl border border-primary/10">
                <ClipboardList size={16} />
              </span>
              <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Assessment Panel</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">
              Course Examinations
            </h1>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Create, configure, and manage examinations, quizzes, and final assessment tests for your registered courses.
            </p>
          </div>
          <button
            onClick={() => navigate("/orgadmin/exams/create-exam")}
            className="brand-btn-primary px-6 py-3 text-xs whitespace-nowrap shrink-0 relative z-10 shadow-md border-0 cursor-pointer"
          >
            + Add New Exam
          </button>
        </div>

        {/* Filter Controls Widget (col-span-4) */}
        <div className="col-span-12 lg:col-span-4 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between relative overflow-visible">
          <div className="absolute bottom-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mb-8 -mr-8 pointer-events-none" />
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Filter Assessments</span>
          
          <div className="space-y-2.5 w-full relative z-10">
            <div className="relative">
              <input
                className="brand-input w-full text-xs"
                type="text"
                placeholder="Search exam title..."
                value={tempSearchQuery}
                onChange={(e) => setTempSearchQuery(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <SearchableSelect
                value={tempCourseId}
                onChange={setTempCourseId}
                placeholder="All Courses"
                options={[
                  { value: "", label: "All Courses" },
                  ...courses.map((course) => ({ value: course.id, label: course.title })),
                ]}
              />
              <select
                className="brand-input w-full text-xs bg-white cursor-pointer"
                value={tempFilterType}
                onChange={(e) => setTempFilterType(e.target.value)}
              >
                <option value="ALL">All Types</option>
                <option value="DAILY_TEST">Daily Test</option>
                <option value="WEEKLY_TEST">Weekly Test</option>
                <option value="MONTHLY_TEST">Monthly Test</option>
                <option value="FINAL_EXAM">Final Exam</option>
              </select>
            </div>
            <button
              onClick={handleSearch}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-primary hover:bg-[#8349E0] text-white text-xs font-bold shadow-sm transition duration-200 cursor-pointer border-0"
            >
              <Search size={14} /> Search Exams
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="rounded-[24px] border border-slate-205 bg-white p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-2xl font-bold text-slate-800 block leading-tight">{totalExamsCount}</span>
          <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block mt-2">Total Exams</span>
        </div>
        <div className="rounded-[24px] border border-slate-205 bg-white p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-2xl font-bold text-emerald-500 block leading-tight">{dailyTestsCount}</span>
          <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block mt-2">Daily Tests</span>
        </div>
        <div className="rounded-[24px] border border-slate-205 bg-white p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-2xl font-bold text-primary block leading-tight">{weeklyTestsCount}</span>
          <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block mt-2">Weekly Tests</span>
        </div>
        <div className="rounded-[24px] border border-slate-205 bg-white p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-2xl font-bold text-[#3343B9] block leading-tight">{monthlyTestsCount}</span>
          <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block mt-2">Monthly Tests</span>
        </div>
        <div className="rounded-[24px] border border-slate-205 bg-white p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-2xl font-bold text-[#FF5B5B] block leading-tight">{finalExamsCount}</span>
          <span className="text-[10px] font-bold text-slate-450 uppercase tracking-wider block mt-2">Final Exams</span>
        </div>
      </div>

      {/* Exam Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredExams.map((exam, idx) => (
          <ExamCard
            key={idx}
            exam={{
              ...exam,
              typeDisplay: EXAM_TYPE_LABELS[exam.type] || exam.type,
            }}
            fetchExams={fetchExams}
          />
        ))}
        {filteredExams.length === 0 && (
          <div className="col-span-full rounded-[32px] border border-slate-200 bg-white p-12 text-center shadow-sm">
            <ClipboardList className="mx-auto text-slate-300 mb-4 animate-pulse" size={48} />
            <h3 className="font-bold text-slate-800 text-lg">No Exams Found</h3>
            <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto leading-relaxed">
              No exams match your current filters. Select another course or change the filters.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ExamsAvailable;

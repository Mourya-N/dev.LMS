import React, { useEffect, useState, useMemo } from "react";
import PageHeader from "../../common-components/PageHeader";
import { getExamsByOrgId, getExamAttemptsByUser, getActiveCoursesById, getCourseById } from "../../../services/StudentService";
import { useAuth } from "../../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import examThumbnail from "../../../assets/exam-thumbnail.jpg";
import { limitTo250Words } from "../../../utils/textUtils";
import { ClipboardList, Clock, Award, BookOpen, Calendar } from "lucide-react";

const EXAM_TYPE_LABELS = {
  DAILY_TEST: "Daily Test",
  WEEKLY_TEST: "Weekly Test",
  MONTHLY_TEST: "Monthly Test",
  FINAL_EXAM: "Final Exam",
};

function AvailableExams() {
  const [exams, setExams] = useState([]);
  const [attemptsMap, setAttemptsMap] = useState({});
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("ALL");
  const { studentAuth } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("ALL");

  const navigate = useNavigate();

  const fetchExams = async () => {
    try {
      const [examsRes, enrollmentsRes] = await Promise.all([
        getExamsByOrgId(studentAuth.organizationId),
        getActiveCoursesById(studentAuth.userId).catch(err => {
          console.error("Error fetching enrolled courses", err);
          return { data: [] };
        })
      ]);

      const approvedEnrollments = (enrollmentsRes?.data ?? []).filter(
        (e) => (e.status || "").toUpperCase() === "APPROVED"
      );

      const enrolledCourses = await Promise.all(
        approvedEnrollments.map(async (e) => {
          let courseData = e.courseDetails;
          if (!courseData) {
            try {
              const res = await getCourseById(e.courseId);
              courseData = res?.data;
            } catch (err) {
              console.error("Error fetching course fallback:", e.courseId, err);
            }
          }
          return courseData && !courseData.isDeleted ? courseData : null;
        })
      );
      const filteredEnrolledCourses = enrolledCourses.filter(Boolean);
      setCourses(filteredEnrolledCourses);

      const enrolledCourseIds = new Set(filteredEnrolledCourses.map(c => String(c.id)));
      
      const examsList = examsRes.data || [];
      const filteredExamsList = examsList.filter((exam) => enrolledCourseIds.has(String(exam.courseId)));
      setExams(filteredExamsList);
      
      const map = {};
      await Promise.all(
        filteredExamsList.map(async (exam) => {
          try {
            const attemptRes = await getExamAttemptsByUser(exam.id, studentAuth.userId);
            map[exam.id] = attemptRes.data || [];
          } catch (err) {
            console.error("Error fetching attempts for exam", exam.id, err);
            map[exam.id] = [];
          }
        })
      );
      setAttemptsMap(map);
    } catch (error) {
      console.log("Error while fetching exams", error);
    }
  };

  const filteredExams = useMemo(() => {
    const filtered = exams.filter((exam) => {
      const matchesCourse = selectedCourseId === "ALL" || String(exam.courseId) === String(selectedCourseId);
      const matchesType = filterType === "ALL" || exam.type === filterType;
      const matchesSearch =
        !searchQuery.trim() ||
        exam.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exam.description?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCourse && matchesType && matchesSearch;
    });

    // Sort: Active first, then recently added (newest createdAt first)
    return [...filtered].sort((a, b) => {
      const aPastDue = a.dueDateTime ? new Date(a.dueDateTime) < new Date() : false;
      const bPastDue = b.dueDateTime ? new Date(b.dueDateTime) < new Date() : false;
      const aActive = !aPastDue && (a.status ?? a.isActive ?? a.allowReattempt ?? false);
      const bActive = !bPastDue && (b.status ?? b.isActive ?? b.allowReattempt ?? false);

      if (aActive !== bActive) {
        return aActive ? -1 : 1;
      }

      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      if (bTime !== aTime) {
        return bTime - aTime;
      }
      return b.id - a.id;
    });
  }, [exams, selectedCourseId, filterType, searchQuery]);

  const courseMap = useMemo(() => {
    const map = {};
    courses.forEach((c) => {
      map[c.id] = c.title;
    });
    return map;
  }, [courses]);

  const availableExamsCount = useMemo(() => {
    return exams.filter((exam) => {
      const attempts = attemptsMap[exam.id] || [];
      const reachedLimit = attempts.length >= (exam.maxAttempts || 1);
      return attempts.length === 0 || exam.allowReattempt || !reachedLimit;
    }).length;
  }, [exams, attemptsMap]);

  const completedExamsCount = useMemo(() => {
    return Object.keys(attemptsMap).filter((examId) => {
      const attempts = attemptsMap[examId] || [];
      return attempts.some((att) => att.status && att.status !== "IN_PROGRESS");
    }).length;
  }, [attemptsMap]);

  const averageScore = useMemo(() => {
    const allAttempts = Object.values(attemptsMap).flat();
    const completedAttempts = allAttempts.filter(
      (att) => att.status && att.status !== "IN_PROGRESS" && att.percentage != null
    );
    if (completedAttempts.length === 0) return 0;
    const totalPercentage = completedAttempts.reduce((sum, att) => sum + att.percentage, 0);
    return Math.round(totalPercentage / completedAttempts.length);
  }, [attemptsMap]);

  const pendingResultsCount = useMemo(() => {
    return exams.filter((exam) => {
      if (exam.type !== "LONG_ANSWER" && exam.type !== "MIXED") return false;
      const attempts = attemptsMap[exam.id] || [];
      return attempts.length > 0;
    }).length;
  }, [exams, attemptsMap]);

  useEffect(() => {
    fetchExams();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <PageHeader
        title="Available Exams"
        subtitle="Select an exam to begin. Make sure you have a stable internet connection."
        icon={ClipboardList}
      />

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bento-card bento-card-purple bento-animate delay-100 p-4 flex flex-col items-center justify-center">
          <p className="text-xl font-bold text-primary">{availableExamsCount}</p>
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Available Exams</span>
        </div>
        <div className="bento-card bento-card-emerald bento-animate delay-150 p-4 flex flex-col items-center justify-center">
          <p className="text-xl font-bold text-emerald-600">{completedExamsCount}</p>
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Completed Exams</span>
        </div>
        <div className="bento-card bento-card-amber bento-animate delay-200 p-4 flex flex-col items-center justify-center">
          <p className="text-xl font-bold text-amber-500">{averageScore}%</p>
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Average Score</span>
        </div>
        <div className="bento-card bento-card-blue bento-animate delay-250 p-4 flex flex-col items-center justify-center">
          <p className="text-xl font-bold text-blue-600">{pendingResultsCount}</p>
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">Pending Results</span>
        </div>
      </div>

      {/* search bar and filter */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-8 bento-animate delay-200">
        <div className="w-full sm:w-1/3">
          <input
            className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-[32px] bg-white focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition shadow-sm"
            type="text"
            placeholder="Search Exams..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <select
            className="w-full sm:w-48 px-4 py-2.5 text-sm border border-slate-200 rounded-[32px] bg-white focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition shadow-sm cursor-pointer"
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
          >
            <option value="ALL">All Courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>

          <select
            className="w-full sm:w-44 px-4 py-2.5 text-sm border border-slate-200 rounded-[32px] bg-white focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition shadow-sm cursor-pointer"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="ALL">All Types</option>
            <option value="DAILY_TEST">Daily Test</option>
            <option value="WEEKLY_TEST">Weekly Test</option>
            <option value="MONTHLY_TEST">Monthly Test</option>
            <option value="FINAL_EXAM">Final Exam</option>
          </select>
        </div>
      </div>

      {filteredExams.length === 0 ? (
        <p className="text-sm italic text-slate-500 py-10 text-center">No exams found matching your criteria.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExams.map((exam, index) => {
            const delayClass = `delay-${Math.min(index * 50, 400)}`;
            return (
              <div
                key={exam.id}
                className={`bento-card bento-animate ${delayClass} overflow-hidden flex flex-col h-full bg-gradient-to-br from-white to-slate-50/50`}
              >
                {/* Top image */}
                <img
                  className="w-full h-32 object-cover rounded-t-[32px]"
                  src={exam.thumbnailUrl || examThumbnail}
                  alt=""
                />

              {/* Card body */}
              <div className="p-4 sm:p-5 flex flex-col justify-between flex-grow">
                <div>
                  {/* Status + Type row */}
                  <div className="flex items-center justify-between mb-2">
                    {(() => {
                      const isPastDue = exam.dueDateTime ? new Date(exam.dueDateTime) < new Date() : false;
                      const isActive = !isPastDue && (exam.status ?? exam.isActive ?? exam.allowReattempt ?? false);
                      return (
                        <span
                          className={`px-2 py-0.5 rounded-full text-xxs font-semibold inline-flex items-center gap-1
                          ${
                            isActive
                              ? "bg-green-50 text-green-700 border border-green-200"
                              : "bg-gray-50 text-gray-600 border border-gray-200"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive
                                ? "bg-green-500"
                                : "bg-gray-500"
                            }`}
                          />
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      );
                    })()}
                    <span className="text-xs font-semibold text-primary">
                      {EXAM_TYPE_LABELS[exam.type] || exam.type}
                    </span>
                  </div>

                  {/* Course tag if linked */}
                  {courseMap[exam.courseId] && (
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-purple-50 text-primary text-[10px] font-semibold mb-2">
                      <BookOpen className="w-3 h-3 text-primary" />
                      <span>{courseMap[exam.courseId]}</span>
                    </div>
                  )}

                  {/* Title */}
                  <h2 className="text-sm sm:text-[15px] font-bold text-gray-900 leading-snug">
                    {exam.title}
                  </h2>

                  {/* Description (trim) */}
                  <p className="mt-1.5 text-xs text-gray-600 line-clamp-2 overflow-hidden text-ellipsis leading-relaxed">
                    {limitTo250Words(exam.description)}
                  </p>
                </div>

                <div className="mt-4">
                  {/* Detail grid */}
                  <div className="grid grid-cols-2 gap-y-2 text-xs border-t border-purple-50/60 pt-3.5 mb-3.5">
                    <div className="flex items-center gap-1.5 text-gray-500">
                      <Clock className="w-3.5 h-3.5 text-purple-400" />
                      <span>Duration:</span>
                    </div>
                    <div className="text-right font-semibold text-gray-800">
                      {exam.durationMinutes} mins
                    </div>

                    <div className="flex items-center gap-1.5 text-gray-500">
                      <Award className="w-3.5 h-3.5 text-purple-400" />
                      <span>Passing score:</span>
                    </div>
                    <div className="text-right font-semibold text-gray-800">
                      {exam.passingPercentage}%
                    </div>

                    <div className="flex items-center gap-1.5 text-gray-500">
                      <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                      <span>Total marks:</span>
                    </div>
                    <div className="text-right font-semibold text-gray-800">
                      {exam.totalMarks}
                    </div>

                    <div className="flex items-center gap-1.5 text-gray-500">
                      <Calendar className="w-3.5 h-3.5 text-purple-400" />
                      <span>Due date:</span>
                    </div>
                    <div className="text-right font-semibold text-gray-800 text-[10px] mt-0.5">
                      {exam.dueDateTime ? new Date(exam.dueDateTime).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true
                      }) : "No due date"}
                    </div>
                  </div>

                  {/* CTA */}
                  {(() => {
                    const attempts = attemptsMap[exam.id] || [];
                    const reachedLimit = attempts.length >= (exam.maxAttempts || 1);
                    const canAttempt = attempts.length === 0 || exam.allowReattempt || !reachedLimit;
                    const isPastDue = exam.dueDateTime ? new Date(exam.dueDateTime) < new Date() : false;

                    if (isPastDue) {
                      return (
                        <button
                          className="w-full rounded-xl py-2.5 text-xs font-semibold text-gray-400 bg-gray-100/70 border border-gray-200 cursor-not-allowed"
                          disabled
                        >
                          Exam Closed (Due Date Passed)
                        </button>
                      );
                    }

                    if (!canAttempt) {
                      return (
                        <button
                          className="w-full rounded-xl py-2.5 text-xs font-semibold text-gray-400 bg-gray-100/70 border border-gray-200 cursor-not-allowed"
                          disabled
                        >
                          Already Attempted
                        </button>
                      );
                    }

                    return (
                      <button
                        className="w-full py-2.5 text-xs brand-btn-primary cursor-pointer"
                        onClick={() =>
                          navigate(`/student/exams/exam-instructions/${exam.id}`, {
                            state: { exam },
                          })
                        }
                      >
                        {attempts.length > 0 ? "Re-attempt Exam" : "Start Exam"}
                      </button>
                    );
                  })()}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    )}
      </div>
    </div>
  );
}

export default AvailableExams;

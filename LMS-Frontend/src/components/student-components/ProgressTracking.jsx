import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import ProgressCard from "./ProgressCard";
import CircularProgressBar from "./CircularProgressBar";
import timeCircle from "../../assets/time-circle.png";
import checkCircle from "../../assets/check-circle.png";
import { useAuth } from "../../context/AuthContext";
import {
  getProgressSummary,
  getActiveCoursesById,
  getCourseById,
  getProgressByUserAndCourse,
  getVideoProgressByCourse,
} from "../../services/StudentService";
function ProgressTracking() {
  const { studentAuth } = useAuth();
  const uId = studentAuth?.userId;
  const navigate = useNavigate();

  const [summary, setSummary] = useState({
    completedCourses: 0,
    totalCourses: 0,
    completionPercentage: 0,
  });
  const [activeCourses, setActiveCourses] = useState([]);
  const [totalHoursText, setTotalHoursText] = useState("0h 0m");
  const [loading, setLoading] = useState(true);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;

    const loadProgressData = async () => {
      if (!uId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);

        // 1. Fetch active courses
        const activeRes = await getActiveCoursesById(uId);
        const approvedEnrollments = (activeRes?.data ?? []).filter(
          (enrollment) => (enrollment.status || "").toUpperCase() === "APPROVED"
        );

        // Get unique course IDs
        const uniqueCourseIds = [...new Set(approvedEnrollments.map((e) => e.courseId))];

        // Fetch course details
        const courses = (
          await Promise.all(
            uniqueCourseIds.map(async (courseId) => {
              try {
                const res = await getCourseById(courseId);
                const courseData = res?.data;
                if (courseData && courseData.isDeleted) return null;
                return courseData ?? null;
              } catch (err) {
                console.error("error fetching course in progress tracking:", courseId, err);
                return null;
              }
            })
          )
        ).filter(Boolean);

        let localCompletedCount = 0;
        const localTotalCount = uniqueCourseIds.length;

        // Fetch progress for each course
        const coursesWithProgress = await Promise.all(
          courses.map(async (c) => {
            const cid = c.id ?? c.courseId;
            try {
              const res = await getProgressByUserAndCourse(uId, cid);
              const arr = Array.isArray(res?.data) ? res.data : [];
              const progressObj = arr[0] ?? { percentageCompleted: 0 };
              const pct = progressObj.percentageCompleted ?? 0;
              if (pct >= 100) {
                localCompletedCount++;
              }
              return {
                ...c,
                percentageCompleted: pct,
              };
            } catch (err) {
              console.error("error fetching course progress for tracking:", cid, err);
              return {
                ...c,
                percentageCompleted: 0,
              };
            }
          })
        );

        const totalProgressPct = coursesWithProgress.reduce((sum, c) => sum + (c.percentageCompleted ?? 0), 0);
        const avgProgress = localTotalCount > 0 ? Math.round(totalProgressPct / localTotalCount) : 0;

        if (isMounted.current) {
          setActiveCourses(coursesWithProgress);
        }

        // 2. Fetch overall progress summary using the Feign Client-backed API
        let finalCompleted = localCompletedCount;
        let finalTotal = localTotalCount;

        try {
          const summaryRes = await getProgressSummary(uId);
          if (summaryRes?.data && summaryRes.data.totalCourses > 0) {
            finalCompleted = summaryRes.data.completedCourses ?? localCompletedCount;
            finalTotal = summaryRes.data.totalCourses ?? localTotalCount;
          }
        } catch (err) {
          console.error("Error fetching progress summary:", err);
        }

        if (isMounted.current) {
          setSummary({
            completedCourses: finalCompleted,
            totalCourses: finalTotal,
            completionPercentage: avgProgress,
          });
        }

        // 3. Calculate total watch hours/minutes from VideoProgress entries
        let totalSeconds = 0;
        await Promise.all(
          uniqueCourseIds.map(async (cId) => {
            try {
              const videoRes = await getVideoProgressByCourse(uId, cId);
              const list = Array.isArray(videoRes?.data) ? videoRes.data : [];
              list.forEach((vp) => {
                if (vp.maxTimeWatched) {
                  totalSeconds += vp.maxTimeWatched;
                }
              });
            } catch (err) {
              console.error("error fetching video progress:", cId, err);
            }
          })
        );

        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        if (isMounted.current) {
          setTotalHoursText(`${hours}h ${minutes}m`);
        }
      } catch (err) {
        console.error("Error loading progress data:", err);
      } finally {
        if (isMounted.current) {
          setLoading(false);
        }
      }
    };

    loadProgressData();

    return () => {
      isMounted.current = false;
    };
  }, [uId]);

  if (loading) {
    return (
      <div className="w-full mx-auto my-4 px-3 py-2 bento-card flex items-center justify-center h-[380px] lg:h-[410px]">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-gray-500 font-inter font-medium">Loading real-time progress...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mx-auto my-4 px-6 py-5 relative font-inter bento-card flex flex-col h-[380px] lg:h-[410px] min-h-0">
      {/* Header Section */}
      <div className="flex flex-col gap-6 flex-shrink-0">
        <div className="flex items-center gap-6 bg-primary/5 rounded-2xl p-4 border border-primary/10">
          <CircularProgressBar percentage={summary.completionPercentage} />
          <div className="flex flex-col gap-2.5 text-xs md:text-sm">
            <div className="flex items-center gap-2">
              <img className="w-5 h-5 bg-primary rounded-full p-0.5 shadow-sm" src={checkCircle} alt="" />
              <span className="font-semibold text-slate-700">Completed: <span className="text-primary font-bold">{summary.completedCourses}/{summary.totalCourses}</span></span>
            </div>
            <div className="flex items-center gap-2">
              <img className="w-5 h-5 bg-primary rounded-full p-0.5 shadow-sm" src={timeCircle} alt="" />
              <span className="font-semibold text-slate-700">Total Hours: <span className="text-slate-900 font-bold">{totalHoursText}</span></span>
            </div>
            <button
              onClick={() => navigate("/student/courses")}
              className="mt-2 text-[10px] md:text-xs font-semibold py-1.5 px-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all shadow-sm self-start cursor-pointer"
            >
              Go to My Learning
            </button>
          </div>
        </div>
      </div>

      {/* Recent Courses — fill & scroll */}
      <div className="mt-5 px-1 flex-1 min-h-0 overflow-y-auto no-scrollbar">
        <h3 className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Recent Active Courses
        </h3>
        <div className="space-y-3 pb-2">
          {activeCourses.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-6">No active courses found.</p>
          ) : (
            activeCourses.map((c) => (
              <ProgressCard
                key={c.id ?? c.courseId}
                progress={c.percentageCompleted}
                course={c.title}
                courseId={c.id ?? c.courseId}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default ProgressTracking;


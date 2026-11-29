// src/components/student/YourActiveCourses.jsx
import React, { useEffect, useRef, useState } from "react";
import PageHeader from "../common-components/PageHeader";
import StudentCourseCard from "./StudentCourseCard";
import { BookOpen } from "lucide-react";
import {
  getActiveCoursesById,
  getCourseById,
  getProgressByUserAndCourse,
} from "../../services/StudentService";
import { useAuth } from "../../context/AuthContext";

function YourActiveCourses({ selectedCategory = "All", onCategoriesLoaded, isGridView = false, filters = {} }) {
  const { studentAuth } = useAuth();
  const uId = studentAuth?.userId;

  const [courseDetails, setCourseDetails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const isMounted = useRef(true);

  // Fetch progress for many courseIds and return a map: { [courseId]: progressObj }
  const fetchProgressMap = async (userId, courseIds) => {
    const pairs = await Promise.all(
      courseIds.map(async (cId) => {
        try {
          const res = await getProgressByUserAndCourse(userId, cId);
          const arr = Array.isArray(res?.data) ? res.data : [];
          const progress =
            arr[0] ?? {
              courseId: cId,
              userId: userId,
              percentageCompleted: 0,
              completed: false,
              totalModules: 0,
              completedModules: 0,
              completedModuleIds: [],
              certificateGenerated: false,
              contentId: null,
              id: null,
            };
          return [cId, progress];
        } catch (err) {
          console.log("error fetching progress:", cId, err);
          return [
            cId,
            {
              courseId: cId,
              userId: userId,
              percentageCompleted: 0,
              completed: false,
              totalModules: 0,
              completedModules: 0,
              completedModuleIds: [],
              certificateGenerated: false,
              contentId: null,
              id: null,
            },
          ];
        }
      })
    );

    return Object.fromEntries(pairs);
  };

  const fetchActiveCourses = async () => {
    try {
      if (!uId) return;
      setLoading(true);
      setErrorMsg("");

      const response = await getActiveCoursesById(uId);
      console.log("Active enrollments:", response?.data);

      // only approved enrollments
      const approvedEnrollments = (response?.data ?? []).filter(
        (enrollment) => (enrollment.status || "").toUpperCase() === "APPROVED"
      );

      // unique course ids
      const uniqueCourseIds = [...new Set(approvedEnrollments.map((e) => e.courseId))];

      // fetch progress and merge
      const progressMap = await fetchProgressMap(uId, uniqueCourseIds);

      const coursesWithMeta = (
        await Promise.all(
          approvedEnrollments.map(async (e) => {
            let courseData = e.courseDetails;
            if (!courseData) {
              try {
                const res = await getCourseById(e.courseId);
                courseData = res?.data;
              } catch (err) {
                console.log("error fetching course fallback:", e.courseId, err);
              }
            }
            if (!courseData || courseData.isDeleted) {
              return null;
            }
            const dt = new Date(e.dateEnrolled || 0);
            return {
              ...courseData,
              progress: progressMap[e.courseId] ?? null,
              _enrolledAt: e.dateEnrolled ?? null,
              _enrolledAtTs: dt.getTime() || 0,
            };
          })
        )
      )
        .filter(Boolean)
        // sort by dateEnrolled descending (most recent first)
        .sort((a, b) => b._enrolledAtTs - a._enrolledAtTs);

      if (isMounted.current) {
        setCourseDetails(coursesWithMeta);
        if (onCategoriesLoaded) {
          const cats = coursesWithMeta.map(c => c.category).filter(Boolean);
          onCategoriesLoaded(cats);
        }
      }
    } catch (error) {
      console.log("error while fetching", error);
      if (isMounted.current) setErrorMsg("Failed to load courses.");
    } finally {
      if (isMounted.current) setLoading(false);
    }
  };

  useEffect(() => {
    isMounted.current = true;
    fetchActiveCourses();
    return () => {
      isMounted.current = false;
    };
  }, [uId]);

  // Category filter first
  const categoryFiltered =
    selectedCategory === "All"
      ? courseDetails
      : courseDetails.filter(
          (course) =>
            course.category &&
            course.category.trim().toLowerCase() === selectedCategory.trim().toLowerCase()
        );

  // Search query filter
  const filteredCourses = filters.searchQuery
    ? categoryFiltered.filter((c) => {
        const q = filters.searchQuery;
        return (
          (c.title || "").toLowerCase().includes(q) ||
          (c.instructorName || "").toLowerCase().includes(q) ||
          (c.category || "").toLowerCase().includes(q)
        );
      })
    : categoryFiltered;

  const showSection = filteredCourses.length > 0 || (selectedCategory === "All" && courseDetails.length === 0);

  if (!showSection) return null;

  return (
    <div className="space-y-6">
      {!isGridView && (
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2.5 mb-5 mt-4">
          <span className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <BookOpen className="text-primary w-4 h-4" />
          </span>
          Your Active Courses
        </h2>
      )}

      {loading && <p className="text-gray-500">Loading…</p>}
      {!loading && errorMsg && <p className="text-red-600">{errorMsg}</p>}

      {!loading && !errorMsg && filteredCourses.length === 0 ? (
        <p className="text-gray-500">No active courses found</p>
      ) : isGridView ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <StudentCourseCard
              key={course.id || course.courseId}
              course={course}
              progress={course.progress}
              isVertical={true}
            />
          ))}
        </div>
      ) : (
        <div className="flex gap-6 overflow-x-auto pb-4 pt-2 no-scrollbar rounded-[24px]">
          {filteredCourses.map((course) => (
            <div
              key={course.id || course.courseId}
              className="flex-shrink-0 w-[85%] sm:w-[55%] lg:w-[45%]"
            >
              <StudentCourseCard
                course={course}
                progress={course.progress}
                isVertical={false}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default YourActiveCourses;

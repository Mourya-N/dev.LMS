import React, { useEffect, useState } from "react";
import PageHeader from "../common-components/PageHeader";
import ExploreCourseCard from "./ExploreCourseCard";
import { Compass } from "lucide-react";
import { getAllCourses, getActiveCoursesById } from "../../services/StudentService";
import { useAuth } from "../../context/AuthContext";

/* ────────────────────────────────────────────────────────────────────────────
   Duration parser — converts any duration string to months (float)
   Accepts: "4 months", "2 weeks", "1 year", "3" (bare number → months)
──────────────────────────────────────────────────────────────────────────── */
function toMonths(val) {
  if (val === null || val === undefined || val === "") return null;
  const s = String(val).toLowerCase().trim();
  const n = parseFloat(s);
  if (isNaN(n) || n <= 0) return null;
  if (s.includes("year"))  return n * 12;
  if (s.includes("week"))  return n / 4.33;
  if (s.includes("day"))   return n / 30;
  if (s.includes("hour") || s.includes("hr")) return n / (30 * 8); // rough
  // "month" or bare number → treat as months
  return n;
}

/* ────────────────────────────────────────────────────────────────────────────
   Core filter + sort engine — pure function, easy to unit-test
──────────────────────────────────────────────────────────────────────────── */
function applyFilters(courses, filters) {
  let result = [...courses];

  /* 1. Keyword search (title, instructor, category, description) */
  if (filters.searchQuery) {
    const q = filters.searchQuery;
    result = result.filter(c =>
      (c.title          || "").toLowerCase().includes(q) ||
      (c.instructorName || "").toLowerCase().includes(q) ||
      (c.category       || "").toLowerCase().includes(q) ||
      (c.description    || "").toLowerCase().includes(q)
    );
  }

  /* 2. Skill / tag keyword inside skills array or title/category */
  if (filters.skillSearch) {
    const sq = filters.skillSearch;
    result = result.filter(c => {
      const skillList = Array.isArray(c.skills) ? c.skills.join(" ").toLowerCase()
                      : typeof c.skills === "string" ? c.skills.toLowerCase()
                      : "";
      const tagList   = Array.isArray(c.tags)   ? c.tags.join(" ").toLowerCase()   : "";
      return (
        skillList.includes(sq) ||
        tagList.includes(sq)   ||
        (c.title    || "").toLowerCase().includes(sq) ||
        (c.category || "").toLowerCase().includes(sq)
      );
    });
  }

  /* 3. Price filter */
  if (filters.priceFilter !== "all") {
    result = result.filter(c => {
      const price  = parseFloat(c.price) || 0;
      // treat isFree flag OR price === 0 as free
      const isFree = c.isFree === true || c.isFree === "true" || price === 0;
      switch (filters.priceFilter) {
        case "free":      return isFree;
        case "paid":      return !isFree;
        case "under500":  return !isFree && price < 500;
        case "under2000": return !isFree && price < 2000;
        case "under5000": return !isFree && price < 5000;
        default:          return true;
      }
    });
  }

  /* 4. Level — case-insensitive multi-select
        Backend may store: "BEGINNER", "beginner", "Beginner", "all levels", etc. */
  if (filters.levelFilter && filters.levelFilter.length > 0) {
    result = result.filter(c => {
      const lvl = (c.level || c.difficulty || "").toLowerCase().trim();
      return filters.levelFilter.some(f => lvl === f.toLowerCase().trim());
    });
  }

  /* 5. Duration — compare in months */
  if (filters.durationFilter !== "any") {
    result = result.filter(c => {
      const months = toMonths(c.duration);
      if (months === null) return true; // unparseable → keep
      switch (filters.durationFilter) {
        case "1":    return months <= 1;
        case "1_3":  return months > 1  && months <= 3;
        case "3_6":  return months > 3  && months <= 6;
        case "6_12": return months > 6  && months <= 12;
        case "12":   return months > 12;
        default:     return true;
      }
    });
  }

  /* 6. Rating — compare numerically */
  if (filters.minRating > 0) {
    result = result.filter(c => {
      const r = parseFloat(c.rating) || 0;
      return r >= filters.minRating;
    });
  }

  /* 7. Feature flags — only filter when field actually exists & is false */
  if (filters.hasSubtitles) {
    result = result.filter(c =>
      c.hasSubtitles === true || c.subtitles === true || c.hasSubtitles === "true"
    );
  }
  if (filters.hasCertificate) {
    result = result.filter(c =>
      c.certificate !== false && c.hasCertificate !== false
    );
  }

  /* 8. Sort */
  switch (filters.sortBy) {
    case "newest":
      result.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      break;
    case "oldest":
      result.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
      break;
    case "az":
      result.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
      break;
    case "za":
      result.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
      break;
    case "price_asc":
      result.sort((a, b) => (parseFloat(a.price) || 0) - (parseFloat(b.price) || 0));
      break;
    case "price_desc":
      result.sort((a, b) => (parseFloat(b.price) || 0) - (parseFloat(a.price) || 0));
      break;
    case "rating":
      result.sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0));
      break;
    case "popular":
      result.sort((a, b) =>
        (parseFloat(b.reviewCount || b.enrollmentCount || b.enrolledCount || 0)) -
        (parseFloat(a.reviewCount || a.enrollmentCount || a.enrolledCount || 0))
      );
      break;
    default:
      break;
  }

  return result;
}

/* ────────────────────────────────────────────────────────────────────────────
   Component
──────────────────────────────────────────────────────────────────────────── */
function ExploreOurCourses({ selectedCategory = "All", onCategoriesLoaded, filters = {} }) {
  const { studentAuth } = useAuth();
  const [courses, setCourses]               = useState([]);
  const [enrolledCourseIds, setEnrolled]    = useState([]);
  const organizationId = studentAuth.organizationId;
  const uId            = studentAuth?.userId;

  const fetchCourses = async () => {
    try {
      const res = await getAllCourses(organizationId);
      const list = res.data || [];
      setCourses(list);
      if (onCategoriesLoaded) {
        onCategoriesLoaded(list.map(c => c.category).filter(Boolean));
      }
    } catch (err) {
      console.error("ExploreOurCourses: fetch error", err);
    }
  };

  const fetchEnrolled = async () => {
    try {
      if (!uId) return;
      const res     = await getActiveCoursesById(uId);
      const approved = (res?.data ?? []).filter(
        e => (e.status || "").toUpperCase() === "APPROVED"
      );
      setEnrolled(approved.map(e => e.courseId));
    } catch (err) {
      console.log("ExploreOurCourses: enrolled fetch error", err);
    }
  };

  useEffect(() => { fetchCourses(); fetchEnrolled(); }, [uId]);

  /* Step 1: category pill filter */
  const byCat = selectedCategory === "All"
    ? courses
    : courses.filter(c =>
        c.category &&
        c.category.trim().toLowerCase() === selectedCategory.trim().toLowerCase()
      );

  /* Step 2: all other filters + sort */
  const filtered = applyFilters(byCat, filters);

  /* Nothing to show */
  if (filtered.length === 0) {
    if (courses.length === 0) return null; // still loading or truly empty
    return (
      <div className="text-center py-16 rounded-3xl border border-dashed border-slate-200 bg-white">
        <p className="text-2xl mb-2">🔍</p>
        <p className="text-slate-600 font-semibold text-sm">No courses match your filters.</p>
        <p className="text-slate-400 text-xs mt-1">Try adjusting your search query or filters.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2.5 mt-4">
        <span className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Compass className="text-primary w-4 h-4" />
        </span>
        Explore Our Courses
        {filtered.length !== courses.length && (
          <span className="text-sm font-normal text-slate-400 ml-1">
            ({filtered.length} of {courses.length})
          </span>
        )}
      </h2>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((course, idx) => (
          <ExploreCourseCard
            key={course.id ?? idx}
            id={course.id}
            title={course.title}
            image={course.thumbnailUrl}
            price={course.price}
            enrolled={enrolledCourseIds.includes(course.id)}
            isFree={course.isFree}
            level={course.level}
            duration={course.duration}
            rating={course.rating}
            reviewCount={course.reviewCount}
            instructorName={course.instructorName}
          />
        ))}
      </div>
    </div>
  );
}

export default ExploreOurCourses;

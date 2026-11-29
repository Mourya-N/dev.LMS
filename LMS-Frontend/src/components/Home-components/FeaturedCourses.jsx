import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Star, BookOpen } from "lucide-react";
import left from "../../assets/leftArrow.svg";
import right from "../../assets/rightArrow.svg";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=60";

/* ── Skeleton card shown while loading ── */
const SkeletonCard = () => (
  <div className="min-w-[300px] sm:min-w-[320px] max-w-[340px] flex-shrink-0 border border-slate-200 rounded-[20px] bg-white shadow-sm overflow-hidden animate-pulse">
    <div className="h-[190px] bg-slate-100" />
    <div className="p-5 space-y-3">
      <div className="h-3 bg-slate-100 rounded-full w-1/3" />
      <div className="h-4 bg-slate-100 rounded-full w-3/4" />
      <div className="h-3 bg-slate-100 rounded-full w-full" />
      <div className="h-3 bg-slate-100 rounded-full w-2/3" />
      <div className="h-3 bg-slate-100 rounded-full w-1/4" />
    </div>
  </div>
);

/* ── Individual course card ── */
const CourseCard = ({ course, onNavigate }) => {
  const hasRating = course.rating != null && course.rating > 0;
  const displayRating = hasRating ? Number(course.rating).toFixed(1) : null;

  const priceLabel = course.isFree || !course.price ? "Free" : "Paid";

  // Build metadata dots: level • "Certificate" • duration
  const metaParts = [
    course.level,
    course.duration ? course.duration : null,
  ].filter(Boolean);

  return (
    <div
      onClick={onNavigate}
      className="min-w-[300px] sm:min-w-[320px] max-w-[340px] flex-shrink-0 bg-white border border-slate-200 rounded-[20px] shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col overflow-hidden"
    >
      {/* ── Thumbnail ── */}
      <div className="relative overflow-hidden rounded-t-[20px]">
        <img
          src={course.thumbnailUrl || FALLBACK_IMAGE}
          alt={course.title}
          className="w-full h-[190px] object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = FALLBACK_IMAGE;
          }}
        />
        {/* Top-right pill badges (Online + Free/Paid) */}
        <div className="absolute top-3 right-3 flex gap-1.5">
          <span className="bg-white/95 backdrop-blur-sm text-slate-700 text-[11px] font-semibold px-3 py-1 rounded-full shadow-sm">
            Online
          </span>
          <span className="bg-white/95 backdrop-blur-sm text-slate-700 text-[11px] font-semibold px-3 py-1 rounded-full shadow-sm">
            {priceLabel}
          </span>
        </div>
      </div>

      {/* ── Card body ── */}
      <div className="p-5 flex flex-col gap-3 flex-1">

        {/* Category row: book icon + category name */}
        {course.category && (
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <BookOpen className="w-3.5 h-3.5 text-primary" />
            </span>
            <span className="text-sm font-semibold text-slate-600">
              {course.category}
            </span>
          </div>
        )}

        {/* Title */}
        <h3 className="text-[17px] font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-primary transition-colors duration-200">
          {course.title}
        </h3>

        {/* Skills you'll gain */}
        {course.description && (
          <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
            <span className="font-semibold text-slate-700">Skills you'll gain: </span>
            {course.description}
          </p>
        )}

        {/* Star rating — always shown */}
        <div className="flex items-center gap-1.5">
          <Star
            className={`w-4 h-4 ${
              hasRating
                ? "text-amber-400 fill-amber-400"
                : "text-slate-300 fill-slate-100"
            }`}
          />
          {hasRating ? (
            <span className="text-sm font-bold text-slate-900">{displayRating}</span>
          ) : (
            <span className="text-xs font-semibold text-slate-400 tracking-wide">New</span>
          )}
        </div>

        {/* Metadata row: level • Professional Certificate • duration */}
        {metaParts.length > 0 && (
          <p className="text-sm text-slate-500 leading-relaxed">
            {metaParts.map((part, i) => (
              <span key={i}>
                {i > 0 && <span className="mx-1.5 text-slate-300">•</span>}
                {part}
              </span>
            ))}
            {metaParts.length > 0 && (
              <><span className="mx-1.5 text-slate-300">•</span>Professional Certificate</>
            )}
          </p>
        )}
      </div>
    </div>
  );
};

/* ── Main component ── */
const FeaturedCourses = () => {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState(["All"]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleScroll = (direction) => {
    const { current } = scrollRef;
    if (!current) return;
    if (direction === "left") current.scrollBy({ left: -300, behavior: "smooth" });
    else current.scrollBy({ left: 300, behavior: "smooth" });
  };

  useEffect(() => {
    const fetchPublishedCourses = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/api/courses/all", {
          withCredentials: true,
        });
        const rawData = Array.isArray(res.data) ? res.data : [];

        // ── Exclude private courses and cloned courses from the landing page
        const data = rawData.filter(
          (c) =>
            (c.visibility || "").toUpperCase() !== "PRIVATE" &&
            !c.isCloned
        );

        setCourses(data);

        // Build unique category list from the filtered courses
        const cats = [
          "All",
          ...Array.from(
            new Set(data.map((c) => c.category).filter(Boolean))
          ),
        ];
        setCategories(cats);
      } catch (err) {
        console.error("Failed to fetch published courses:", err);
        setError("Unable to load courses right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchPublishedCourses();
  }, []);

  const filteredCourses =
    selectedCategory === "All"
      ? courses
      : courses.filter(
          (c) =>
            c.category &&
            c.category.trim().toLowerCase() ===
              selectedCategory.trim().toLowerCase()
        );

  return (
    <section className="bg-transparent px-6 sm:px-12 lg:px-20 py-20 font-inter">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-3 tracking-tight">
          Featured Courses
        </h2>
        <p className="text-slate-500 mb-8 max-w-2xl text-sm sm:text-base leading-relaxed font-medium">
          Handpicked from our partner organizations — real-world skills taught
          by industry leaders and expert educators.
        </p>

        {/* Category Filter Pills */}
        {categories.length > 1 && (
          <div className="overflow-x-auto no-scrollbar mb-6">
            <div className="flex gap-3 pb-2 whitespace-nowrap">
              {categories.map((category) => (
                <button
                  key={category}
                  className={`cursor-pointer px-4 py-2 rounded-full text-xs font-semibold transition-all duration-300 border ${
                    selectedCategory === category
                      ? "bg-primary text-white border-primary shadow-sm"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        )}

        <hr className="border-slate-150 mb-8" />

        {/* Error state */}
        {error && (
          <div className="text-center py-10 text-slate-500 text-sm">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading && !error && (
          <div className="flex gap-6 overflow-hidden pb-4">
            {[...Array(5)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredCourses.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/5 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-primary/60" />
            </div>
            <p className="text-slate-500 text-sm font-medium">
              No courses available
              {selectedCategory !== "All"
                ? ` in "${selectedCategory}"`
                : " at the moment"}
              .
            </p>
          </div>
        )}

        {/* Carousel */}
        {!loading && !error && filteredCourses.length > 0 && (
          <div className="relative">
            {/* Left arrow */}
            <button
              className="absolute left-[-20px] top-1/2 -translate-y-1/2 z-10 hidden xl:flex w-10 h-10 items-center justify-center rounded-full bg-white border border-slate-200 shadow-sm text-slate-700 hover:text-primary hover:border-primary/30 transition-all duration-200 cursor-pointer"
              onClick={() => handleScroll("left")}
              aria-label="Scroll left"
            >
              <img src={left} alt="left arrow" className="w-5 h-5" />
            </button>

            {/* Scrollable cards */}
            <div
              ref={scrollRef}
              className="flex gap-6 overflow-x-auto scroll-smooth pb-4 no-scrollbar"
            >
              {filteredCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onNavigate={() => navigate("/login/student")}
                />
              ))}
            </div>

            {/* Right arrow */}
            <button
              className="absolute right-[-20px] top-1/2 -translate-y-1/2 z-10 hidden xl:flex w-10 h-10 items-center justify-center rounded-full bg-white border border-slate-200 shadow-sm text-slate-700 hover:text-primary hover:border-primary/30 transition-all duration-200 cursor-pointer"
              onClick={() => handleScroll("right")}
              aria-label="Scroll right"
            >
              <img src={right} alt="right arrow" className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedCourses;

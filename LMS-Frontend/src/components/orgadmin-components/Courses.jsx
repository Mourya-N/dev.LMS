import React, { useEffect, useState } from "react";
import PageHeader from "../common-components/PageHeader";
import { BookOpen, Copy, Search, LayoutGrid, List, Plus } from "lucide-react";
import CourseCard from "./CourseCard";
import { Link } from "react-router-dom";
import { getAllCourses } from "../../services/OrgAdminService";
import { useAuth } from "../../context/AuthContext";

function Courses() {
  const { auth } = useAuth();
  const { organizationId } = auth;

  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("bento"); // "bento" | "list"
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCourses();
  }, []);

  const getCourses = () => {
    setLoading(true);
    getAllCourses(organizationId)
      .then((response) => {
        setCourses(response.data);
      })
      .catch((error) => {
        console.error(error);
      })
      .finally(() => setLoading(false));
  };

  const filtered = courses.filter((course) =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Courses"
        subtitle="Manage and monitor all your organization's courses"
        icon={BookOpen}
        extra={
          <div className="flex gap-3">
            <Link to="/orgadmin/courses/clone">
              <button className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-primary bg-primary/5 hover:bg-primary/10 border border-primary/20 rounded-[32px] transition cursor-pointer">
                <Copy className="w-4 h-4" />
                Clone
              </button>
            </Link>
            <Link to="/orgadmin/courses/addcourse">
              <button className="brand-btn-primary px-4 py-2.5 flex items-center gap-2 text-sm">
                <Plus className="w-4 h-4" />
                Add Course
              </button>
            </Link>
          </div>
        }
      />

      {/* Search + View Toggle strip */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-7">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search courses by title..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-[32px] bg-white focus:outline-none focus:border-primary/40 focus:ring-1 focus:ring-primary/20 transition shadow-sm"
          />
        </div>

        {/* Total badge */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-gray-400 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl">
            {filtered.length} {filtered.length === 1 ? "course" : "courses"}
          </span>
          {/* View mode toggle */}
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setViewMode("bento")}
              className={"p-2 rounded-xl transition cursor-pointer " + (viewMode === "bento" ? "bg-white shadow-sm text-primary" : "text-slate-400 hover:text-slate-600")}
              title="Bento grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={"p-2 rounded-xl transition cursor-pointer " + (viewMode === "list" ? "bg-white shadow-sm text-primary" : "text-slate-400 hover:text-slate-600")}
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bento-card animate-pulse bg-gray-50/70 h-[260px] rounded-[24px]" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && filtered.length === 0 && (
        <div className="bento-card flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/5 flex items-center justify-center">
            <BookOpen className="w-8 h-8 text-violet-300" />
          </div>
          <div className="text-center">
            <p className="font-bold text-gray-700 text-lg">No courses found</p>
            <p className="text-sm text-gray-400 mt-1">
              {searchTerm ? "Try a different search term." : "Add your first course to get started."}
            </p>
          </div>
          <Link to="/orgadmin/courses/addcourse">
            <button className="brand-btn-primary px-5 py-2.5 text-sm flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add Course
            </button>
          </Link>
        </div>
      )}

      {/* ── GRID VIEW (3 per row) ── */}
      {!loading && filtered.length > 0 && viewMode === "bento" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => (
            <CourseCard
              key={course.id}
              id={course.id}
              image={course.thumbnailUrl}
              title={course.title}
              subtitle={course.subtitle}
            />
          ))}
        </div>
      )}


      {/* ── LIST VIEW ── */}
      {!loading && filtered.length > 0 && viewMode === "list" && (
        <div className="bento-card overflow-hidden">
          <div className="divide-y divide-gray-50">
            {filtered.map((course) => (
              <Link key={course.id} to={`/orgadmin/courses/${course.id}`}>
                <div className="flex items-center gap-4 p-4 hover:bg-primary/5 transition-colors group cursor-pointer">
                  {course.thumbnailUrl ? (
                    <img src={course.thumbnailUrl} alt={course.title} className="w-14 h-10 object-cover rounded-xl shrink-0" />
                  ) : (
                    <div className="w-14 h-10 rounded-xl bg-primary/5 flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4 text-violet-300" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-800 line-clamp-1 group-hover:text-primary transition-colors">{course.title}</p>
                    <p className="text-xs text-gray-400 line-clamp-1">{course.subtitle}</p>
                  </div>
                  <span className="text-xs font-semibold text-primary group-hover:translate-x-0.5 transition-transform">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Courses;

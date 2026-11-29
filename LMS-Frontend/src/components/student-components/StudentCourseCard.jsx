import React from "react";
import { useNavigate } from "react-router-dom";
import { Play, CheckCircle2, BookOpen, Clock } from "lucide-react";

function StudentCourseCard({ course, progress, isVertical = false }) {
  const navigate = useNavigate();
  const percentage = Math.round(progress?.percentageCompleted ?? 0);
  const courseId = course.id || course.courseId;
  const isCompleted = percentage >= 100;

  const thumbnail =
    course.thumbnailUrl ||
    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=60";

  const handleNavigate = (e) => {
    e?.stopPropagation();
    navigate(`/student/courses/${courseId}/curriculam`);
  };

  /* ── progress colour ─────────────────────────────────────── */
  const progressColour =
    isCompleted
      ? "bg-emerald-500"
      : percentage >= 50
      ? "bg-primary"
      : percentage > 0
      ? "bg-amber-400"
      : "bg-slate-200";

  if (isVertical) {
    return (
      <div
        onClick={handleNavigate}
        className="group relative flex flex-col bg-white rounded-[24px] border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden cursor-pointer h-full"
      >
        {/* Thumbnail */}
        <div className="relative h-44 overflow-hidden">
          <img
            src={thumbnail}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

          {/* Status badge */}
          <span
            className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full backdrop-blur-sm border ${
              isCompleted
                ? "bg-emerald-500/90 text-white border-emerald-400/50"
                : percentage > 0
                ? "bg-primary/90 text-white border-primary/40"
                : "bg-slate-800/80 text-slate-200 border-slate-600/40"
            }`}
          >
            {isCompleted ? "Completed" : percentage > 0 ? "In Progress" : "Not Started"}
          </span>

          {/* Play overlay button */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
              <Play className="w-5 h-5 text-white fill-white ml-0.5" />
            </div>
          </div>

          {/* Progress % badge bottom-right */}
          <span className="absolute bottom-3 right-3 text-xs font-bold text-white bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full">
            {percentage}%
          </span>
        </div>

        {/* Content */}
        <div className="flex flex-col flex-1 p-4 gap-3">
          {/* Category tag */}
          {course.category && (
            <span className="self-start text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/8 px-2 py-0.5 rounded-md border border-primary/15">
              {course.category}
            </span>
          )}

          {/* Title */}
          <h3 className="text-sm font-bold text-slate-800 leading-snug line-clamp-2 group-hover:text-primary transition-colors duration-200 flex-1">
            {course.title}
          </h3>

          {/* Meta row */}
          <div className="flex items-center gap-3 text-[11px] text-slate-400 font-medium">
            {course.duration && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {course.duration}
              </span>
            )}
            {course.instructorName && (
              <span className="flex items-center gap-1 truncate">
                <BookOpen className="w-3 h-3 shrink-0" />
                <span className="truncate">{course.instructorName}</span>
              </span>
            )}
          </div>

          {/* Progress bar + button */}
          <div className="flex items-center gap-2 mt-auto pt-3 border-t border-slate-100">
            {/* Progress track */}
            <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${progressColour}`}
                style={{ width: `${percentage}%` }}
              />
            </div>

            {/* Continue / Start button */}
            <button
              onClick={handleNavigate}
              className={`shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all active:scale-95 cursor-pointer shadow-sm ${
                isCompleted
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                  : "bg-primary text-white hover:bg-primary/90"
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-3 h-3" />
                  Review
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-white" />
                  {percentage > 0 ? "Continue" : "Start"}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── Horizontal card (used in StudentCourses carousel) ─────── */
  return (
    <div
      onClick={handleNavigate}
      className="group relative flex gap-4 bg-white rounded-[20px] border border-slate-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 p-3 cursor-pointer w-full"
    >
      {/* Thumbnail */}
      <div className="relative w-28 h-24 shrink-0 rounded-[14px] overflow-hidden">
        <img
          src={thumbnail}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <span className="absolute bottom-1.5 left-1.5 text-[9px] font-bold text-white bg-black/40 backdrop-blur-sm px-1.5 py-0.5 rounded-full">
          {percentage}%
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col gap-1.5 py-0.5">
        {course.category && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
            {course.category}
          </span>
        )}
        <h3 className="text-sm font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-primary transition-colors">
          {course.title}
        </h3>

        {/* Progress */}
        <div className="flex items-center gap-2 mt-auto">
          <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${progressColour}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
          <button
            onClick={handleNavigate}
            className="shrink-0 flex items-center gap-1 px-3 py-1 rounded-lg bg-primary text-white text-[11px] font-semibold hover:bg-primary/90 transition-all active:scale-95 cursor-pointer"
          >
            <Play className="w-2.5 h-2.5 fill-white" />
            {percentage > 0 ? "Continue" : "Start"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default StudentCourseCard;

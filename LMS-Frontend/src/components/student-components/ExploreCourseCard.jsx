import React from "react";
import { useNavigate } from "react-router-dom";
import { Star } from "lucide-react";

function ExploreCourseCard({
  image,
  title,
  price,
  id,
  enrolled,
  isFree,
  level,
  duration,
  rating,
  reviewCount,
  instructorName,
}) {
  const navigate = useNavigate();

  // fallbacks
  const displayRating = rating !== undefined && rating !== null ? Number(rating).toFixed(1) : "5.0";
  const displayReviewCount = reviewCount !== undefined && reviewCount !== null ? reviewCount : 0;
  const displayLevel = level || "Beginner";
  const displayDuration = duration || "Self-paced";
  const displayInstructor = instructorName || "Expert Instructor";
  const displayImage = image || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=60";

  return (
    <div
      onClick={() => navigate(`/student/courses/${id}`)}
      className="bento-card bento-animate delay-150 overflow-hidden cursor-pointer flex flex-col h-full bg-white transition-all duration-300"
    >
      {/* Top Banner / Image with Paid/Free badge overlay */}
      <div className="relative overflow-hidden">
        <img
          src={displayImage}
          alt={title}
          className="w-full h-48 object-cover rounded-t-[32px] hover:scale-105 transition-transform duration-500"
        />
        <span
          className={`absolute top-3 right-3 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shadow-md border backdrop-blur-md ${
            isFree
              ? "bg-emerald-500/90 text-white border-emerald-400"
              : "bg-primary/90 text-white border-primary/45"
          }`}
        >
          {isFree ? "Free" : "Paid"}
        </span>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col justify-between flex-1 space-y-4">
        <div className="space-y-2">
          {/* Level & Duration Row */}
          <div className="flex items-center gap-2 text-[10px] md:text-xs">
            <span className="font-bold tracking-wider uppercase text-primary bg-primary/5 px-2.5 py-0.5 rounded-md">
              {displayLevel}
            </span>
            <span className="text-gray-300 font-bold">•</span>
            <span className="font-semibold text-slate-500 underline decoration-primary decoration-2 underline-offset-4">
              {displayDuration}
            </span>
          </div>

          {/* Title */}
          <h2 className="text-base font-bold text-slate-800 leading-snug line-clamp-2 hover:text-primary transition-colors duration-200">
            {title}
          </h2>

          {/* Instructor Name */}
          <p className="text-xs text-slate-500 font-medium">
            By <span className="font-semibold">{displayInstructor}</span>
          </p>

          {/* Rating Star & Review Count */}
          <div className="flex items-center gap-1.5 pt-1">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="text-xs font-bold text-slate-800">{displayRating}</span>
            <span className="text-xs font-medium text-slate-400">
              ({displayReviewCount} {displayReviewCount === 1 ? "review" : "reviews"})
            </span>
          </div>
        </div>

        {/* Footer info */}
        <div className="flex justify-between items-center pt-3.5 border-t border-slate-100">
          <p className="text-base font-bold text-slate-800 uppercase tracking-tight">
            {price === 0 || !price || isFree ? "Free" : `₹${price}`}
          </p>

          {/* Enrollment Status */}
          {enrolled ? (
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full shadow-sm">
              Enrolled
            </span>
          ) : (
            <span className="brand-btn-primary px-3.5 py-1 text-[10px]">
              View Details
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default ExploreCourseCard;

import React from "react";
import { Star } from "lucide-react";
import { useNavigate } from "react-router-dom";

function RelatedCourseCard({ course }) {
  const navigate = useNavigate();

  if (!course) return null;

  const handleClick = () => {
    navigate(`/student/courses/${course.id}`);
  };

  return (
    <div 
      onClick={handleClick}
      className="flex items-center bg-white rounded-2xl p-2.5 border border-slate-100 shadow-sm hover:shadow-md hover:border-purple-100 transition-all duration-200 cursor-pointer overflow-hidden select-none"
    >
      {/* Left - Image */}
      <div className="w-24 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-slate-100">
        <img
          src={course.thumbnailUrl || "/placeholder.png"}
          alt={course.title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Right - Content */}
      <div className="ml-3 flex-1 flex flex-col justify-between min-w-0">
        <div>
          {/* Title */}
          <h3 className="font-semibold text-gray-900 text-xs line-clamp-1 leading-snug">
            {course.title}
          </h3>
          {/* Category & Level */}
          <p className="text-[10px] text-gray-500 mt-0.5 capitalize truncate">
            {course.category} • {course.level || "All Levels"}
          </p>
        </div>

        {/* Rating & Price */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-0.5">
            <Star size={12} className="fill-amber-400 text-amber-400" />
            <span className="text-[10px] font-bold text-gray-800">5.0</span>
          </div>
          <span className="text-xs font-bold text-primary">
            {course.isFree ? "Free" : `₹${course.price}`}
          </span>
        </div>
      </div>
    </div>
  );
}

export default RelatedCourseCard;

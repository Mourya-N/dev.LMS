import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, BookOpen } from "lucide-react";

function CourseCard({ image, title, subtitle, id, featured = false }) {
  const navigate = useNavigate();

  if (featured) {
    return (
      <div
        onClick={() => navigate(`/orgadmin/courses/${id}`)}
        className="bento-card bento-animate cursor-pointer group relative overflow-hidden col-span-full md:col-span-7"
        style={{ minHeight: "220px" }}
      >
        {image ? (
          <img
            src={image}
            alt={title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600 to-indigo-700" />
        )}
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
        {/* Badge */}
        <div className="absolute top-4 left-4">
          <span className="text-[10px] font-bold uppercase tracking-widest bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 rounded-full border border-white/20">
            Featured
          </span>
        </div>
        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <h2 className="text-xl font-bold text-white line-clamp-1 mb-1">{title}</h2>
          <p className="text-sm text-white/70 line-clamp-2 leading-relaxed">{subtitle}</p>
        </div>
        {/* Arrow */}
        <div className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20 group-hover:bg-white/25 transition">
          <ArrowUpRight className="w-4 h-4 text-white" />
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => navigate(`/orgadmin/courses/${id}`)}
      className="bento-card bento-animate cursor-pointer group flex flex-col"
    >
      {/* Thumbnail */}
      <div className="relative w-full overflow-hidden rounded-t-[1.15rem]" style={{ height: "160px" }}>
        {image ? (
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center">
            <BookOpen className="w-10 h-10 text-violet-300" />
          </div>
        )}
        {/* Arrow hover badge */}
        <div className="absolute top-3 right-3 w-8 h-8 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
          <ArrowUpRight className="w-3.5 h-3.5 text-primary" />
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h2 className="text-sm font-bold text-gray-900 line-clamp-1 mb-1 group-hover:text-primary transition-colors">
          {title}
        </h2>
        <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed flex-1">{subtitle}</p>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
          <span className="text-[10px] font-bold text-violet-500 bg-primary/5 px-2 py-0.5 rounded-full">
            Course
          </span>
          <span className="text-[10px] text-gray-400 font-medium group-hover:text-violet-500 transition-colors">
            View details →
          </span>
        </div>
      </div>
    </div>
  );
}

export default CourseCard;

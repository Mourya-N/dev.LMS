import React from "react";
import { toast } from "react-toastify";
import { publishCourse, unpublishCourse } from "../../services/OrgAdminService";
import { useParams } from "react-router-dom";
import { Globe, Tag, Eye, ShieldAlert, User, Layers } from "lucide-react";

function CourseDetails({ course, fetchCourse }) {
  const { cId } = useParams();

  const handleTogglePublish = async () => {
    try {
      if (course.isPublished) {
        await unpublishCourse(cId);
        toast.success("Course Unpublished");
      } else {
        await publishCourse(cId);
        toast.success("Course Published");
      }
      fetchCourse();
    } catch (error) {
      toast.error("Failed to toggle publish state");
      console.error("Publish toggle error:", error);
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
        <span className="w-1.5 h-5 bg-primary/90 rounded-full" />
        Course Details
      </h3>
      
      <div className="space-y-4 text-sm">
        {/* Language */}
        <div className="flex items-center justify-between py-3 border-b border-slate-100">
          <span className="flex items-center gap-2 font-semibold text-slate-500">
            <Globe className="w-4 h-4 text-slate-400" />
            Language
          </span>
          <span className="font-bold text-slate-800">{course.language || "English"}</span>
        </div>

        {/* Category */}
        <div className="flex items-center justify-between py-3 border-b border-slate-100">
          <span className="flex items-center gap-2 font-semibold text-slate-500">
            <Layers className="w-4 h-4 text-slate-400" />
            Category
          </span>
          <span className="font-bold text-slate-800">{course.category || "General"}</span>
        </div>

        {/* Visibility */}
        <div className="flex items-center justify-between py-3 border-b border-slate-100">
          <span className="flex items-center gap-2 font-semibold text-slate-500">
            <Eye className="w-4 h-4 text-slate-400" />
            Visibility
          </span>
          <span className="font-bold text-slate-800">{course.visibility || "Public"}</span>
        </div>

        {/* Access type */}
        <div className="flex items-center justify-between py-3 border-b border-slate-100">
          <span className="flex items-center gap-2 font-semibold text-slate-500">
            <Tag className="w-4 h-4 text-slate-400" />
            Access
          </span>
          <span className={`font-bold ${course.isFree ? "text-emerald-600" : "text-indigo-600"}`}>
            {course.isFree ? "Free" : "Paid"}
          </span>
        </div>

        {/* Created By */}
        <div className="flex flex-col py-3 border-b border-slate-100 gap-1">
          <span className="flex items-center gap-2 font-semibold text-slate-500">
            <User className="w-4 h-4 text-slate-400" />
            Creator ID
          </span>
          <span className="text-xs font-mono text-slate-650 break-all">{course.createdByAdminId}</span>
        </div>

        {/* Publish Action Row */}
        <div className="flex items-center justify-between py-3">
          <span className="flex items-center gap-2 font-semibold text-slate-500">
            <ShieldAlert className="w-4 h-4 text-slate-400" />
            Status
          </span>
          
          <button
            onClick={handleTogglePublish}
            className={`px-4 py-1.5 rounded-full cursor-pointer text-xs font-bold transition shadow-sm
              ${
                course.isPublished
                  ? "bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200/50"
                  : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200/50"
              }
            `}
          >
            {course.isPublished ? "Unpublish" : "Publish"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default CourseDetails;

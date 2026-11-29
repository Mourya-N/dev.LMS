import React from "react";
import MaangContentCard from "./MaangContentCard";
import { FolderOpen } from "lucide-react";

const MaangSectionCard = ({
  section,
  contents,
  onDeleteSection,
  onTogglePublish,
  onAddContent,
  onDeleteContent,
  onTogglePublishContent,
}) => {
  return (
    <div className="bg-white rounded-[32px] border border-slate-205 p-6 md:p-8 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-300 group">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div className="flex items-start gap-4 flex-1">
          <div className="p-3 bg-primary/5 text-primary rounded-xl group-hover:bg-primary group-hover:text-white transition-colors duration-300 mt-1 border border-primary/10">
            <FolderOpen className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-slate-800 mb-1">{section.title}</h2>
            <p className="text-slate-500 leading-relaxed text-xs font-semibold">{section.description}</p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap items-center">
          <button
            className="brand-btn-primary px-4 py-2 text-xs border-0 cursor-pointer"
            onClick={() => onAddContent(section.id)}
          >
            + Add Content
          </button>
          <button
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all border cursor-pointer ${
              section.isPublished
                ? "bg-amber-50 text-amber-700 border-amber-100"
                : "bg-emerald-50 text-emerald-700 border-emerald-100"
            }`}
            onClick={() => onTogglePublish(section)}
          >
            {section.isPublished ? "Unpublish" : "Publish"}
          </button>
          <button
            className="px-4 py-2 text-xs font-bold rounded-xl border border-red-200 text-red-500 hover:bg-red-50 transition-all cursor-pointer bg-transparent"
            onClick={() => onDeleteSection(section.id)}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="mt-8 border-t border-slate-100 pt-6">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 pl-1">
          Study Materials ({contents.length})
        </h3>
        {contents.length === 0 ? (
          <div className="text-center py-6 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            <p className="text-slate-500 text-xs font-semibold">No contents available for this section yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {contents.map((content) => (
              <MaangContentCard
                key={content.id}
                content={content}
                onDeleteContent={onDeleteContent}
                onTogglePublishContent={onTogglePublishContent}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MaangSectionCard;

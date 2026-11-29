import React from "react";
import { 
  Edit3, 
  Trash2, 
  Eye, 
  EyeOff, 
  Plus, 
  BookOpen, 
  GripVertical, 
  ExternalLink,
  PlaySquare,
  FileText
} from "lucide-react";

const SectionCard = ({
  section,
  contents,
  index,
  onDeleteSection,
  onTogglePublish,
  onAddContent,
  onDeleteContent,
  onTogglePublishContent,
  onManageAssignment,
  onEditContent,
  onEditSection,
  // Section Drag & Drop Props
  onSectionDragStart,
  onSectionDragOver,
  onSectionDrop,
  // Content Drag & Drop Props
  onContentDragStart,
  onContentDragOver,
  onContentDrop,
}) => {
  return (
    <div 
      draggable
      onDragStart={(e) => onSectionDragStart(e, index)}
      onDragOver={onSectionDragOver}
      onDrop={(e) => onSectionDrop(e, index)}
      className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm hover:shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] transition-all duration-300 group/section"
    >
      {/* Section Header */}
      <div className="flex justify-between items-start pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          {/* Section Drag Handle */}
          <div className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-500 transition-colors p-1">
            <GripVertical className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800 tracking-tight flex items-center gap-2">
              {section.title}
              {!section.isPublished && (
                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-100/50 uppercase tracking-wider">
                  Draft
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-xl">{section.description || "No description provided."}</p>
          </div>
        </div>

        {/* Section Actions (Hover only, elegant icon buttons) */}
        <div className="opacity-0 group-hover/section:opacity-100 transition-opacity duration-200 flex items-center gap-1 bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
          <button
            title="Add Content"
            className="p-1.5 text-slate-600 hover:text-primary hover:bg-primary/5 rounded-xl transition-colors cursor-pointer"
            onClick={() => onAddContent(section.id)}
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            title="Edit Section"
            className="p-1.5 text-slate-600 hover:text-primary hover:bg-primary/5 rounded-xl transition-colors cursor-pointer"
            onClick={() => onEditSection(section)}
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            title={section.isPublished ? "Unpublish Section" : "Publish Section"}
            className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
              section.isPublished 
                ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50" 
                : "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
            }`}
            onClick={() => onTogglePublish(section)}
          >
            {section.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <div className="w-px h-4 bg-slate-200 mx-1" />
          <button
            title="Delete Section"
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
            onClick={() => {
              if (confirm("Are you sure you want to delete this section and all its contents?")) {
                onDeleteSection(section.id);
              }
            }}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Contents List */}
      <div className="mt-4 space-y-2">
        {contents.length === 0 ? (
          <div className="text-center py-6 border border-dashed border-slate-200 rounded-[20px] bg-slate-50/50">
            <p className="text-xs text-slate-400 font-semibold">No contents added yet. Click the + button to add lessons or videos.</p>
          </div>
        ) : (
          contents.map((content, cIdx) => (
            <div
              key={content.id}
              draggable
              onDragStart={(e) => onContentDragStart(e, section.id, cIdx)}
              onDragOver={onContentDragOver}
              onDrop={(e) => onContentDrop(e, section.id, cIdx)}
              className="group/content flex justify-between items-center bg-white p-3 rounded-2xl border border-slate-100 hover:border-primary/20 hover:shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] transition-all duration-200"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* Content Drag Handle */}
                <div className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-400 p-1">
                  <GripVertical className="w-4 h-4" />
                </div>

                {/* Content Thumbnail / Icon */}
                <div className="shrink-0 relative">
                  {content.thumbnailUrl ? (
                    <img 
                      className="w-18 h-11 object-cover rounded-xl border border-slate-100 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)]" 
                      src={content.thumbnailUrl} 
                      alt={content.title} 
                    />
                  ) : (
                    <div className="w-18 h-11 rounded-xl bg-primary/5 flex items-center justify-center text-primary border border-primary/10">
                      {content.contentType === "RECORDED" ? <PlaySquare className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                    </div>
                  )}
                </div>

                {/* Content Info */}
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-800 text-sm truncate flex items-center gap-2">
                    {content.title}
                    {!content.isPublished && (
                      <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100/50">
                        Draft
                      </span>
                    )}
                  </h3>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-primary bg-primary/5 border border-primary/10 px-2 py-0.5 rounded">
                      {content.contentType}
                    </span>
                    {content.duration && (
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        {content.duration} mins
                      </span>
                    )}
                    {content.videoUrl && (
                      <a
                        href={content.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
                      >
                        Preview <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Content Actions (Hover only, elegant icons) */}
              <div className="opacity-0 group-hover/content:opacity-100 transition-opacity duration-200 flex items-center gap-1 bg-slate-50/80 p-1 rounded-xl border border-slate-200">
                <button
                  title="Manage Assignment"
                  className="p-1.5 text-slate-600 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors cursor-pointer"
                  onClick={() => onManageAssignment(content)}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                </button>
                <button
                  title="Update Content"
                  className="p-1.5 text-slate-600 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors cursor-pointer"
                  onClick={() => onEditContent(content)}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  title={content.isPublished ? "Unpublish Content" : "Publish Content"}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    content.isPublished 
                      ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50" 
                      : "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                  }`}
                  onClick={() => onTogglePublishContent(content)}
                >
                  {content.isPublished ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <div className="w-px h-3.5 bg-slate-200 mx-0.5" />
                <button
                  title="Delete Content"
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  onClick={() => {
                    if (confirm("Are you sure you want to delete this content?")) {
                      onDeleteContent(content.id);
                    }
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SectionCard;

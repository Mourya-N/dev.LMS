import React from "react";
import { Eye, Check } from "lucide-react";

const TEMPLATES = [
  {
    id: "classic",
    name: "Classic",
    description: "Traditional single-column layout",
    colors: ["#F9FAFB", "#374151", "#D1D5DB"],
    preview: (
      <div className="w-full h-full bg-white p-3 flex flex-col gap-1.5">
        <div className="text-center border-b border-gray-200 pb-2">
          <div className="h-2.5 w-20 bg-gray-800 rounded mx-auto"></div>
          <div className="h-1.5 w-28 bg-gray-300 rounded mx-auto mt-1"></div>
        </div>
        <div className="h-1.5 w-full bg-gray-100 rounded mt-1"></div>
        <div className="h-1.5 w-full bg-gray-100 rounded"></div>
        <div className="mt-1">
          <div className="h-1.5 w-16 bg-gray-400 rounded mb-1"></div>
          <div className="h-1 w-full bg-gray-100 rounded"></div>
          <div className="h-1 w-3/4 bg-gray-100 rounded mt-0.5"></div>
        </div>
        <div className="mt-1">
          <div className="h-1.5 w-12 bg-gray-400 rounded mb-1"></div>
          <div className="h-1 w-full bg-gray-100 rounded"></div>
        </div>
      </div>
    ),
  },
  {
    id: "modern",
    name: "Modern",
    description: "Two-column with dark sidebar",
    colors: ["#2D3748", "#9D5CFF", "#FFFFFF"],
    preview: (
      <div className="w-full h-full flex">
        <div className="w-[35%] bg-[#2D3748] p-2 flex flex-col items-center gap-1.5">
          <div className="w-6 h-6 rounded-full bg-primary"></div>
          <div className="h-1.5 w-12 bg-white/30 rounded"></div>
          <div className="h-1 w-10 bg-white/20 rounded mt-1"></div>
          <div className="h-1 w-10 bg-white/20 rounded"></div>
          <div className="h-1 w-10 bg-white/20 rounded"></div>
        </div>
        <div className="w-[65%] bg-white p-2">
          <div className="h-1.5 w-14 bg-primary rounded mb-1.5"></div>
          <div className="h-1 w-full bg-gray-100 rounded"></div>
          <div className="h-1 w-3/4 bg-gray-100 rounded mt-0.5"></div>
          <div className="h-1.5 w-14 bg-primary rounded mt-2 mb-1"></div>
          <div className="h-1 w-full bg-gray-100 rounded"></div>
          <div className="h-1 w-2/3 bg-gray-100 rounded mt-0.5"></div>
        </div>
      </div>
    ),
  },
  {
    id: "professional",
    name: "Professional",
    description: "Blue header with timeline layout",
    colors: ["#1A56DB", "#FFFFFF", "#EBF5FF"],
    preview: (
      <div className="w-full h-full bg-white flex flex-col">
        <div className="bg-[#1A56DB] p-2">
          <div className="h-2.5 w-20 bg-white/80 rounded"></div>
          <div className="h-1 w-28 bg-blue-200 rounded mt-1"></div>
        </div>
        <div className="p-2 flex-1">
          <div className="h-1.5 w-16 bg-[#1A56DB] rounded mb-1"></div>
          <div className="ml-2 border-l-2 border-blue-100 pl-2">
            <div className="h-1 w-full bg-gray-100 rounded"></div>
            <div className="h-1 w-3/4 bg-gray-100 rounded mt-0.5"></div>
          </div>
          <div className="h-1.5 w-12 bg-[#1A56DB] rounded mt-2 mb-1"></div>
          <div className="ml-2 border-l-2 border-blue-100 pl-2">
            <div className="h-1 w-full bg-gray-100 rounded"></div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "creative",
    name: "Creative",
    description: "Gradient header with unique layout",
    colors: ["#9D5CFF", "#6366F1", "#F3F4F6"],
    preview: (
      <div className="w-full h-full bg-white flex flex-col">
        <div className="bg-gradient-to-r from-primary to-primary/80 p-2 relative overflow-hidden">
          <div className="w-5 h-5 bg-white/10 rounded-full absolute top-0 right-0 -translate-y-1 translate-x-1"></div>
          <div className="h-2.5 w-20 bg-white/80 rounded"></div>
          <div className="h-1 w-28 bg-white/40 rounded mt-1"></div>
        </div>
        <div className="p-2 flex-1 grid grid-cols-3 gap-1">
          <div className="col-span-2">
            <div className="h-1.5 w-12 bg-primary rounded mb-1"></div>
            <div className="h-1 w-full bg-gray-100 rounded"></div>
            <div className="h-1 w-full bg-gray-100 rounded mt-0.5"></div>
          </div>
          <div>
            <div className="h-1.5 w-8 bg-primary rounded mb-1"></div>
            <div className="h-1 w-full bg-gray-100 rounded"></div>
            <div className="h-1 w-full bg-gray-100 rounded mt-0.5"></div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Clean whitespace-focused design",
    colors: ["#FFFFFF", "#9CA3AF", "#F3F4F6"],
    preview: (
      <div className="w-full h-full bg-white p-3 flex flex-col gap-2">
        <div className="h-3 w-24 bg-gray-200 rounded"></div>
        <div className="h-1 w-32 bg-gray-100 rounded"></div>
        <div className="h-1 w-full bg-gray-50 rounded mt-1"></div>
        <div className="mt-1">
          <div className="h-1 w-10 bg-gray-200 rounded mb-1"></div>
          <div className="h-1 w-full bg-gray-50 rounded"></div>
          <div className="h-1 w-3/4 bg-gray-50 rounded mt-0.5"></div>
        </div>
        <div className="mt-1">
          <div className="h-1 w-8 bg-gray-200 rounded mb-1"></div>
          <div className="h-1 w-full bg-gray-50 rounded"></div>
        </div>
      </div>
    ),
  },
  {
    id: "executive",
    name: "Executive",
    description: "Bold corporate professional",
    colors: ["#1F2937", "#FFFFFF", "#F9FAFB"],
    preview: (
      <div className="w-full h-full bg-white flex flex-col">
        <div className="px-3 pt-3 pb-2 border-b-4 border-[#1F2937]">
          <div className="h-2.5 w-24 bg-[#1F2937] rounded"></div>
          <div className="h-1 w-28 bg-gray-300 rounded mt-1"></div>
        </div>
        <div className="p-2 flex-1">
          <div className="h-1.5 w-16 bg-[#1F2937] rounded mb-1 border-b-2 border-[#1F2937] pb-0.5"></div>
          <div className="h-1 w-full bg-gray-100 rounded"></div>
          <div className="h-1 w-3/4 bg-gray-100 rounded mt-0.5"></div>
          <div className="h-1.5 w-10 bg-[#1F2937] rounded mt-2 mb-1"></div>
          <div className="flex gap-1 flex-wrap">
            <div className="h-2 w-8 bg-[#1F2937] rounded"></div>
            <div className="h-2 w-10 bg-[#1F2937] rounded"></div>
            <div className="h-2 w-7 bg-[#1F2937] rounded"></div>
          </div>
        </div>
      </div>
    ),
  },
  {
    id: "academic",
    name: "Academic",
    description: "Traditional serif resume style",
    colors: ["#FFFFFF", "#000000", "#E5E7EB"],
    preview: (
      <div className="w-full h-full bg-white p-3 flex flex-col gap-1">
        <div className="text-center mb-1">
          <div className="h-2.5 w-20 bg-gray-900 rounded mx-auto"></div>
          <div className="h-1 w-28 bg-gray-400 rounded mx-auto mt-0.5"></div>
        </div>
        <div className="border-b border-gray-800 pb-0.5">
          <div className="h-1.5 w-12 bg-gray-800 rounded"></div>
        </div>
        <div className="h-1 w-full bg-gray-100 rounded"></div>
        <div className="h-1 w-full bg-gray-100 rounded"></div>
        <div className="border-b border-gray-800 pb-0.5 mt-1">
          <div className="h-1.5 w-14 bg-gray-800 rounded"></div>
        </div>
        <div className="h-1 w-full bg-gray-100 rounded"></div>
        <div className="border-b border-gray-800 pb-0.5 mt-1">
          <div className="h-1.5 w-10 bg-gray-800 rounded"></div>
        </div>
        <div className="h-1 w-full bg-gray-100 rounded"></div>
        <div className="h-1 w-3/4 bg-gray-100 rounded"></div>
      </div>
    ),
  },
];

export default function TemplateGallery({ selectedTemplate, onSelectTemplate, onPreviewTemplate }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 p-1">
      {TEMPLATES.map((tmpl) => {
        const isSelected = selectedTemplate === tmpl.id;
        return (
          <div
            key={tmpl.id}
            className={`group relative rounded-xl border-2 overflow-hidden cursor-pointer transition-all duration-200 hover:shadow-lg ${
              isSelected
                ? "border-primary shadow-md shadow-primary/20"
                : "border-gray-200 hover:border-primary/50"
            }`}
          >
            {/* Template preview */}
            <div className="aspect-[3/4] relative overflow-hidden bg-gray-50">
              {tmpl.preview}

              {/* Selected badge */}
              {isSelected && (
                <div className="absolute top-2 right-2 bg-primary rounded-full p-0.5">
                  <Check size={12} className="text-white" />
                </div>
              )}

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <button
                  onClick={(e) => { e.stopPropagation(); onPreviewTemplate?.(tmpl.id); }}
                  className="flex items-center gap-1 bg-white text-gray-700 text-[10px] font-medium px-3 py-1.5 rounded-lg shadow hover:bg-gray-50 transition-colors"
                >
                  <Eye size={12} /> Preview
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onSelectTemplate(tmpl.id); }}
                  className="flex items-center gap-1 bg-primary text-white text-[10px] font-medium px-3 py-1.5 rounded-lg shadow hover:bg-[#8a4de6] transition-colors"
                >
                  <Check size={12} /> Use this
                </button>
              </div>
            </div>

            {/* Label */}
            <div className="p-2 bg-white" onClick={() => onSelectTemplate(tmpl.id)}>
              <p className="font-semibold text-xs text-gray-800">{tmpl.name}</p>
              <p className="text-[10px] text-gray-400">{tmpl.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export { TEMPLATES };

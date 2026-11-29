import React, { useState } from "react";
import {
  User,
  Briefcase,
  GraduationCap,
  FolderKanban,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Palette,
  LayoutTemplate,
  Award,
  Globe,
  Star,
  Heart,
  X,
} from "lucide-react";

const CORE_SECTIONS = [
  { key: "personalDetails", label: "Personal Details", icon: User },
  { key: "workExperience", label: "Work Experience", icon: Briefcase },
  { key: "education", label: "Education", icon: GraduationCap },
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "skills", label: "Skills", icon: Lightbulb },
];

const MORE_SECTIONS = [
  { key: "certifications", label: "Certifications", icon: Award },
  { key: "languages", label: "Languages", icon: Globe },
  { key: "custom", label: "Custom Section", icon: Star },
];

export default function TemplateSidebar({
  activeSection,
  onSectionClick,
  view,
  onViewChange,
}) {
  const [showMore, setShowMore] = useState(false);

  return (
    <div className="h-full w-full flex flex-col bg-[#F9F9F9] border-r border-[#B8B8B8] overflow-y-auto font-inter">
      {/* Core Sections */}
      <div className="px-3 pt-4 pb-2">
        <button
          onClick={() => onViewChange("editor")}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-base font-semibold transition-colors ${
            view === "editor" ? "bg-primary text-white" : "bg-white text-gray-700 hover:bg-gray-100"
          }`}
        >
          <span>Core Sections</span>
          {view === "editor" ? <X size={14} /> : null}
        </button>

        {view === "editor" && (
          <div className="mt-2 space-y-0.5">
            {CORE_SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.key;
              return (
                <button
                  key={sec.key}
                  onClick={() => onSectionClick(sec.key)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-base transition-all duration-150 ${
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Icon size={16} />
                  {sec.label}
                </button>
              );
            })}

            {/* More Sections toggle */}
            <button
              onClick={() => setShowMore(!showMore)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-base text-gray-500 hover:bg-gray-100 transition-colors"
            >
              {showMore ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              More Sections
            </button>

            {showMore &&
              MORE_SECTIONS.map((sec) => {
                const Icon = sec.icon;
                const isActive = activeSection === sec.key;
                return (
                  <button
                    key={sec.key}
                    onClick={() => onSectionClick(sec.key)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-base transition-all duration-150 ml-2 ${
                      isActive
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <Icon size={16} />
                    {sec.label}
                  </button>
                );
              })}
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="border-t border-gray-200 mx-3" />

      {/* Customize */}
      <div className="px-3 py-2">
        <button
          onClick={() => onViewChange("customize")}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-base font-medium transition-colors ${
            view === "customize"
              ? "bg-primary/10 text-primary"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Palette size={16} />
          Customize
        </button>
      </div>

      {/* Templates */}
      <div className="px-3 py-2">
        <button
          onClick={() => onViewChange("templates")}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-base font-medium transition-colors ${
            view === "templates"
              ? "bg-primary/10 text-primary"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <LayoutTemplate size={16} />
          Templates
        </button>
      </div>
    </div>
  );
}

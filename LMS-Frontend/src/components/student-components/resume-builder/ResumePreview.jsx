import React from "react";
import ClassicTemplate from "./templates/ClassicTemplate";
import ModernTemplate from "./templates/ModernTemplate";
import ProfessionalTemplate from "./templates/ProfessionalTemplate";
import CreativeTemplate from "./templates/CreativeTemplate";
import MinimalTemplate from "./templates/MinimalTemplate";
import ExecutiveTemplate from "./templates/ExecutiveTemplate";
import AcademicTemplate from "./templates/AcademicTemplate";

export const TEMPLATE_MAP = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  professional: ProfessionalTemplate,
  creative: CreativeTemplate,
  minimal: MinimalTemplate,
  executive: ExecutiveTemplate,
  academic: AcademicTemplate,
};

// A4 dimensions at 96 DPI: 794px × 1123px
const A4_WIDTH = 794;
const A4_HEIGHT = 1123;

export default function ResumePreview({ data, templateId, zoom = 70, fontFamily, accentColor }) {
  const TemplateComponent = TEMPLATE_MAP[templateId] || ClassicTemplate;
  const scale = zoom / 100;

  return (
    <div className="w-full h-full flex items-start justify-center overflow-auto bg-gray-100 p-6">
      {/* Outer wrapper to properly size the scaled element in the flow */}
      <div
        style={{
          width: `${A4_WIDTH * scale}px`,
          height: `${A4_HEIGHT * scale}px`,
          flexShrink: 0,
        }}
      >
        {/* A4 Sheet */}
        <div
          id="resume-pdf-content"
          className="relative bg-white origin-top-left"
          style={{
            width: `${A4_WIDTH}px`,
            height: `${A4_HEIGHT}px`,
            transform: `scale(${scale})`,
            boxShadow: "0 4px 24px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.08)",
            borderRadius: "2px",
            overflow: "hidden",
          }}
        >
          <TemplateComponent data={data} fontFamily={fontFamily} accentColor={accentColor} />
        </div>
      </div>
    </div>
  );
}

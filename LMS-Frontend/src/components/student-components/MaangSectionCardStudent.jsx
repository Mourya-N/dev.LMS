import React from "react";
import MaangContentCardStudent from "./MaangContentCardStudent";

const MaangSectionCardStudent = ({
  section,
  contents,
  onDeleteSection,
  onTogglePublish,
  onAddContent,
  onDeleteContent,
  onTogglePublishContent,
}) => {
  console.log("SectionCard contents:", contents);
  return (
    <div className="bento-card bento-animate delay-100 p-6 flex flex-col">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">{section.title}</h2>
      </div>
      <p className="text-gray-600 mt-2">{section.description}</p>

      {/* Contents List */}
      <div className="mt-4 space-y-4">
        {contents.map((content) => (
          <MaangContentCardStudent
            key={content.id}
            content={content}
            onDeleteContent={onDeleteContent}
            onTogglePublishContent={onTogglePublishContent}
          />
        ))}
      </div>
    </div>
  );
};

export default MaangSectionCardStudent;

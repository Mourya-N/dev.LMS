import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getContentsBySectionId } from "../../services/StudentService";
import { CirclePlay, Lock } from "lucide-react";

function SectionCard({ section, index, isEnrolled, courseId }) {
  const navigate = useNavigate();
  const [sectionOpen, setSectionOpen] = useState({});
  const [contents, setContents] = useState([]);

  const toggleSection = (index) => {
    setSectionOpen((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const fetchContents = async () => {
    try {
      const response = await getContentsBySectionId(section.id);
      const list = Array.isArray(response.data) ? response.data : [];
      const sorted = [...list].sort((a, b) => {
        const seqA = a.sequenceNumber !== null && a.sequenceNumber !== undefined && a.sequenceNumber !== "" ? Number(a.sequenceNumber) : Infinity;
        const seqB = b.sequenceNumber !== null && b.sequenceNumber !== undefined && b.sequenceNumber !== "" ? Number(b.sequenceNumber) : Infinity;
        if (seqA !== seqB) return seqA - seqB;
        return Number(a.id) - Number(b.id);
      });
      setContents(sorted);
    } catch (error) {
      console.error("Error fetching contents:", error);
    }
  };

  useEffect(() => {
    if (sectionOpen[index]) {
      fetchContents();
    }
  }, [sectionOpen[index]]);

  return (
    <div className="border border-gray-300 rounded-xl overflow-hidden bg-white transition-all duration-300">
      {/* Section Header */}
      <div
        className="w-full flex justify-between items-center px-6 py-4 cursor-pointer transition-colors duration-200"
        onClick={() => toggleSection(index)}
      >
        <span className="text-gray-900 font-medium text-base flex-1">
          {section.title}
        </span>

        {/* Toggle Icon */}
        <svg
          className={`w-5 h-5 text-gray-600 transform transition-transform duration-300 ${
            sectionOpen[index] ? "rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>

      {/* Section Contents */}
      {sectionOpen[index] && (
        <div className="px-6 py-4 bg-white border-t text-gray-700 transition-all duration-300 ease-in-out">
          {contents.length > 0 ? (
            <div className="space-y-2">
              {contents.map((content) => {
                const playable = !!content.videoUrl;
                const canAccess = isEnrolled && playable;
                return (
                  <div
                    key={content.id}
                    onClick={() => {
                      if (canAccess) {
                        navigate(`/student/courses/${courseId}/curriculam?contentId=${content.id}`);
                      }
                    }}
                    className={`text-sm flex items-center gap-2 leading-relaxed p-2 rounded-xl transition-all ${
                      canAccess
                        ? "cursor-pointer hover:bg-primary/5 hover:text-primary text-slate-700 font-medium"
                        : "text-gray-400 cursor-not-allowed select-none"
                    }`}
                  >
                    {canAccess ? (
                      <CirclePlay size={20} className="text-primary shrink-0" />
                    ) : (
                      <Lock size={16} className="text-gray-400 shrink-0" />
                    )}
                    <span>{content.title}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm italic text-gray-500">No contents available</p>
          )}
        </div>
      )}
    </div>
  );
}

export default SectionCard;

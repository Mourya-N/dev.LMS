import React, { useState, useEffect } from "react";
import { CirclePlay, FileText, Lock } from "lucide-react";
import { toast } from "react-toastify";
import { getContentsBySectionId, getAssignmentQuestionsForStudent } from "../../../services/StudentService";

export default function SectionCardForCurriculam({
  section,
  onPlay,
  activeContentId,   // ← using id to mark Playing correctly
  progressMap,       // progress mapping for contents
  unlockedContentIds, // list of unlocked content IDs
  onPlayAssignment,  // callback for playing/opening assignment
  isOfflineStudent,
  assignmentStatusMap,
}) {
  const learningMode = localStorage.getItem("learningMode") || "ONLINE";
  const [open, setOpen] = useState(false);
  const [contents, setContents] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleOpenNotes = (url) => {
    window.open(`/view-notes?url=${encodeURIComponent(url)}`, "_blank");
  };

  const fetchContents = async () => {
    setLoading(true);
    try {
      const response = await getContentsBySectionId(section.id);
      const list = Array.isArray(response.data) ? response.data : [];
      const sorted = [...list].sort((a, b) => {
        const seqA = a.sequenceNumber !== null && a.sequenceNumber !== undefined && a.sequenceNumber !== "" ? Number(a.sequenceNumber) : Infinity;
        const seqB = b.sequenceNumber !== null && b.sequenceNumber !== undefined && b.sequenceNumber !== "" ? Number(b.sequenceNumber) : Infinity;
        if (seqA !== seqB) return seqA - seqB;
        return Number(a.id) - Number(b.id);
      });

      // Check if assignment questions are added for each content
      const contentsWithAssignmentStatus = await Promise.all(
        sorted.map(async (content) => {
          try {
            const qRes = await getAssignmentQuestionsForStudent(content.id);
            const hasAssignmentQuestions = Array.isArray(qRes.data) && qRes.data.length > 0;
            return { ...content, hasAssignmentQuestions };
          } catch (err) {
            console.error(`Error checking assignment questions for content ${content.id}:`, err);
            return { ...content, hasAssignmentQuestions: false };
          }
        })
      );

      setContents(contentsWithAssignmentStatus);
      setLoaded(true);
    } catch (error) {
      console.error("Error fetching contents:", error);
      setContents([]);
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  };

  // Pre-load contents on mount for all sections to support auto-expansion and seamless rendering
  useEffect(() => {
    if (section.id) {
      fetchContents();
    }
  }, [section.id]);

  // Auto-expand section if it contains the currently active video/content
  useEffect(() => {
    if (contents.some((c) => String(c.id) === String(activeContentId))) {
      setOpen(true);
    }
  }, [activeContentId, contents]);

  const toggleOpen = () => {
    const next = !open;
    setOpen(next);
    if (next && !loaded) fetchContents(); // fetch once on first expand
  };

  // Notes access validation logic:
  // Enabled for all offline students. For online students, enabled only after completing all videos (>=90%) and assignments in this section.
  const isSectionCompleteForOnline = contents.length > 0 && contents.every((content) => {
    const playable = !!content.videoUrl;
    if (playable) {
      const watchedPercentage = progressMap?.[String(content.id)] || 0;
      if (watchedPercentage < 90) return false;
    }
    if (content.hasAssignmentQuestions) {
      const isCompleted = assignmentStatusMap?.[String(content.id)]?.completed;
      if (!isCompleted) return false;
    }
    return true;
  });

  const isNotesEnabled = isOfflineStudent || (!loading && isSectionCompleteForOnline);

  return (
    <div className="brand-card shadow-sm hover:shadow-md border border-purple-100/50 overflow-hidden bg-white/95 transition-all duration-300">
      {/* Section Header */}
      <div
        className="w-full flex justify-between items-center px-6 py-4 cursor-pointer transition-colors duration-200"
        onClick={toggleOpen}
      >
        <span className={`font-semibold text-base flex-1 transition-colors ${open ? "text-primary" : "text-gray-850"}`}>
          {section.title}
        </span>
        <div className="flex items-center gap-3">
          {section.notesUrl && (
            <button
              onClick={(e) => {
                e.stopPropagation(); // prevent toggleOpen
                if (isNotesEnabled) {
                  handleOpenNotes(section.notesUrl);
                } else {
                  toast.warning("Notes are locked: Complete all section videos and assignments to unlock.");
                }
              }}
              className={`px-3 py-1 text-xs font-bold rounded-lg transition-all border flex items-center gap-1 shadow-sm ${
                isNotesEnabled
                  ? "bg-violet-100 hover:bg-violet-200 text-primary border-primary/20/50 cursor-pointer"
                  : "bg-gray-100 text-gray-400 border-gray-250/60 cursor-not-allowed"
              }`}
              title={isNotesEnabled ? "Open Notes" : "Locked: Complete all section videos and assignments to unlock"}
            >
              <FileText size={12} />
              Notes
            </button>
          )}
          <svg
            className={`w-5 h-5 text-gray-500 transform transition-transform duration-300 ${
              open ? "rotate-180 text-primary" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {/* Section Contents */}
      {open && (
        <div className="px-6 py-4 bg-purple-50/10 border-t border-purple-100/50 text-gray-700 transition-all duration-300 ease-in-out">
          {loading ? (
            <p className="text-sm text-gray-500">Loading contents…</p>
          ) : contents.length > 0 ? (
            <ul className="space-y-2">
              {contents.map((content) => {
                const playable = !!content.videoUrl;
                const isActive = activeContentId != null && activeContentId === content.id;
                const watchedPercentage = progressMap?.[String(content.id)] || 0;
                const isUnlocked = !playable || content.contentType === "LIVE" || (unlockedContentIds && unlockedContentIds.has(String(content.id)));

                // OFFLINE students can attempt assignments directly; ONLINE students must reach 90% video progress
                const isAssignmentUnlocked = isOfflineStudent || watchedPercentage >= 90;
                const isAssignmentEnabled = isAssignmentUnlocked && content.hasAssignmentQuestions;

                return (
                  <li
                    key={content.id}
                    className={`text-sm flex items-center justify-between gap-4 leading-relaxed p-2.5 rounded-xl transition-all ${
                      isActive ? "bg-purple-50/70 border border-purple-100/60 shadow-sm" : "hover:bg-purple-50/20 border border-transparent"
                    } ${isUnlocked ? "" : "opacity-60"}`}
                  >
                    <div 
                      className={`flex items-center gap-2.5 flex-1 ${playable ? "cursor-pointer" : ""}`}
                      onClick={() => {
                        if (playable) {
                          if (isUnlocked) {
                            onPlay?.(content);
                          } else {
                            toast.warning("This lesson is locked. Complete the previous video to unlock.");
                          }
                        }
                      }}
                    >
                      {isUnlocked ? (
                        <CirclePlay size={20} className={`${isActive ? "text-primary animate-pulse" : "text-slate-400"}`} />
                      ) : (
                        <Lock size={18} className="text-slate-400 shrink-0" />
                      )}
                      <span className={`text-sm font-medium ${isActive ? "text-purple-700 font-bold" : "text-slate-700"}`}>
                        {content.title}
                      </span>
                    </div>

                    {playable ? (
                      <div className="flex items-center gap-3 shrink-0">
                        {isActive && (
                          <span className="text-[10px] font-bold text-primary animate-pulse uppercase tracking-wider">
                            Playing
                          </span>
                        )}
                        <div className="flex flex-col items-end">
                          <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary rounded-full transition-all duration-300"
                              style={{ width: `${watchedPercentage}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-gray-500 font-bold mt-0.5">
                            {Math.round(watchedPercentage)}%
                          </span>
                        </div>

                        {/* Assignment Button */}
                        {(() => {
                          const isCompleted = assignmentStatusMap?.[String(content.id)]?.completed;
                          return (
                            <button
                              disabled={!isAssignmentEnabled}
                              onClick={(e) => {
                                e.stopPropagation(); // prevent triggering row play click
                                if (isAssignmentEnabled) {
                                  onPlayAssignment?.(content);
                                }
                              }}
                              className={`p-1.5 rounded-lg border transition-all flex items-center justify-center cursor-pointer ${
                                isCompleted
                                  ? "bg-emerald-100 hover:bg-emerald-200 border-emerald-200 text-emerald-600 shadow-sm font-bold"
                                  : isAssignmentEnabled
                                  ? "bg-purple-100 hover:bg-purple-200 border-purple-200 text-purple-600 shadow-sm"
                                  : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                              }`}
                              title={
                                isCompleted
                                  ? "Assignment Completed 🟢"
                                  : !isAssignmentUnlocked
                                  ? "Locked: Watch 90% of the video to unlock assignment"
                                  : !content.hasAssignmentQuestions
                                  ? "No assignment questions added yet"
                                  : "Attempt Assignment"
                              }
                            >
                              {isCompleted ? (
                                <span className="flex items-center gap-0.5 text-[10px] font-bold px-0.5">
                                  ✓ Submitted
                                </span>
                              ) : (
                                <FileText size={14} />
                              )}
                            </button>
                          );
                        })()}
                      </div>
                    ) : (
                      <span className="text-[10px] text-gray-400 font-medium uppercase shrink-0">
                        No Video
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm italic text-gray-500">No contents available</p>
          )}
        </div>
      )}
    </div>
  );
}

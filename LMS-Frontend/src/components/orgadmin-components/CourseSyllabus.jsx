import React, { useEffect, useState } from "react";
import {
  addContent,
  addSection,
  deleteContent,
  deleteSection,
  getContents,
  getSections,
  publishContent,
  publishSection,
  unpublishContent,
  unpublishSection,
  publishAssignments,
  updateContent,
  getVideosByCourse,
} from "../../services/OrgAdminService";
import { useNavigate, useParams } from "react-router-dom";
import SectionCard from "./SectionCard";
import { useAuth } from "../../context/AuthContext";
import VideoLibrary from "./Cloud-management/VideoLibrary";
import SmallMediaLibrary from "./Cloud-management/SmallMediaLibrary";
import axiosInstance from "../../utils/axiosInstance";
import { Loader2, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";

const CourseSyllabus = () => {
  const { cId } = useParams();
  const navigate = useNavigate();
  const { auth } = useAuth();

  const [sections, setSections] = useState([]);
  const [contents, setContents] = useState([]);
  const [isLibraryModalOpen, setIsLibraryModalOpen] = useState(false);
  const [savingStatus, setSavingStatus] = useState("saved"); // "saving", "saved", "error"

  const [draggedSectionIndex, setDraggedSectionIndex] = useState(null);
  const [draggedContentIndex, setDraggedContentIndex] = useState(null); // { sectionId, index }

  useEffect(() => {
    fetchSections();
    fetchContents();
  }, [cId]);

  const fetchSections = async () => {
    try {
      const response = await getSections(cId);
      const sorted = (response.data || []).sort((a, b) => {
        const seqA = a.sequenceNumber !== null && a.sequenceNumber !== undefined && a.sequenceNumber !== "" ? Number(a.sequenceNumber) : Infinity;
        const seqB = b.sequenceNumber !== null && b.sequenceNumber !== undefined && b.sequenceNumber !== "" ? Number(b.sequenceNumber) : Infinity;
        if (seqA !== seqB) return seqA - seqB;
        return Number(a.id) - Number(b.id);
      });
      setSections(sorted);
    } catch (error) {
      console.error("Error fetching sections:", error);
    }
  };

  const fetchContents = async () => {
    try {
      const response = await getContents(cId);
      setContents(response.data || []);
    } catch (error) {
      console.error("Error fetching contents:", error);
    }
  };

  const handleDeleteSection = async (sectionId) => {
    await deleteSection(sectionId);
    fetchSections();
  };

  const togglePublish = async (sectionId, shouldPublish) => {
    try {
      if (shouldPublish) {
        await publishSection(sectionId);
      } else {
        await unpublishSection(sectionId);
      }
    } catch (error) {
      console.error("Error toggling publish status:", error);
    }
  };

  const handleTogglePublish = async (section) => {
    await togglePublish(section.id, !section.isPublished);
    fetchSections();
  };

  const handleOpenContentModal = (sectionId) => {
    navigate(`/orgadmin/courses/${cId}/add-content?sectionId=${sectionId}`);
  };

  const handleOpenEditContentModal = (content) => {
    navigate(`/orgadmin/courses/${cId}/add-content?contentId=${content.id}`);
  };

  const handleOpenEditSectionModal = (section) => {
    navigate(`/orgadmin/courses/${cId}/add-section?sectionId=${section.id}`);
  };

  const handleDeleteContent = async (contentId) => {
    await deleteContent(contentId);
    fetchContents();
  };

  const togglePublishContent = async (contentId, shouldPublish) => {
    try {
      if (shouldPublish) {
        await publishContent(contentId);
        try {
          await publishAssignments(contentId);
        } catch (err) {
          console.error("Error publishing assignments:", err);
        }
      } else {
        await unpublishContent(contentId);
      }
    } catch (error) {
      console.error("Error toggling content publish status:", error);
    }
  };

  const handleTogglePublishContent = async (content) => {
    await togglePublishContent(content.id, !content.isPublished);
    fetchContents();
  };

  const handleOpenAssignmentModal = (content) => {
    navigate(`/orgadmin/courses/${cId}/syllabus/${content.id}/assignments`);
  };

  // ── Drag & Drop Handlers for Sections ──────────────────────────────────────────

  const handleSectionDragStart = (e, index) => {
    setDraggedSectionIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleSectionDragOver = (e) => {
    e.preventDefault();
  };

  const handleSectionDrop = (e, targetIndex) => {
    e.preventDefault();
    if (draggedSectionIndex === null || draggedSectionIndex === targetIndex) return;

    const reorderedSections = [...sections];
    const [draggedItem] = reorderedSections.splice(draggedSectionIndex, 1);
    reorderedSections.splice(targetIndex, 0, draggedItem);

    // Optimistically update UI
    setSections(reorderedSections);
    setDraggedSectionIndex(null);

    // Save automatically
    saveSectionOrder(reorderedSections);
  };

  const saveSectionOrder = async (newSections) => {
    try {
      setSavingStatus("saving");
      for (let i = 0; i < newSections.length; i++) {
        const sec = newSections[i];
        const newSeq = i + 1;
        
        // Construct standard payload containing the updated sequenceNumber
        const payload = {
          title: sec.title,
          description: sec.description,
          courseId: cId,
          organizationId: auth.organizationId,
          sequenceNumber: newSeq,
          isFree: sec.isFree ?? true,
          notesUrl: sec.notesUrl || "",
          prerequisiteSectionIds: sec.prerequisiteSectionIds || [],
        };
        await axiosInstance.put(`/sections/${sec.id}`, payload);
      }
      setSavingStatus("saved");
      fetchSections();
    } catch (err) {
      console.error("Failed to auto-save section order:", err);
      setSavingStatus("error");
    }
  };

  // ── Drag & Drop Handlers for Contents ──────────────────────────────────────────

  const handleContentDragStart = (e, sectionId, index) => {
    setDraggedContentIndex({ sectionId, index });
    e.stopPropagation(); // prevent triggering parent section drag
  };

  const handleContentDragOver = (e) => {
    e.preventDefault();
  };

  const handleContentDrop = (e, sectionId, targetIndex) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedContentIndex || draggedContentIndex.sectionId !== sectionId) return;

    const sectionContents = contents
      .filter((c) => c.sectionId === sectionId)
      .sort((a, b) => {
        const seqA = a.sequenceNumber !== null && a.sequenceNumber !== undefined && a.sequenceNumber !== "" ? Number(a.sequenceNumber) : Infinity;
        const seqB = b.sequenceNumber !== null && b.sequenceNumber !== undefined && b.sequenceNumber !== "" ? Number(b.sequenceNumber) : Infinity;
        if (seqA !== seqB) return seqA - seqB;
        return Number(a.id) - Number(b.id);
      });

    const { index: sourceIndex } = draggedContentIndex;
    if (sourceIndex === targetIndex) return;

    const [draggedItem] = sectionContents.splice(sourceIndex, 1);
    sectionContents.splice(targetIndex, 0, draggedItem);

    // Optimistically update UI
    const updatedContents = contents.map((c) => {
      if (c.sectionId !== sectionId) return c;
      const idx = sectionContents.findIndex((sc) => sc.id === c.id);
      return { ...c, sequenceNumber: idx + 1 };
    });
    setContents(updatedContents);
    setDraggedContentIndex(null);

    // Save automatically
    saveContentOrder(sectionId, sectionContents);
  };

  const saveContentOrder = async (sectionId, newContentsInSection) => {
    try {
      setSavingStatus("saving");
      for (let i = 0; i < newContentsInSection.length; i++) {
        const item = newContentsInSection[i];
        const newSeq = i + 1;

        const payload = {
          title: item.title,
          description: item.description,
          contentType: item.contentType,
          videoUrl: item.videoUrl,
          thumbnailUrl: item.thumbnailUrl,
          duration: item.duration ? (typeof item.duration === "string" && item.duration.includes(":") ? parseInt(item.duration.split(":")[0]) : parseInt(item.duration)) : null,
          sequenceNumber: newSeq,
          startTime: item.startTime || null,
          endTime: item.endTime || null,
          organizationId: item.organizationId || auth?.organizationId,
          courseId: cId,
          sectionId: sectionId,
          isPublished: item.isPublished,
          isGlobal: item.isGlobal || false,
        };
        await updateContent(item.id, payload);
      }
      setSavingStatus("saved");
      fetchContents();
    } catch (err) {
      console.error("Failed to auto-save content order:", err);
      setSavingStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        {/* Premium Header Widget */}
        <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm p-6 sm:p-8 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/70 bg-primary/5 border border-primary/20 px-3 py-1 rounded-full flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-primary animate-pulse" />
                  Course Curriculum
                </span>
                
                {/* Saving status indicators */}
                {savingStatus === "saving" && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-primary bg-primary/5 border border-primary/20 px-3 py-1 rounded-full animate-pulse">
                    <Loader2 className="w-3 h-3 animate-spin" /> Saving...
                  </span>
                )}
                {savingStatus === "saved" && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600 bg-emerald-50 border border-emerald-100/50 px-3 py-1 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> Changes Saved
                  </span>
                )}
                {savingStatus === "error" && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-rose-600 bg-rose-50 border border-rose-100 px-3 py-1 rounded-full">
                    <AlertCircle className="w-3 h-3" /> Error Saving
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight leading-tight mt-3">
                Course Syllabus
              </h1>
              <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1 max-w-xl">
                Arrange your chapters and lectures effortlessly. Drag the icons to order, changes save automatically.
              </p>
            </div>
            
            <div className="shrink-0 flex items-center gap-3">
              <button
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95 transition-all rounded-xl text-xs sm:text-sm font-bold shadow-sm cursor-pointer"
                onClick={() => navigate(`/orgadmin/courses/${cId}/go-live`)}
              >
                Go Live
              </button>
              <button
                className="px-5 py-2.5 bg-primary hover:bg-primary/95 text-white active:scale-95 transition-all rounded-xl text-xs sm:text-sm font-bold shadow-sm cursor-pointer"
                onClick={() => navigate(`/orgadmin/courses/${cId}/add-section`)}
              >
                Add Section
              </button>
            </div>
          </div>
        </div>

        {/* Render all sections with Drag & Drop */}
        <div className="space-y-6">
          {sections.map((section, idx) => (
            <SectionCard
              key={section.id}
              section={section}
              index={idx}
              contents={contents
                .filter((c) => c.sectionId === section.id)
                .sort((a, b) => {
                  const seqA = a.sequenceNumber !== null && a.sequenceNumber !== undefined && a.sequenceNumber !== "" ? Number(a.sequenceNumber) : Infinity;
                  const seqB = b.sequenceNumber !== null && b.sequenceNumber !== undefined && b.sequenceNumber !== "" ? Number(b.sequenceNumber) : Infinity;
                  if (seqA !== seqB) return seqA - seqB;
                  return Number(a.id) - Number(b.id);
                })
              }
              onDeleteSection={handleDeleteSection}
              onTogglePublish={handleTogglePublish}
              onAddContent={handleOpenContentModal}
              onDeleteContent={handleDeleteContent}
              onTogglePublishContent={handleTogglePublishContent}
              onManageAssignment={handleOpenAssignmentModal}
              onEditContent={handleOpenEditContentModal}
              onEditSection={handleOpenEditSectionModal}
              
              // Section drag props
              onSectionDragStart={handleSectionDragStart}
              onSectionDragOver={handleSectionDragOver}
              onSectionDrop={handleSectionDrop}
              
              // Content drag props
              onContentDragStart={handleContentDragStart}
              onContentDragOver={handleContentDragOver}
              onContentDrop={handleContentDrop}
            />
          ))}

          {sections.length === 0 && (
            <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm p-12 text-center">
              <p className="text-sm font-medium text-slate-500">Your syllabus is currently empty.</p>
              <button
                onClick={() => navigate(`/orgadmin/courses/${cId}/add-section`)}
                className="mt-4 px-4 py-2 bg-primary hover:bg-primary/95 text-white rounded-xl text-xs font-semibold shadow-sm transition active:scale-95 cursor-pointer"
              >
                Add Your First Section
              </button>
            </div>
          )}
        </div>

        {/* Library Modal */}
        {isLibraryModalOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center backdrop-blur-sm bg-black/20">
            <div className="bg-white p-6 rounded-xl shadow-lg w-[90%] md:w-[70%] lg:w-[60%] relative">
              <button
                onClick={() => setIsLibraryModalOpen(false)}
                className="absolute top-3 right-3 text-slate-600 hover:text-slate-800"
              >
                ✖
              </button>
              <SmallMediaLibrary onSelect={handleMediaSelect} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseSyllabus;

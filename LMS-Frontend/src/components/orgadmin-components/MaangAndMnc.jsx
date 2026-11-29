import React, { useEffect, useState } from "react";
import PageHeader from "../common-components/PageHeader";
import { Award } from "lucide-react";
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
} from "../../services/OrgAdminService";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import MaangSectionCard from "./MaangSectionCard";

const MangAndMnc = () => {
  const cId = "course123";

  const navigate = useNavigate();

  const { auth } = useAuth();

  console.log(auth.organizationId);

  const [sections, setSections] = useState([]);
  const [contents, setContents] = useState([]);
  const [isSectionModalOpen, setIsSectionModalOpen] = useState(false);
  const [isLibraryModalOpen, setIsLibraryModalOpen] = useState(false);
  const [sectionFormData, setSectionFormData] = useState({
    courseId: cId,
    title: "",
    description: "",
    isPaid: false,
    isPublished: false,
    prerequisiteSectionIds: [], // empty array
    organizationId: auth.organizationId, // set your actual org ID
  });

  const [isContentModalOpen, setIsContentModalOpen] = useState(false);
  const [contentFormData, setContentFormData] = useState({
    title: "",
    description: "",
    contentType: "RECORDED",
    videoUrl: "",
    thumbnailUrl: "",
    duration: "",
    startTime: "",
    endTime: "",
    organizationId: auth.organizationId,
    courseId: cId,
    sectionId: null,
    isPublished: false,
    isGlobal: false,
  });

  useEffect(() => {
    fetchSections();
    fetchContents();
  }, [cId]);

  const fetchSections = async () => {
    try {
      const response = await getSections(cId);
      setSections(response.data);
    } catch (error) {
      console.error("Error fetching sections:", error);
    }
  };

  const fetchContents = async () => {
    try {
      const response = await getContents(cId);
      setContents(response.data);
    } catch (error) {
      console.error("Error fetching contents:", error);
    }
  };

  const handleOpenSectionModal = () => setIsSectionModalOpen(true);
  //   const handleOpenLibraryModal = () => setIsLibraryModalOpen(true);

  const handleCloseSectionModal = () => {
    setIsSectionModalOpen(false);
    setSectionFormData({
      courseId: cId,
      title: "",
      description: "",
      isPaid: false,
      isPublished: false,
      prerequisiteSectionIds: [],
      organizationId: auth.organizationId,
    });
  };

  const handleSectionInputChange = (e) => {
    const { name, value } = e.target;
    setSectionFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSectionSubmit = async (e) => {
    e.preventDefault();
    try {
      console.log("Section form data", sectionFormData);
      await addSection(sectionFormData);
      fetchSections();
      handleCloseSectionModal();
    } catch (error) {
      console.error("Error creating section:", error);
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
    fetchSections(); // re-fetch sections to update UI
  };

  const handleOpenContentModal = (sectionId) => {
    setContentFormData((prev) => ({ ...prev, sectionId }));
    setIsContentModalOpen(true);
  };

  const handleCloseContentModal = () => {
    setIsContentModalOpen(false);
    setContentFormData({
      title: "",
      description: "",
      contentType: "RECORDED",
      videoUrl: "",
      thumbnailUrl: "",
      duration: "",
      startTime: "",
      endTime: "",
      organizationId: auth.organizationId,
      courseId: cId,
      sectionId: null,
      isPublished: false,
      isGlobal: false,
    });
  };

  const handleContentInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setContentFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleContentSubmit = async (e) => {
    e.preventDefault();
    try {
      // Sanitize fields to match backend Java types
      let cleanDuration = null;
      if (contentFormData.duration) {
        if (typeof contentFormData.duration === "string") {
          if (contentFormData.duration.includes(":")) {
            cleanDuration = parseInt(contentFormData.duration.split(":")[0], 10);
          } else {
            cleanDuration = parseInt(contentFormData.duration, 10);
          }
        } else {
          cleanDuration = Math.floor(contentFormData.duration);
        }
        if (isNaN(cleanDuration)) {
          cleanDuration = null;
        }
      }

      const sanitizedData = {
        ...contentFormData,
        duration: cleanDuration,
        startTime: contentFormData.startTime ? contentFormData.startTime : null,
        endTime: contentFormData.endTime ? contentFormData.endTime : null,
      };

      console.log("Submitting Sanitized Content (Maang/Mnc):", sanitizedData);
      await addContent(sanitizedData);
      fetchContents();
      handleCloseContentModal();
    } catch (error) {
      console.error("Error creating content:", error);
    }
  };

  const handleDeleteContent = async (contentId) => {
    await deleteContent(contentId);
    fetchContents();
  };

  const togglePublishContent = async (contentId, shouldPublish) => {
    try {
      if (shouldPublish) {
        await publishContent(contentId);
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

  return (
    <div className="py-5 px-4 md:px-8 lg:px-10 min-h-screen bg-transparent w-full font-inter text-slate-800 transition-colors duration-300">
      
      {/* Bento Header Grid */}
      <div className="grid grid-cols-12 gap-6 mb-8 mt-4">
        {/* Header Title Banner (col-span-8) */}
        <div className="col-span-12 lg:col-span-8 rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none" />
          <div className="relative z-10 max-w-lg">
            <div className="flex items-center gap-2 mb-3">
              <span className="p-2 bg-primary/5 text-primary rounded-xl border border-primary/10">
                <Award size={16} />
              </span>
              <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Maang Portal</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">
              MAANG & MNC Preparation
            </h1>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Manage preparation tracks, company modules, coding sections, and question banks.
            </p>
          </div>
          <button
            onClick={handleOpenSectionModal}
            className="brand-btn-primary px-6 py-3 text-xs whitespace-nowrap shrink-0 relative z-10 shadow-md border-0 cursor-pointer"
          >
            + Add Company
          </button>
        </div>

        {/* Info Box (col-span-4) */}
        <div className="col-span-12 lg:col-span-4 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <div className="absolute bottom-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mb-8 -mr-8 pointer-events-none" />
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Modules Overview</span>
            <span className="text-[10px] font-bold bg-emerald-500 text-white px-2 py-0.5 rounded-full">
              Active Tracks
            </span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-605">
              <span>Total Active Sections</span>
              <span className="font-bold text-slate-800">{sections.length}</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div className="bg-primary h-full rounded-full" style={{ width: "70%" }} />
            </div>
          </div>
        </div>
      </div>

      {/* Render all sections with their respective contents */}
      <div className="grid grid-cols-1 gap-8 max-w-7xl mx-auto">
        {sections.map((section) => (
          <MaangSectionCard
            key={section.id}
            section={section}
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
          />
        ))}
      </div>

      {/* Section Modal */}
      {isSectionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 p-4">
          <div className="brand-card p-6 w-full max-w-md bg-white relative">
            <button
              onClick={handleCloseSectionModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold"
            >
              ✕
            </button>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Add New Company</h2>
            <form onSubmit={handleSectionSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">COMPANY NAME / TITLE</label>
                <input
                  type="text"
                  name="title"
                  value={sectionFormData.title}
                  onChange={handleSectionInputChange}
                  placeholder="e.g. Google, Meta"
                  className="brand-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">DESCRIPTION</label>
                <textarea
                  name="description"
                  value={sectionFormData.description}
                  onChange={handleSectionInputChange}
                  placeholder="Brief overview of preparation scope..."
                  className="brand-input resize-none"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  className="brand-btn-secondary px-4 py-2 text-xs"
                  onClick={handleCloseSectionModal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="brand-btn-primary px-5 py-2 text-xs"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Content Modal */}
      {isContentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 p-4">
          <div className="brand-card p-6 w-full max-w-md bg-white relative">
            <button
              onClick={handleCloseContentModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold"
            >
              ✕
            </button>
            <h2 className="text-xl font-bold text-gray-900 mb-6">Add New Content</h2>
            <form onSubmit={handleContentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">CONTENT TITLE</label>
                <input
                  type="text"
                  name="title"
                  value={contentFormData.title}
                  onChange={handleContentInputChange}
                  placeholder="e.g. System Design Mock"
                  className="brand-input"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">DESCRIPTION</label>
                <textarea
                  name="description"
                  value={contentFormData.description}
                  onChange={handleContentInputChange}
                  placeholder="Describe the content scope..."
                  className="brand-input resize-none"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  className="brand-btn-secondary px-4 py-2 text-xs"
                  onClick={handleCloseContentModal}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="brand-btn-primary px-5 py-2 text-xs"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MangAndMnc;

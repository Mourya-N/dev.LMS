import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { ChevronDown, ChevronRight, PlayCircle } from "lucide-react";
import { getSections, getContents } from "../../../services/StudentService";
import { useAuth } from "../../../context/AuthContext";
import { updateContent } from "../../../services/OrgAdminService";
import { toast } from "react-toastify";

function CourseCurriculam() {
  const { id: courseId } = useParams();

  const [loadingSections, setLoadingSections] = useState(true);
  const [loadingContents, setLoadingContents] = useState(false);

  const [sections, setSections] = useState([]);
  const [contentsBySection, setContentsBySection] = useState({}); // { [sectionId]: Content[] }
  const [open, setOpen] = useState({}); // sectionId -> boolean
  const [selected, setSelected] = useState(null); // { title, videoUrl }
  const finalVideoUrl = useMemo(() => {
    const url = selected?.videoUrl || "";
    if (url.startsWith("/api/")) {
      return `http://localhost:8080${url}`;
    }
    return url;
  }, [selected?.videoUrl]);
  const { auth } = useAuth();
  const isAdmin = auth?.role === "ORG_ADMIN" || auth?.role === "SUPER_ADMIN";

  const [showEditContentModal, setShowEditContentModal] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editVideoUrl, setEditVideoUrl] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editContentType, setEditContentType] = useState("RECORDED");
  const [updatingContent, setUpdatingContent] = useState(false);

  useEffect(() => {
    let mounted = true;

    const fetchAll = async () => {
      if (!courseId) return;

      // 1) Sections
      setLoadingSections(true);
      try {
        const secRes = await getSections(courseId);
        const secs = Array.isArray(secRes.data) ? secRes.data : [];
        if (!mounted) return;

        setSections(secs);
        if (secs.length) setOpen({ [secs[0].id]: true });

        // 2) Contents for each section (separate state)
        setLoadingContents(true);
        const entries = await Promise.all(
          secs.map(async (s) => {
            try {
              const contRes = await getContents(s.id);
              const list = Array.isArray(contRes.data) ? contRes.data : [];
              const sorted = [...list].sort((a, b) => {
                const seqA = a.sequenceNumber !== null && a.sequenceNumber !== undefined && a.sequenceNumber !== "" ? Number(a.sequenceNumber) : Infinity;
                const seqB = b.sequenceNumber !== null && b.sequenceNumber !== undefined && b.sequenceNumber !== "" ? Number(b.sequenceNumber) : Infinity;
                if (seqA !== seqB) return seqA - seqB;
                return Number(a.id) - Number(b.id);
              });
              return [s.id, sorted];
            } catch {
              return [s.id, []];
            }
          })
        );
        if (!mounted) return;

        const map = Object.fromEntries(entries);
        setContentsBySection(map);

        // Default select first playable content
        const firstPlayable =
          secs.flatMap((s) => map[s.id] || []).find((c) => !!c.videoUrl) ||
          null;
        if (firstPlayable) {
          setSelected({
            title: firstPlayable.title || "Untitled",
            videoUrl: firstPlayable.videoUrl,
          });
        }
      } finally {
        if (mounted) {
          setLoadingSections(false);
          setLoadingContents(false);
        }
      }
    };

    fetchAll();
    return () => {
      mounted = false;
    };
  }, [courseId]);

  const isFileVideo = (url = "") => /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);

  const getEmbedUrl = (url = "") => {
    try {
      if (/youtu\.be|youtube\.com/i.test(url)) {
        const idMatch =
          url.match(/(?:youtu\.be\/|v=)([A-Za-z0-9_-]{11})/) ||
          url.match(/\/embed\/([A-Za-z0-9_-]{11})/);
        const vid = idMatch?.[1];
        return vid ? `https://www.youtube.com/embed/${vid}` : null;
      }
      if (/vimeo\.com/i.test(url)) {
        const idMatch = url.match(/vimeo\.com\/(\d+)/);
        const vid = idMatch?.[1];
        return vid ? `https://player.vimeo.com/video/${vid}` : null;
      }
      return null;
    } catch {
      return null;
    }
  };

  const embedUrl = useMemo(() => getEmbedUrl(selected?.videoUrl), [selected]);

  const toggleSection = (sectionId) =>
    setOpen((p) => ({ ...p, [sectionId]: !p[sectionId] }));

  const onPickContent = (content) => {
    if (!content?.videoUrl) return;
    setSelected({
      title: content.title || "Untitled",
      videoUrl: content.videoUrl,
    });
  };

  const handleEditContentSubmit = async (e) => {
    e.preventDefault();
    if (!editTitle.trim()) {
      toast.warning("Title is required");
      return;
    }
    try {
      setUpdatingContent(true);
      await updateContent(editingContent.id, {
        courseId: editingContent.courseId,
        sectionId: editingContent.sectionId,
        organizationId: editingContent.organizationId || auth?.organizationId,
        title: editTitle,
        videoUrl: editVideoUrl,
        description: editDescription,
        contentType: editContentType || editingContent.contentType || "RECORDED",
        sequenceNumber: editingContent.sequenceNumber,
        isPublished: editingContent.isPublished
      });
      toast.success("Content updated successfully!");
      setShowEditContentModal(false);
      setEditingContent(null);
      
      const contRes = await getContents(editingContent.sectionId);
      const list = Array.isArray(contRes.data) ? contRes.data : [];
      const sorted = [...list].sort((a, b) => {
        const seqA = a.sequenceNumber !== null && a.sequenceNumber !== undefined && a.sequenceNumber !== "" ? Number(a.sequenceNumber) : Infinity;
        const seqB = b.sequenceNumber !== null && b.sequenceNumber !== undefined && b.sequenceNumber !== "" ? Number(b.sequenceNumber) : Infinity;
        if (seqA !== seqB) return seqA - seqB;
        return Number(a.id) - Number(b.id);
      });
      setContentsBySection(prev => ({
        ...prev,
        [editingContent.sectionId]: sorted
      }));
      
      if (selected?.videoUrl === editingContent.videoUrl) {
        setSelected({
          title: editTitle,
          videoUrl: editVideoUrl
        });
      }
    } catch (error) {
      console.error("Error updating content:", error);
      toast.error("Failed to update content");
    } finally {
      setUpdatingContent(false);
    }
  };

  // Loading skeleton
  if (loadingSections) {
    return (
      <div className="p-6">
        <h1 className="m-10 text-2xl font-semibold">Course Curriculum</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <div className="h-16 bg-gray-100 rounded animate-pulse" />
            <div className="h-16 bg-gray-100 rounded animate-pulse" />
            <div className="h-16 bg-gray-100 rounded animate-pulse" />
          </div>
          <div className="lg:col-span-1">
            <div className="h-64 bg-gray-100 rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 bg-transparent">
      <h1 className="mb-6 text-2xl md:text-3xl font-bold text-gray-950 tracking-tight">Course Curriculum</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: Sections & Contents */}
        <div className="lg:col-span-2 space-y-4">
          {sections.length === 0 ? (
            <p className="text-gray-500">No sections available.</p>
          ) : (
            sections.map((section) => {
              const contents = contentsBySection[section.id] || [];
              const isSectionOpen = !!open[section.id];
              return (
                <div
                  key={section.id}
                  className="brand-card shadow-sm hover:shadow-md border border-purple-100/50 overflow-hidden bg-white/95 transition-all duration-300"
                >
                  {/* Section Header */}
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-purple-50/20 transition-colors"
                  >
                    <div className={`font-semibold text-base transition-colors ${isSectionOpen ? "text-primary" : "text-gray-850"}`}>
                      {section.title || "Untitled Section"}
                    </div>
                    {isSectionOpen ? (
                      <ChevronDown className="w-5 h-5 text-primary" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-500" />
                    )}
                  </button>

                  {/* Contents */}
                  {isSectionOpen && (
                    <div className="px-4 pb-4 bg-purple-50/10 border-t border-purple-100/50">
                      {loadingContents ? (
                        <div className="px-2 py-4 text-sm text-gray-500">
                          Loading contents…
                        </div>
                      ) : contents.length === 0 ? (
                        <div className="px-2 py-4 text-sm text-gray-500">
                          No contents in this section.
                        </div>
                      ) : (
                        <ul className="divide-y divide-purple-100/40 space-y-1 pt-2">
                          {contents.map((c) => {
                            const active = selected?.videoUrl === c.videoUrl;
                            return (
                              <li key={c.id} className="border-none">
                                <div className={`flex items-center justify-between p-2 rounded-xl transition-all ${
                                  active ? "bg-purple-50/70 border border-purple-100/60 shadow-sm" : "hover:bg-purple-50/20"
                                }`}>
                                  <button
                                    onClick={() => onPickContent(c)}
                                    className="grow flex items-center gap-3 px-2 py-2.5 text-left cursor-pointer"
                                  >
                                    <span className="shrink-0">
                                      <PlayCircle
                                        className={`w-5 h-5 ${
                                          active
                                            ? "text-primary animate-pulse"
                                            : "text-gray-400"
                                        }`}
                                      />
                                    </span>
                                    <div className="grow">
                                      <div
                                        className={`text-sm font-medium ${
                                          active
                                            ? "text-purple-700 font-bold"
                                            : "text-gray-800"
                                        }`}
                                      >
                                        {c.title || "Untitled Content"}
                                      </div>
                                      <div className="text-xxs text-gray-400 break-all font-mono">
                                        {c.videoUrl || "No video URL"}
                                      </div>
                                    </div>
                                  </button>
                                  {isAdmin && (
                                    <button
                                      onClick={() => {
                                        setEditingContent(c);
                                        setEditTitle(c.title || "");
                                        setEditVideoUrl(c.videoUrl || "");
                                        setEditDescription(c.description || "");
                                        setEditContentType(c.contentType || "RECORDED");
                                        setShowEditContentModal(true);
                                      }}
                                      className="brand-btn-secondary px-3 py-1.5 text-xxs shrink-0 cursor-pointer"
                                    >
                                      Edit
                                    </button>
                                  )}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* RIGHT: Video Player */}
        <div className="lg:col-span-1">
          <div className="sticky top-4">
            <div className="brand-card overflow-hidden bg-black shadow-lg shadow-purple-500/5 border-0">
              {selected?.videoUrl ? (
                embedUrl ? (
                  <iframe
                    key={embedUrl}
                    src={embedUrl}
                    title={selected.title}
                    className="w-full aspect-video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : isFileVideo(selected.videoUrl) ? (
                  <div onContextMenu={(e) => e.preventDefault()} className="w-full aspect-video select-none">
                    <video
                      key={finalVideoUrl}
                      src={finalVideoUrl}
                      controls
                      controlsList="nodownload"
                      disablePictureInPicture
                      onContextMenu={(e) => e.preventDefault()}
                      className="w-full h-full bg-black"
                    />
                  </div>
                ) : (
                  <div className="aspect-video flex items-center justify-center text-white/80 p-6 text-center">
                    This URL can’t be embedded. Use a direct video file
                    (.mp4/.webm/.ogg) or a YouTube/Vimeo link.
                  </div>
                )
              ) : (
                <div className="aspect-video flex items-center justify-center text-white/80 p-6 text-center">
                  Select a lesson to start playing.
                </div>
              )}
            </div>
            <div className="brand-card p-4 mt-4 bg-white/95 text-gray-900 font-semibold text-sm">
              {selected?.title || "No content selected"}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Content Modal */}
      {showEditContentModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl relative border border-gray-100 animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Edit Lesson Content</h3>
            
            <form onSubmit={handleEditContentSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="brand-input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Video URL (YouTube/Vimeo or Direct MP4)</label>
                <input
                  type="text"
                  value={editVideoUrl}
                  onChange={(e) => setEditVideoUrl(e.target.value)}
                  className="brand-input"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="brand-input"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Content Type</label>
                <select
                  value={editContentType}
                  onChange={(e) => setEditContentType(e.target.value)}
                  className="brand-input"
                >
                  <option value="RECORDED">RECORDED</option>
                  <option value="LIVE">LIVE</option>
                </select>
              </div>

              {/* Actions */}
              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditContentModal(false);
                    setEditingContent(null);
                  }}
                  className="px-4 py-2 text-sm font-semibold text-gray-500 hover:text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingContent}
                  className="brand-btn-primary px-5 py-2 text-sm cursor-pointer"
                >
                  {updatingContent ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseCurriculam;

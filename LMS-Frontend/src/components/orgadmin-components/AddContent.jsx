import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { getVideos } from "../../services/OrgAdminService";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";
import SearchableSelect from "../common-components/SearchableSelect";
import { getWordCount } from "../../utils/textUtils";

function AddContent() {
  const { cId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { auth } = useAuth();
  const fileInputRef = useRef(null);

  const sectionId = searchParams.get("sectionId");
  const contentId = searchParams.get("contentId");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    contentType: "RECORDED",
    videoUrl: "",
    thumbnailUrl: "",
    duration: "",
    sequenceNumber: "",
    startTime: "",
    endTime: "",
    organizationId: auth?.organizationId || "",
    courseId: cId || "",
    sectionId: sectionId || "",
    isPublished: true,
    isGlobal: false,
    file: null,
  });

  const [courseVideos, setCourseVideos] = useState([]);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);

  const [courseTagFilter, setCourseTagFilter] = useState("");
  const [subjectTagFilter, setSubjectTagFilter] = useState("");
  const [topicTagFilter, setTopicTagFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const uniqueCourseTags = [...new Set(courseVideos.map(v => v.courseTag).filter(Boolean))];
  const uniqueSubjectTags = [...new Set(courseVideos.map(v => v.subjectTag).filter(Boolean))];
  const uniqueTopicTags = [...new Set(courseVideos.map(v => v.topicTag).filter(Boolean))];

  const filteredVideosList = courseVideos.filter((video) => {
    const matchesCourse = !courseTagFilter || video.courseTag === courseTagFilter;
    const matchesSubject = !subjectTagFilter || video.subjectTag === subjectTagFilter;
    const matchesTopic = !topicTagFilter || video.topicTag === topicTagFilter;
    const matchesSearch = !searchQuery || (video.fileName && video.fileName.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCourse && matchesSubject && matchesTopic && matchesSearch;
  });

  useEffect(() => {
    if (auth?.organizationId) {
      fetchOrgVideos(auth.organizationId);
    }
  }, [auth?.organizationId]);

  useEffect(() => {
    if (cId && contentId) {
      fetchContentDetails(cId, contentId);
    }
  }, [cId, contentId]);

  const fetchOrgVideos = async (orgId) => {
    try {
      const res = await getVideos(orgId);
      setCourseVideos(res || []);
    } catch (err) {
      console.error("Error fetching organization videos:", err);
    }
  };

  const fetchContentDetails = async (courseId, id) => {
    try {
      const res = await axiosInstance.get(`/contents/course/${courseId}`);
      const found = res.data.find(c => String(c.id) === String(id));
      if (found) {
        setFormData({
          title: found.title || "",
          description: found.description || "",
          contentType: found.contentType || "RECORDED",
          videoUrl: found.videoUrl || "",
          thumbnailUrl: found.thumbnailUrl || "",
          duration: found.duration || "",
          sequenceNumber: found.sequenceNumber || "",
          startTime: found.startTime || "",
          endTime: found.endTime || "",
          organizationId: found.organizationId || auth?.organizationId || "",
          courseId: courseId,
          sectionId: found.sectionId || "",
          isPublished: found.isPublished ?? true,
          isGlobal: found.isGlobal ?? false,
          file: null,
        });
      }
    } catch (err) {
      console.error("Error fetching content details:", err);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    const finalValue =
      type === "checkbox" ? checked : type === "file" ? files[0] : value;

    setFormData((prev) => ({
      ...prev,
      [name]: finalValue,
    }));
  };

  const handleThumbnailUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploadingThumbnail(true);

      // 1. Get Cloudinary signature from backend
      const sigRes = await axiosInstance.post(
        `/storage/cloudinary/signature?resourceType=image&courseId=${cId || formData.courseId}`
      );
      const signatureData = sigRes.data;

      // 2. Upload directly to Cloudinary
      const uploadData = new FormData();
      uploadData.append("file", file);
      uploadData.append("api_key", signatureData.apiKey);
      uploadData.append("timestamp", signatureData.timestamp);
      uploadData.append("signature", signatureData.signature);
      uploadData.append("folder", signatureData.folder);

      const uploadRes = await fetch(signatureData.uploadUrl, {
        method: "POST",
        body: uploadData,
      });

      if (!uploadRes.ok) {
        const errJson = await uploadRes.json().catch(() => ({}));
        throw new Error(errJson.error?.message || `Cloudinary upload failed with status ${uploadRes.status}`);
      }

      const uploadResultData = await uploadRes.json();
      console.log("Uploaded thumbnail to Cloudinary:", uploadResultData);

      // 3. Complete upload on backend
      await axiosInstance.post("/storage/cloudinary/complete", {
        fileName: file.name,
        publicId: uploadResultData.public_id,
        secureUrl: uploadResultData.secure_url,
        mediaType: "IMAGE",
        courseId: cId || formData.courseId,
        fileSize: file.size,
      });

      // 4. Update state
      setFormData((prev) => ({
        ...prev,
        thumbnailUrl: uploadResultData.secure_url,
      }));

      alert("Thumbnail uploaded successfully!");
    } catch (err) {
      console.error("Thumbnail upload failed:", err);
      alert("Thumbnail upload failed");
    } finally {
      setUploadingThumbnail(false);
    }
  };

  const handleClearFile = () => {
    setFormData((prev) => ({ ...prev, file: null }));
    if (fileInputRef.current) {
      fileInputRef.current.value = null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const descWordCount = getWordCount(formData.description);
      if (descWordCount > 250) {
        alert(`Description cannot exceed 250 words (currently ${descWordCount} words).`);
        return;
      }
      // Sanitize fields to match backend Java types
      let cleanDuration = null;
      if (formData.duration) {
        if (typeof formData.duration === "string") {
          if (formData.duration.includes(":")) {
            cleanDuration = parseInt(formData.duration.split(":")[0], 10);
          } else {
            cleanDuration = parseInt(formData.duration, 10);
          }
        } else {
          cleanDuration = Math.floor(formData.duration);
        }
        if (isNaN(cleanDuration)) {
          cleanDuration = null;
        }
      }

      const sanitizedData = {
        title: formData.title,
        description: formData.description,
        contentType: formData.contentType,
        videoUrl: formData.videoUrl,
        thumbnailUrl: formData.thumbnailUrl,
        duration: cleanDuration,
        sequenceNumber: formData.sequenceNumber ? parseInt(formData.sequenceNumber, 10) : null,
        startTime: formData.startTime ? formData.startTime : null,
        endTime: formData.endTime ? formData.endTime : null,
        organizationId: auth?.organizationId || formData.organizationId,
        courseId: cId || formData.courseId,
        sectionId: sectionId || formData.sectionId,
        isPublished: formData.isPublished,
        isGlobal: formData.isGlobal,
      };

      let savedContent;
      if (contentId) {
        const response = await axiosInstance.put(`/contents/${contentId}`, sanitizedData);
        savedContent = response.data;
      } else {
        const response = await axiosInstance.post(`/contents`, sanitizedData);
        savedContent = response.data;
      }

      // If file upload is specified
      if (formData.file && savedContent && savedContent.id) {
        const filePayload = new FormData();
        filePayload.append("file", formData.file);
        await axiosInstance.post(`/files/upload/${savedContent.id}`, filePayload, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      }

      alert(contentId ? "Content updated successfully!" : "Content created successfully!");
      navigate(`/orgadmin/courses/${cId}/syllabus`);
    } catch (err) {
      console.error("Failed to save content:", err);
      alert("Failed to save content. Please try again.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl border border-gray-100 shadow-xl my-6 animate-fade-in">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            {contentId ? "Edit Syllabus Content" : "Add New Syllabus Content"}
          </h2>
          <p className="text-xs text-gray-500 mt-1">Configure structure, type, attachments and scheduling</p>
        </div>
        <button
          type="button"
          onClick={() => navigate(`/orgadmin/courses/${cId}/syllabus`)}
          className="text-gray-400 hover:text-gray-650 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Introduction to Programming"
            className="brand-input w-full p-2.5 border rounded-lg bg-gray-50/20"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Provide a detailed description of the lecture topic..."
            className="brand-input w-full p-2.5 border rounded-lg h-24 bg-gray-50/20"
          />
          <div className={`text-xs mt-1 font-semibold ${getWordCount(formData.description) > 250 ? "text-red-500" : "text-slate-400"}`}>
            Word count: {getWordCount(formData.description)} / 250
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 bg-gray-50/50 rounded-xl border border-gray-150/40">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Content Delivery Type</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer font-medium text-sm text-gray-700">
                <input
                  type="radio"
                  name="contentType"
                  value="LIVE"
                  checked={formData.contentType === "LIVE"}
                  onChange={handleChange}
                  className="w-4 h-4 text-violet-650 focus:ring-violet-650"
                />
                Live Session
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-medium text-sm text-gray-700">
                <input
                  type="radio"
                  name="contentType"
                  value="RECORDED"
                  checked={formData.contentType === "RECORDED"}
                  onChange={handleChange}
                  className="w-4 h-4 text-violet-650 focus:ring-violet-650"
                />
                Recorded Video
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Duration (in minutes)</label>
            <input
              type="number"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              placeholder="e.g. 45"
              className="brand-input w-full p-2.5 border rounded-lg bg-gray-50/20"
            />
          </div>
        </div>

        {formData.contentType === "RECORDED" && (
          <div className="p-4 bg-primary/5/20 border border-primary/10/50 rounded-xl flex flex-col gap-3">
            <label className="block text-xs font-bold text-gray-650 uppercase tracking-wider">Attach Course Video</label>
            
            {/* Tag Filters */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-3 bg-white border border-gray-150 rounded-lg shadow-sm">
              <div className="flex flex-col gap-0.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase">Search</label>
                <input
                  type="text"
                  placeholder="Search name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-2 py-1 text-xs border rounded bg-white w-full"
                />
              </div>

              <div className="flex flex-col gap-0.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase">Course Tag</label>
                <SearchableSelect
                  value={courseTagFilter}
                  onChange={setCourseTagFilter}
                  placeholder="All"
                  options={[
                    { value: "", label: "All" },
                    ...uniqueCourseTags.map(tag => ({ value: tag, label: tag }))
                  ]}
                />
              </div>

              <div className="flex flex-col gap-0.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase">Subject Tag</label>
                <SearchableSelect
                  value={subjectTagFilter}
                  onChange={setSubjectTagFilter}
                  placeholder="All"
                  options={[
                    { value: "", label: "All" },
                    ...uniqueSubjectTags.map(tag => ({ value: tag, label: tag }))
                  ]}
                />
              </div>

              <div className="flex flex-col gap-0.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase">Topic Tag</label>
                <SearchableSelect
                  value={topicTagFilter}
                  onChange={setTopicTagFilter}
                  placeholder="All"
                  options={[
                    { value: "", label: "All" },
                    ...uniqueTopicTags.map(tag => ({ value: tag, label: tag }))
                  ]}
                />
              </div>
            </div>

            <SearchableSelect
              value={formData.videoUrl}
              onChange={(val) => setFormData(prev => ({ ...prev, videoUrl: val }))}
              placeholder={`Select a video (${filteredVideosList.length} matches)...`}
              options={[
                { value: "", label: `Select a video (${filteredVideosList.length} matches)...` },
                ...filteredVideosList.map((video) => ({
                  value: video.url,
                  label: `${video.fileName} ${video.courseTag ? `[Course: ${video.courseTag}]` : ""}`
                }))
              ]}
            />
            {courseVideos.length === 0 && (
              <p className="text-xs text-amber-600 mt-1">
                No videos uploaded for this organization yet. Please upload videos first in the Media Library.
              </p>
            )}
          </div>
        )}

        {/* Thumbnail Image */}
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-150/40 flex flex-col gap-2">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Thumbnail Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleThumbnailUpload}
            className="border border-gray-200 cursor-pointer rounded bg-white text-xs w-full file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary/5 file:text-violet-750 hover:file:bg-violet-100"
            disabled={uploadingThumbnail}
          />
          {uploadingThumbnail && (
            <span className="text-xs text-primary animate-pulse">Uploading thumbnail...</span>
          )}
          {formData.thumbnailUrl && (
            <div className="mt-2 flex flex-col gap-1">
              <span className="text-[10px] text-gray-400">Preview:</span>
              <img
                src={formData.thumbnailUrl}
                alt="Thumbnail Preview"
                className="w-32 h-20 object-cover rounded border"
              />
            </div>
          )}
        </div>

        {/* Checkboxes */}
        <div className="flex gap-6 p-1">
          <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-gray-600">
            <input
              type="checkbox"
              name="isPublished"
              checked={formData.isPublished}
              onChange={handleChange}
              className="w-4 h-4 text-violet-650 rounded focus:ring-violet-650"
            />
            Publish immediately
          </label>
        </div>

        <div className="flex gap-3 justify-end pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={() => navigate(`/orgadmin/courses/${cId}/syllabus`)}
            className="px-4 py-2 bg-gray-100 text-gray-600 text-sm font-bold rounded-lg hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-[#8349df] transition-colors"
          >
            {contentId ? "Save Changes" : "Create Content"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddContent;

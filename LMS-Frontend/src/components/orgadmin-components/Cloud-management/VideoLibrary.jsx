import React, { useEffect, useState, useRef } from "react";
import {
  getImages,
  getVideos,
  getAllCourses,
  getRawFiles,
  deleteCloudinaryMedia,
} from "../../../services/OrgAdminService";
import { useAuth } from "../../../context/AuthContext";
import PageHeader from "../../common-components/PageHeader";
import axiosInstance from "../../../utils/axiosInstance";
import axios from "axios";
import { Upload, FileVideo, CheckCircle, AlertCircle, FolderOpen, Trash2 } from "lucide-react";
import { toast } from "react-toastify";

function VideoLibrary() {
  const { auth } = useAuth();
  const [videos, setVideos] = useState([]);
  const [images, setImages] = useState([]);
  const [rawFiles, setRawFiles] = useState([]);
  const [courses, setCourses] = useState([]);
  const [courseTagInput, setCourseTagInput] = useState("");
  const [subjectTagInput, setSubjectTagInput] = useState("");
  const [topicTagInput, setTopicTagInput] = useState("");
  const [fileNameInput, setFileNameInput] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(""); // store the last copied URL
  const [activeTab, setActiveTab] = useState(
    () => localStorage.getItem("activeTab") || "videos"
  );

  // Bulk Upload States
  const [uploadMode, setUploadMode] = useState("single"); // "single" or "bulk"
  const [bulkFiles, setBulkFiles] = useState([]); // array of { file, status, progress, error }
  const [bulkUploading, setBulkUploading] = useState(false);

  const fileInputRef = useRef(null); // 👈 create ref for file input

  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);
  }, [activeTab]);

  const fetchVideos = async () => {
    try {
      const response = await getVideos(auth.organizationId);
      setVideos(response || []);
      console.log("ALL VIDEOS", response);
    } catch (err) {
      console.error("Error fetching videos:", err);
    }
  };

  const fetchImages = async () => {
    try {
      const response = await getImages(auth.organizationId);
      setImages(response || []);
      console.log("ALL Images", response);
    } catch (err) {
      console.error("Error fetching images:", err);
    }
  };

  const fetchRawFiles = async () => {
    try {
      const response = await getRawFiles(auth.organizationId);
      setRawFiles(response || []);
      console.log("ALL Documents", response);
    } catch (err) {
      console.error("Error fetching documents:", err);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await getAllCourses(auth.organizationId);
      setCourses(response.data || []);
      console.log("ALL COURSES", response.data);
    } catch (err) {
      console.error("Error fetching courses:", err);
    }
  };

  useEffect(() => {
    if (auth.organizationId) {
      fetchVideos();
      fetchImages();
      fetchRawFiles();
      fetchCourses();
    }
  }, [auth.organizationId]);

  // Upload media via Cloudinary signature + upload + complete
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("Select a file first");
    if (!fileNameInput.trim()) return alert("Please enter a name for the file");

    try {
      setLoading(true);

      // Determine resource type based on file type
      let resourceType = "raw";
      if (file.type.startsWith("image/")) {
        resourceType = "image";
      } else if (file.type.startsWith("video/")) {
        resourceType = "video";
      }

      // 1. Fetch Cloudinary signature from backend
      const sigRes = await axiosInstance.post(
        `/storage/cloudinary/signature?resourceType=${resourceType}`
      );
      const signatureData = sigRes.data;

      // 2. Upload to Cloudinary directly
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signatureData.apiKey);
      formData.append("timestamp", signatureData.timestamp);
      formData.append("signature", signatureData.signature);
      formData.append("folder", signatureData.folder);

      const uploadRes = await fetch(signatureData.uploadUrl, {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        const errJson = await uploadRes.json().catch(() => ({}));
        throw new Error(errJson.error?.message || `Cloudinary upload failed with status ${uploadRes.status}`);
      }

      const uploadData = await uploadRes.json();
      console.log("Cloudinary Upload Response:", uploadData);

      // 3. Notify backend completion to save metadata
      await axiosInstance.post("/storage/cloudinary/complete", {
        fileName: fileNameInput.trim(),
        publicId: uploadData.public_id,
        secureUrl: uploadData.secure_url,
        mediaType: resourceType.toUpperCase(),
        courseId: "",
        fileSize: file.size,
        courseTag: courseTagInput.trim(),
        subjectTag: subjectTagInput.trim(),
        topicTag: topicTagInput.trim(),
      });

      alert("File uploaded successfully to Cloudinary");

      setFile(null);
      setFileNameInput("");
      setCourseTagInput("");
      setSubjectTagInput("");
      setTopicTagInput("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      fetchVideos();
      fetchImages();
      fetchRawFiles();
    } catch (err) {
      console.error("Upload failed:", err);
      alert("Upload failed: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleBulkFileChange = (e) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files).map((file) => ({
        file,
        status: "pending",
        progress: 0,
        error: "",
      }));
      setBulkFiles(filesArray);
    }
  };

  const handleBulkUpload = async (e) => {
    e.preventDefault();
    if (bulkFiles.length === 0) return alert("Please select at least one file to upload");

    setBulkUploading(true);
    
    for (let i = 0; i < bulkFiles.length; i++) {
      const current = bulkFiles[i];
      if (current.status === "success") continue;

      setBulkFiles((prev) =>
        prev.map((item, idx) =>
          idx === i ? { ...item, status: "uploading" } : item
        )
      );

      try {
        const fileObj = current.file;
        let resourceType = "video";
        if (fileObj.type.startsWith("image/")) {
          resourceType = "image";
        } else if (!fileObj.type.startsWith("video/")) {
          resourceType = "raw";
        }

        // 1. Fetch Cloudinary signature
        const sigRes = await axiosInstance.post(
          `/storage/cloudinary/signature?resourceType=${resourceType}`
        );
        const signatureData = sigRes.data;

        // 2. Upload to Cloudinary directly
        const formData = new FormData();
        formData.append("file", fileObj);
        formData.append("api_key", signatureData.apiKey);
        formData.append("timestamp", signatureData.timestamp);
        formData.append("signature", signatureData.signature);
        formData.append("folder", signatureData.folder);

        const uploadRes = await fetch(signatureData.uploadUrl, {
          method: "POST",
          body: formData,
        });

        if (!uploadRes.ok) {
          const errJson = await uploadRes.json().catch(() => ({}));
          throw new Error(errJson.error?.message || `Cloudinary upload failed with status ${uploadRes.status}`);
        }

        const uploadData = await uploadRes.json();

        // 3. Complete metadata
        const videoName = fileObj.name;

        await axiosInstance.post("/storage/cloudinary/complete", {
          fileName: videoName,
          publicId: uploadData.public_id,
          secureUrl: uploadData.secure_url,
          mediaType: resourceType.toUpperCase(),
          courseId: "",
          fileSize: fileObj.size,
          courseTag: courseTagInput.trim(),
          subjectTag: subjectTagInput.trim(),
          topicTag: topicTagInput.trim(),
        });

        setBulkFiles((prev) =>
          prev.map((item, idx) =>
            idx === i ? { ...item, status: "success", progress: 100 } : item
          )
        );
      } catch (err) {
        console.error(`Upload failed for file: ${current.file.name}`, err);
        setBulkFiles((prev) =>
          prev.map((item, idx) =>
            idx === i
              ? {
                  ...item,
                  status: "failed",
                  error: err.response?.data?.message || err.message,
                }
              : item
          )
        );
      }
    }

    setBulkUploading(false);
    fetchVideos();
    fetchImages();
    fetchRawFiles();
    toast.success("Bulk upload operation completed!");
  };

  // Copy URL function
  const handleCopyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(""), 2000); // reset after 2s
    } catch (err) {
      console.error("Failed to copy URL", err);
    }
  };

  const handleDeleteMedia = async (id, type) => {
    if (!window.confirm(`Are you sure you want to permanently delete this ${type}?`)) {
      return;
    }

    try {
      setLoading(true);
      await deleteCloudinaryMedia(id);
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} deleted successfully!`);
      
      // Refresh list based on type
      if (type === "video") {
        fetchVideos();
      } else if (type === "image") {
        fetchImages();
      } else {
        fetchRawFiles();
      }
    } catch (err) {
      console.error(`Failed to delete ${type}:`, err);
      toast.error(err.response?.data?.message || `Failed to delete ${type}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-[1440px] mx-auto">
      <PageHeader
        title="Media Library"
        subtitle="Upload and manage assets (videos, images, PDFs) across your courses using Cloudinary."
        icon={FolderOpen}
      />

      {/* Upload Toggle Buttons */}
      <div className="flex gap-4 mb-4 border-b border-gray-100 pb-3">
        <button
          onClick={() => { if (!loading && !bulkUploading) setUploadMode("single"); }}
          className={`pb-2 text-sm font-bold border-b-2 transition-all ${
            uploadMode === "single"
              ? "border-primary text-primary"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
          disabled={loading || bulkUploading}
        >
          Single File Upload
        </button>
        <button
          onClick={() => { if (!loading && !bulkUploading) setUploadMode("bulk"); }}
          className={`pb-2 text-sm font-bold border-b-2 transition-all ${
            uploadMode === "bulk"
              ? "border-primary text-primary"
              : "border-transparent text-gray-400 hover:text-gray-600"
          }`}
          disabled={loading || bulkUploading}
        >
          Bulk Video Upload
        </button>
      </div>

      {/* Upload Form */}
      <div className="brand-card p-6 mb-8 bg-white border rounded-xl shadow-sm">
        {uploadMode === "single" ? (
          <form
            onSubmit={handleUpload}
            className="flex flex-col md:flex-row gap-4 items-end"
          >
            {/* Course Tag Input */}
            <div className="flex flex-col gap-1 w-full md:w-1/5">
              <label className="text-xs font-semibold text-gray-500">Course Tag</label>
              <input
                type="text"
                placeholder="e.g. Java, Python"
                value={courseTagInput}
                onChange={(e) => setCourseTagInput(e.target.value)}
                className="brand-input text-sm border p-2 rounded w-full"
                disabled={loading}
              />
            </div>

            {/* Subject Tag Input */}
            <div className="flex flex-col gap-1 w-full md:w-1/5">
              <label className="text-xs font-semibold text-gray-500">Subject Tag</label>
              <input
                type="text"
                placeholder="e.g. OOP, Syntax"
                value={subjectTagInput}
                onChange={(e) => setSubjectTagInput(e.target.value)}
                className="brand-input text-sm border p-2 rounded w-full"
                disabled={loading}
              />
            </div>

            {/* Topic Tag Input */}
            <div className="flex flex-col gap-1 w-full md:w-1/5">
              <label className="text-xs font-semibold text-gray-500">Topic Tag</label>
              <input
                type="text"
                placeholder="e.g. Inheritance"
                value={topicTagInput}
                onChange={(e) => setTopicTagInput(e.target.value)}
                className="brand-input text-sm border p-2 rounded w-full"
                disabled={loading}
              />
            </div>

            {/* Name Input */}
            <div className="flex flex-col gap-1 w-full md:w-1/5">
              <label className="text-xs font-semibold text-gray-500">Display Name</label>
              <input
                type="text"
                placeholder="e.g. Intro Video"
                value={fileNameInput}
                onChange={(e) => setFileNameInput(e.target.value)}
                className="brand-input text-sm border p-2 rounded w-full"
                required
                disabled={loading}
              />
            </div>

            {/* File Picker */}
            <div className="flex flex-col gap-1 w-full md:w-1/5">
              <label className="text-xs font-semibold text-gray-500">Choose File</label>
              <input
                type="file"
                accept="video/*,image/*,application/pdf"
                ref={fileInputRef}
                onChange={(e) => setFile(e.target.files[0])}
                className="brand-input cursor-pointer text-sm w-full"
                disabled={loading}
                required
              />
            </div>

            <button
              type="submit"
              className={`brand-btn-primary px-6 py-2.5 w-full md:w-auto h-[40px] flex items-center justify-center ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={loading}
            >
              {loading ? "Uploading..." : "Upload File"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleBulkUpload} className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              {/* Course Tag Input */}
              <div className="flex flex-col gap-1 w-full md:w-1/5">
                <label className="text-xs font-semibold text-gray-500">Course Tag</label>
                <input
                  type="text"
                  placeholder="e.g. Java, Python"
                  value={courseTagInput}
                  onChange={(e) => setCourseTagInput(e.target.value)}
                  className="brand-input text-sm border p-2 rounded w-full"
                  disabled={bulkUploading}
                />
              </div>

              {/* Subject Tag Input */}
              <div className="flex flex-col gap-1 w-full md:w-1/5">
                <label className="text-xs font-semibold text-gray-500">Subject Tag</label>
                <input
                  type="text"
                  placeholder="e.g. OOP, Syntax"
                  value={subjectTagInput}
                  onChange={(e) => setSubjectTagInput(e.target.value)}
                  className="brand-input text-sm border p-2 rounded w-full"
                  disabled={bulkUploading}
                />
              </div>

              {/* Topic Tag Input */}
              <div className="flex flex-col gap-1 w-full md:w-1/5">
                <label className="text-xs font-semibold text-gray-500">Topic Tag</label>
                <input
                  type="text"
                  placeholder="e.g. Inheritance"
                  value={topicTagInput}
                  onChange={(e) => setTopicTagInput(e.target.value)}
                  className="brand-input text-sm border p-2 rounded w-full"
                  disabled={bulkUploading}
                />
              </div>

              {/* Multiple File Picker */}
              <div className="flex flex-col gap-1 w-full md:w-1/4">
                <label className="text-xs font-semibold text-gray-500">Select Videos (Multiple)</label>
                <input
                  type="file"
                  accept="video/*"
                  multiple
                  onChange={handleBulkFileChange}
                  className="brand-input cursor-pointer text-sm w-full"
                  disabled={bulkUploading}
                  required={bulkFiles.length === 0}
                />
              </div>

              <div className="flex gap-2 w-full md:w-auto">
                <button
                  type="submit"
                  className={`brand-btn-primary px-6 py-2.5 flex-1 md:flex-none h-[40px] flex items-center justify-center gap-1.5 ${
                    bulkUploading || bulkFiles.length === 0 ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                  disabled={bulkUploading || bulkFiles.length === 0}
                >
                  <Upload size={16} />
                  {bulkUploading ? "Uploading Batch..." : "Start Upload"}
                </button>

                <button
                  type="button"
                  onClick={() => setBulkFiles([])}
                  className="brand-btn-secondary px-4 py-2.5 h-[40px] flex items-center justify-center text-xs font-semibold border"
                  disabled={bulkUploading || bulkFiles.length === 0}
                >
                  Clear
                </button>
              </div>
            </div>

            {/* Bulk Files Status List */}
            {bulkFiles.length > 0 && (
              <div className="mt-4 border border-gray-100 rounded-xl overflow-hidden bg-slate-50/50 p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Upload Queue ({bulkFiles.length} files)
                </h3>
                
                <div className="max-h-60 overflow-y-auto space-y-2 pr-2">
                  {bulkFiles.map((item, idx) => {
                    const formatFileSize = (bytes) => {
                      if (bytes === 0) return "0 Bytes";
                      const k = 1024;
                      const dm = 1;
                      const sizes = ["Bytes", "KB", "MB", "GB"];
                      const i = Math.floor(Math.log(bytes) / Math.log(k));
                      return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
                    };

                    return (
                      <div
                        key={idx}
                        className="bg-white border border-gray-100 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm animate-fade-in"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileVideo className={`w-5 h-5 shrink-0 ${
                            item.status === 'success' ? 'text-emerald-500' :
                            item.status === 'failed' ? 'text-red-500' :
                            item.status === 'uploading' ? 'text-violet-500 animate-bounce' : 'text-gray-400'
                          }`} />
                          <div className="min-w-0">
                            <span className="font-bold text-xs text-gray-800 truncate block">
                              {item.file.name}
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium block">
                              {formatFileSize(item.file.size)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                          {item.status === "pending" && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-50 text-gray-500 border">
                              Pending
                            </span>
                          )}
                          {item.status === "uploading" && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/5 text-primary border border-primary/10 animate-pulse">
                              Uploading...
                            </span>
                          )}
                          {item.status === "success" && (
                            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1">
                              <CheckCircle size={12} /> Success
                            </span>
                          )}
                          {item.status === "failed" && (
                            <div className="text-right">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-100 flex items-center gap-1">
                                <AlertCircle size={12} /> Failed
                              </span>
                              {item.error && (
                                <span className="text-[8px] text-red-500 block mt-1 max-w-[150px] truncate" title={item.error}>
                                  {item.error}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </form>
        )}
      </div>

      {/* Toggle Buttons */}
      <div className="flex gap-3 mb-8 bg-gray-100/50 p-1.5 rounded-xl w-fit backdrop-blur-sm border border-gray-100">
        <button
          onClick={() => setActiveTab("videos")}
          className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === "videos"
              ? "bg-primary text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Videos
        </button>
        <button
          onClick={() => setActiveTab("images")}
          className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === "images"
              ? "bg-primary text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Images
        </button>
        <button
          onClick={() => setActiveTab("documents")}
          className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
            activeTab === "documents"
              ? "bg-primary text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Documents (PDF)
        </button>
      </div>

      {/* Loader while uploading */}
      {loading && (
        <div className="mb-6 text-center text-sm font-medium text-gray-500 animate-pulse">
          Uploading your file to Cloudinary, please wait...
        </div>
      )}

      {/* Media List */}
      {activeTab === "videos" ? (
        videos.length === 0 ? (
          <div className="brand-card text-center text-gray-500 py-16">
            No videos uploaded yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <div
                key={video.id}
                className="brand-card brand-card-hover overflow-hidden relative flex flex-col justify-between bg-white border rounded-xl shadow-sm p-4"
              >
                <div className="flex flex-col gap-3">
                  <div className="aspect-video w-full bg-primary/5/50 flex items-center justify-center rounded-lg border border-primary/10/40">
                    <svg className="w-12 h-12 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-gray-800 text-sm truncate">{video.fileName}</h3>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {video.courseTag && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary/5 text-primary border border-primary/10/40">
                        Course: {video.courseTag}
                      </span>
                    )}
                    {video.subjectTag && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100/40">
                        Subject: {video.subjectTag}
                      </span>
                    )}
                    {video.topicTag && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-100/40">
                        Topic: {video.topicTag}
                      </span>
                    )}
                  </div>
                </div>
                <div className="pt-3 flex gap-2 items-center mt-auto border-t border-gray-100/50">
                  <button
                    onClick={() => handleCopyUrl(video.url)}
                    className="brand-btn-secondary px-3 py-1.5 text-xs flex-1 border rounded text-center hover:bg-gray-50"
                  >
                    Copy URL
                  </button>
                  <button
                    onClick={() => handleDeleteMedia(video.id, "video")}
                    className="px-3 py-1.5 text-xs border rounded text-center hover:bg-red-50 text-red-500 border-red-200 hover:border-red-300 flex items-center justify-center gap-1 transition-all"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
                {copiedUrl === video.url && (
                  <span className="absolute top-3 right-3 bg-emerald-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm animate-fade-in">
                    URL copied!
                  </span>
                )}
              </div>
            ))}
          </div>
        )
      ) : activeTab === "images" ? (
        images.length === 0 ? (
          <div className="brand-card text-center text-gray-500 py-16">
            No images uploaded yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {images.map((image) => (
              <div
                key={image.id}
                className="brand-card brand-card-hover overflow-hidden relative flex flex-col justify-between bg-white border rounded-xl shadow-sm p-2"
              >
                <div>
                  <img
                    src={image.url}
                    alt={image.fileName}
                    className="w-full h-40 object-cover rounded-lg"
                  />
                </div>
                <div className="p-3 flex flex-col gap-2">
                  <h3 className="font-semibold text-gray-800 text-xs truncate">{image.fileName}</h3>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {image.courseTag && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-primary/5 text-primary border border-primary/10/40">
                        C: {image.courseTag}
                      </span>
                    )}
                    {image.subjectTag && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100/40">
                        S: {image.subjectTag}
                      </span>
                    )}
                    {image.topicTag && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-100/40">
                        T: {image.topicTag}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2 items-center mt-1">
                    <button
                      onClick={() => handleCopyUrl(image.url)}
                      className="brand-btn-secondary px-3 py-1.5 text-xs flex-1 border rounded text-center hover:bg-gray-50"
                    >
                      Copy URL
                    </button>
                    <button
                      onClick={() => handleDeleteMedia(image.id, "image")}
                      className="px-3 py-1.5 text-xs border rounded text-center hover:bg-red-50 text-red-500 border-red-200 hover:border-red-300 flex items-center justify-center gap-1 transition-all"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
                {copiedUrl === image.url && (
                  <span className="absolute top-3 right-3 bg-emerald-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm animate-fade-in">
                    URL copied!
                  </span>
                )}
              </div>
            ))}
          </div>
        )
      ) : rawFiles.length === 0 ? (
        <div className="brand-card text-center text-gray-500 py-16">
          No documents uploaded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rawFiles.map((doc) => (
            <div
              key={doc.id}
              className="brand-card brand-card-hover overflow-hidden relative flex flex-col justify-between bg-white border rounded-xl shadow-sm p-4"
            >
              <div className="flex flex-col gap-3">
                <div className="aspect-video w-full bg-primary/5/50 flex items-center justify-center rounded-lg border border-primary/10/40">
                  <svg className="w-12 h-12 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-800 text-sm truncate">{doc.fileName}</h3>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {doc.courseTag && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-primary/5 text-primary border border-primary/10/40">
                      Course: {doc.courseTag}
                    </span>
                  )}
                  {doc.subjectTag && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100/40">
                      Subject: {doc.subjectTag}
                    </span>
                  )}
                  {doc.topicTag && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-100/40">
                      Topic: {doc.topicTag}
                    </span>
                  )}
                </div>
              </div>
              <div className="pt-3 flex gap-2 items-center mt-auto border-t border-gray-100/50">
                <button
                  onClick={() => handleCopyUrl(doc.url)}
                  className="brand-btn-secondary px-3 py-1.5 text-xs flex-1 border rounded text-center hover:bg-gray-50"
                >
                  Copy URL
                </button>
                <button
                  onClick={() => handleDeleteMedia(doc.id, "document")}
                  className="px-3 py-1.5 text-xs border rounded text-center hover:bg-red-50 text-red-500 border-red-200 hover:border-red-300 flex items-center justify-center gap-1 transition-all"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
              {copiedUrl === doc.url && (
                <span className="absolute top-3 right-3 bg-emerald-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm animate-fade-in">
                  URL copied!
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default VideoLibrary;

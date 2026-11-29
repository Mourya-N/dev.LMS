import React, { useEffect, useRef, useState } from "react";
import {
  uploadFile,
  getFileByContentId,
  getFileById,
  previewFile,
  downloadFile,
} from "../../services/OrgAdminService";
import { toast } from "react-toastify";
import { FileText, Play, Image as ImageIcon, File, Eye, Download, ChevronDown, ChevronUp, UploadCloud, Trash2, Power } from "lucide-react";

function MaangContentCard({
  content,
  onDeleteContent,
  onTogglePublishContent,
}) {
  // Upload modal
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const dropRef = useRef(null);

  // Files list
  const [showFiles, setShowFiles] = useState(false);
  const [filesLoading, setFilesLoading] = useState(false);
  const [files, setFiles] = useState([]);

  // Preview modal
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewKind, setPreviewKind] = useState("generic"); // image | video | pdf | generic
  const [previewName, setPreviewName] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Info modal
  const [infoOpen, setInfoOpen] = useState(false);
  const [fileInfo, setFileInfo] = useState(null);

  // ---------- Upload ----------
  const openUploadModal = () => {
    setFile(null);
    setShowUploadModal(true);
  };
  const closeUploadModal = () => {
    if (uploading) return;
    setShowUploadModal(false);
    setFile(null);
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
  };
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const f = e.dataTransfer.files?.[0] ?? null;
    setFile(f);
    dropRef.current?.classList.remove("ring-2", "ring-violet-400");
  };
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropRef.current?.classList.add("ring-2", "ring-violet-400");
  };
  const handleDragLeave = () => {
    dropRef.current?.classList.remove("ring-2", "ring-violet-400");
  };

  const uploadData = async () => {
    if (!file) {
      toast.info("Select a file first.");
      return;
    }
    try {
      setUploading(true);
      await uploadFile(file, content.id);
      toast.success("File uploaded successfully.");
      closeUploadModal();
      // Refresh files if the list is open
      if (showFiles) {
        await fetchFiles();
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error(error?.response?.data?.message || "Failed to upload file");
    } finally {
      setUploading(false);
    }
  };

  // ---------- Files list ----------
  const fetchFiles = async () => {
    try {
      setFilesLoading(true);
      const res = await getFileByContentId(content.id);
      const list = Array.isArray(res?.data)
        ? res.data
        : res?.data?.content ?? [];
      setFiles(list);
    } catch (err) {
      console.error("Failed to fetch files:", err);
      toast.error("Failed to fetch files");
    } finally {
      setFilesLoading(false);
    }
  };

  const toggleFiles = async () => {
    setShowFiles((prev) => !prev);
    if (!showFiles) {
      await fetchFiles();
    }
  };

  // ---------- Preview ----------
  const detectPreviewKind = async (blob, fileName = "") => {
    const type = (blob.type || "").toLowerCase();
    const name = (fileName || "").toLowerCase();

    if (type.startsWith("image/") || name.match(/\.(jpg|jpeg|png|gif|webp)$/)) return "image";
    if (type.startsWith("video/") || name.match(/\.(mp4|webm|ogg|mov)$/)) return "video";
    if (type === "application/pdf" || name.endsWith(".pdf")) return "pdf";
    if (type.startsWith("text/") || name.match(/\.(txt|csv|md|json|js|jsx|ts|tsx|css|html|xml)$/)) return "text";

    try {
      const slice = blob.slice(0, 4);
      const buffer = await slice.arrayBuffer();
      const view = new Uint8Array(buffer);
      
      if (view[0] === 0x25 && view[1] === 0x50 && view[2] === 0x44 && view[3] === 0x46) {
        return "pdf";
      }
      if (view[0] === 0x89 && view[1] === 0x50 && view[2] === 0x4E && view[3] === 0x47) {
        return "image";
      }
      if (view[0] === 0xFF && view[1] === 0xD8 && view[2] === 0xFF) {
        return "image";
      }
    } catch (e) {
      console.error(e);
    }

    return "generic";
  };

  const handlePreview = async (f) => {
    try {
      const res = await previewFile(f.id);
      let blob = res?.data;
      if (!(blob instanceof Blob)) {
        toast.error("Preview unavailable");
        return;
      }
      const fileName = f?.originalFilename || f?.name || f?.fileName || `file-${f.id}`;
      const kind = await detectPreviewKind(blob, fileName);

      if (!blob.type || blob.type === "application/octet-stream" || blob.type === "application/octet-stream;charset=UTF-8") {
         if (kind === "pdf") blob = new Blob([blob], { type: "application/pdf" });
         else if (kind === "text") blob = new Blob([blob], { type: "text/plain" });
         else if (kind === "video") blob = new Blob([blob], { type: "video/mp4" });
         else if (kind === "image") blob = new Blob([blob], { type: "image/jpeg" });
      }

      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
      setPreviewKind(kind);
      setPreviewName(fileName);
      setPreviewOpen(true);
    } catch (err) {
      console.error("Preview failed:", err);
      toast.error("Failed to preview file");
    }
  };

  const closePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setPreviewOpen(false);
  };

  // ---------- Download ----------
  const handleDownload = async (f) => {
    try {
      const res = await downloadFile(f.id);
      const blob = res?.data;
      if (!(blob instanceof Blob)) {
        toast.error("Download unavailable");
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = f?.originalFilename || f?.name || `download-${f.id}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (err) {
      console.error("Download failed:", err);
      toast.error("Failed to download file");
    }
  };

  // ---------- Info ----------
  const handleInfo = async (f) => {
    try {
      const res = await getFileById(f.id);
      setFileInfo(res?.data ?? null);
      setInfoOpen(true);
    } catch (err) {
      console.error("Fetch info failed:", err);
      toast.error("Failed to load file details");
    }
  };

  const closeInfo = () => setInfoOpen(false);

  // Helper to pick icon based on file type
  const getFileIcon = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    if (['mp4', 'webm', 'mov'].includes(ext)) return <Play className="w-5 h-5 text-blue-500" />;
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return <ImageIcon className="w-5 h-5 text-green-500" />;
    if (['pdf', 'txt', 'csv', 'md'].includes(ext)) return <FileText className="w-5 h-5 text-red-500" />;
    return <File className="w-5 h-5 text-gray-400" />;
  };

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow mb-4">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="min-w-0 flex items-center gap-3">
          <div className="p-2 bg-sky-50 rounded-lg">
            <FileText className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 text-base truncate">{content.title}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xxs font-semibold ${
                content.isPublished
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}>
                {content.isPublished ? "Published" : "Draft"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap sm:justify-end w-full sm:w-auto">
          <button
            className="flex items-center gap-1 text-sm font-medium text-sky-600 hover:text-sky-800 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-lg transition-colors"
            onClick={toggleFiles}
          >
            {showFiles ? (
              <>Hide Files <ChevronUp className="w-4 h-4" /></>
            ) : (
              <>View Files <ChevronDown className="w-4 h-4" /></>
            )}
          </button>

          <button
            className="flex items-center gap-1 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 px-3 py-1.5 rounded-lg shadow-sm transition-colors"
            onClick={openUploadModal}
          >
            <UploadCloud className="w-4 h-4" /> Upload
          </button>

          <button
            className={`flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg shadow-sm transition-colors ${
              content.isPublished
                ? "bg-amber-500 hover:bg-amber-600 text-white"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }`}
            onClick={() => onTogglePublishContent(content)}
          >
            <Power className="w-4 h-4" />
            {content.isPublished ? "Unpublish" : "Publish"}
          </button>

          <button
            className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-colors"
            onClick={() => onDeleteContent(content.id)}
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
      </div>

      {/* Files list (collapsible) */}
      <div className={`grid transition-all duration-300 ease-in-out ${showFiles ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden">
          {filesLoading ? (
            <div className="flex justify-center py-6">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-sky-600"></div>
            </div>
          ) : files.length === 0 ? (
            <div className="text-sm text-gray-500 text-center py-4 bg-gray-50 rounded-lg border border-dashed border-gray-200">
              No files available.
            </div>
          ) : (
            <div className="space-y-2 border-t border-gray-100 pt-4">
              {files.map((f) => {
                const name = f?.originalFilename || f?.name || f?.fileName || f?.id;
                return (
                  <div key={f.id} className="group flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 bg-gray-50 hover:bg-sky-50/50 border border-gray-100 rounded-lg transition-colors gap-3">
                    <div className="flex items-center gap-3 overflow-hidden">
                      {getFileIcon(name)}
                      <span className="text-sm font-medium text-gray-700 truncate">{name}</span>
                    </div>
                    <div className="flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity w-full sm:w-auto">
                      <button
                        className="flex-1 sm:flex-none flex justify-center items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md bg-white border border-gray-200 text-gray-600 hover:text-sky-600 hover:border-sky-200 shadow-sm transition-all"
                        onClick={() => handlePreview(f)}
                      >
                        <Eye className="w-3.5 h-3.5" /> Preview
                      </button>
                      <button
                        className="flex-1 sm:flex-none flex justify-center items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md bg-sky-600 text-white hover:bg-sky-700 shadow-sm transition-all"
                        onClick={() => handleDownload(f)}
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={closeUploadModal}
        >
          <div
            className="brand-card w-[92vw] max-w-md bg-white p-6 shadow-xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-bold text-gray-800">
                Upload File for:{" "}
                <span className="text-primary">{content.title}</span>
              </h4>
              <button
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all"
                onClick={closeUploadModal}
                aria-label="Close"
                disabled={uploading}
              >
                ✖
              </button>
            </div>

            <div
              ref={dropRef}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className="border-2 border-dashed border-gray-200 bg-primary/5/20 hover:bg-primary/5/40 rounded-xl p-6 text-center transition-all cursor-pointer"
            >
              <svg className="w-10 h-10 text-violet-400 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-xs text-gray-500 mb-4">
                Drag & drop your file here, or select below
              </p>
              <input
                type="file"
                onChange={handleFileChange}
                className="brand-input w-full text-xs"
              />
              {file && (
                <div className="mt-4 p-2.5 bg-primary/5/50 rounded-lg text-xs text-gray-700 flex justify-between items-center border border-primary/10/40">
                  <span className="font-semibold truncate mr-2">{file.name}</span>
                  <span className="text-gray-400 shrink-0">
                    ({Math.round(file.size / 1024)} KB)
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                className="px-4 py-2 text-sm font-semibold rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all"
                onClick={closeUploadModal}
                disabled={uploading}
              >
                Cancel
              </button>
              <button
                className={`brand-btn-primary px-5 py-2 text-sm ${
                  !file || uploading ? "opacity-50 cursor-not-allowed" : ""
                }`}
                onClick={uploadData}
                disabled={!file || uploading}
              >
                {uploading ? "Uploading…" : "Upload File"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={closePreview}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`brand-card bg-white p-5 flex flex-col relative ${
              isFullscreen
                ? "w-[98vw] h-[94vh] max-w-none"
                : "w-[96vw] max-w-5xl h-[85vh] md:h-[90vh]"
            }`}
          >
            <div className="flex items-center justify-between mb-4 gap-4">
              <h4 className="font-bold text-gray-800 text-base truncate">{previewName}</h4>
              <div className="flex items-center gap-2">
                <button
                  className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 border border-gray-200 hover:bg-gray-50 transition-all"
                  onClick={() => setIsFullscreen((v) => !v)}
                  title={isFullscreen ? "Exit full screen" : "Full screen"}
                >
                  ⤢
                </button>
                <button
                  className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all"
                  onClick={closePreview}
                  aria-label="Close"
                >
                  ✖
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 rounded-xl overflow-hidden border border-gray-100 bg-gray-50 shadow-inner">
              {previewKind === "image" && (
                <img
                  alt={previewName}
                  src={previewUrl}
                  className="w-full h-full object-contain"
                />
              )}
              {previewKind === "video" && (
                <video
                  src={previewUrl}
                  controls
                  className="w-full h-full bg-black"
                />
              )}
              {(previewKind === "pdf" || previewKind === "text") && (
                <iframe
                  title="preview"
                  src={previewUrl}
                  className="w-full h-full bg-white"
                />
              )}
              {previewKind === "generic" && (
                <div className="p-6 text-sm text-gray-600 text-center">
                  Preview not supported for this file type. You can download it
                  instead.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* File Info Modal */}
      {infoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={closeInfo}
        >
          <div
            className="brand-card bg-white w-[92vw] max-w-xl p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-gray-800">File Details</h4>
              <button
                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all"
                onClick={closeInfo}
              >
                ✖
              </button>
            </div>
            <pre className="text-xs bg-gray-50 p-4 rounded-xl border border-gray-100 overflow-auto max-h-[60vh] text-gray-600 shadow-inner">
              {JSON.stringify(fileInfo, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export default MaangContentCard;

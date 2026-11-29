import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  uploadFile,
  getFileByContentId,
  getFileById,
  previewFile,
  downloadFile,
} from "../../services/OrgAdminService";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";

function MaangContentCardStudent({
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

  const { studentAuth } = useAuth();

  const finalPreviewUrl = useMemo(() => {
    if (!previewUrl) return "";
    if (studentAuth?.token && (previewUrl.includes("/api/contents/stream") || previewUrl.includes("/api/files/stream") || previewUrl.toLowerCase().endsWith(".mp4") || previewUrl.toLowerCase().endsWith(".webm"))) {
      return previewUrl.includes("?token=") ? previewUrl : `${previewUrl}${previewUrl.includes("?") ? "&" : "?"}token=${studentAuth.token}`;
    }
    return previewUrl;
  }, [previewUrl, studentAuth?.token]);

  // Info modal
//   const [infoOpen, setInfoOpen] = useState(false);
//   const [fileInfo, setFileInfo] = useState(null);

  // ---------- Upload ----------
//   const openUploadModal = () => {
//     setFile(null);
//     setShowUploadModal(true);
//   };
//   const closeUploadModal = () => {
//     if (uploading) return;
//     setShowUploadModal(false);
//     setFile(null);
//   };

//   const handleFileChange = (e) => {
//     const f = e.target.files?.[0] ?? null;
//     setFile(f);
//   };
//   const handleDrop = (e) => {
//     e.preventDefault();
//     e.stopPropagation();
//     const f = e.dataTransfer.files?.[0] ?? null;
//     setFile(f);
//     dropRef.current?.classList.remove("ring-2", "ring-violet-400");
//   };
//   const handleDragOver = (e) => {
//     e.preventDefault();
//     e.stopPropagation();
//     dropRef.current?.classList.add("ring-2", "ring-violet-400");
//   };
//   const handleDragLeave = () => {
//     dropRef.current?.classList.remove("ring-2", "ring-violet-400");
//   };

//   const uploadData = async () => {
//     if (!file) {
//       toast.info("Select a file first.");
//       return;
//     }
//     try {
//       setUploading(true);
//       await uploadFile(file, content.id);
//       toast.success("File uploaded successfully.");
//       closeUploadModal();
//       // Refresh files if the list is open
//       if (showFiles) {
//         await fetchFiles();
//       }
//     } catch (error) {
//       console.error("Error uploading file:", error);
//       toast.error(error?.response?.data?.message || "Failed to upload file");
//     } finally {
//       setUploading(false);
//     }
//   };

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
  const detectPreviewKind = (mime = "") => {
    if (mime.startsWith("image/")) return "image";
    if (mime.startsWith("video/")) return "video";
    if (mime === "application/pdf") return "pdf";
    return "generic";
  };

  const handlePreview = async (f) => {
    try {
      const res = await previewFile(f.id);
      const blob = res?.data;
      if (!(blob instanceof Blob)) {
        toast.error("Preview unavailable");
        return;
      }
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
      setPreviewKind(detectPreviewKind(blob.type));
      setPreviewName(f?.originalFilename || f?.name || `file-${f.id}`);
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
//   const handleInfo = async (f) => {
//     try {
//       const res = await getFileById(f.id);
//       setFileInfo(res?.data ?? null);
//       setInfoOpen(true);
//     } catch (err) {
//       console.error("Fetch info failed:", err);
//       toast.error("Failed to load file details");
//     }
//   };

//   const closeInfo = () => setInfoOpen(false);

  return (
    <div className="bg-white/60 backdrop-blur-sm border border-slate-200/85 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all duration-300">
      {/* Header row */}
      <div className="flex justify-between items-center gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold truncate">{content.title}</h3>
          {/* <p className="text-sm text-gray-500">
            Published: {content.isPublished ? "Yes" : "No"}
          </p> */}
        </div>

        <div className="flex gap-2 flex-wrap justify-end">
          <button
            className="text-xs bg-slate-600 hover:bg-slate-700 text-white px-2 py-1 rounded"
            onClick={toggleFiles}
          >
            {showFiles ? "Hide File" : "View File"}
          </button>

          {/* <button
            className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded"
            onClick={openUploadModal}
          >
            Upload File
          </button> */}

          {/* <button
            className="text-xs bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
            onClick={() => onDeleteContent(content.id)}
          >
            Delete
          </button> */}

          {/* <button
            className={`text-xs px-2 py-1 rounded ${
              content.isPublished
                ? "bg-yellow-500 hover:bg-yellow-600 text-white"
                : "bg-green-600 hover:bg-green-700 text-white"
            }`}
            onClick={() => onTogglePublishContent(content)}
          >
            {content.isPublished ? "Unpublish" : "Publish"}
          </button> */}
        </div>
      </div>

      {/* Files list (collapsible) */}
      {showFiles && (
        <div className="mt-4">
          {filesLoading ? (
            <div className="text-sm text-gray-500">Loading files…</div>
          ) : files.length === 0 ? (
            <div className="text-sm text-gray-500">No files uploaded yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm bg-white border rounded">
                <thead className="bg-gray-100">
                  <tr className="text-left">
                    <th className="p-2 border-b">Name</th>
                    {/* <th className="p-2 border-b">Type</th>
                    <th className="p-2 border-b">Size</th> */}
                    <th className="p-2 border-b">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {files.map((f) => {
                    const name =
                      f?.originalFilename || f?.name || f?.fileName || f?.id;
                    const type = f?.mimeType || f?.contentType || "-";
                    const size =
                      typeof f?.size === "number"
                        ? `${Math.round(f.size / 1024)} KB`
                        : f?.size || "-";

                    return (
                      <tr key={f.id} className="border-t">
                        <td className="p-2">{name}</td>
                        {/* <td className="p-2">{type}</td>
                        <td className="p-2">{size}</td> */}
                        <td className="p-2">
                          <div className="flex flex-wrap gap-2">
                            {/* <button
                              className="px-2 py-0.5 text-xs rounded border hover:bg-gray-50"
                              onClick={() => handleInfo(f)}
                            >
                              Info
                            </button> */}
                            <button
                              className="px-2 py-0.5 text-xs rounded border hover:bg-gray-50"
                              onClick={() => handlePreview(f)}
                            >
                              Preview
                            </button>
                            <button
                              className="px-2 py-0.5 text-xs rounded bg-primary/90 hover:bg-violet-700 text-white"
                              onClick={() => handleDownload(f)}
                            >
                              Download
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Upload Modal */}
      {/* {showUploadModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={closeUploadModal}
        >
          <div
            className="w-[92vw] max-w-md bg-white rounded-xl shadow-xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-lg font-semibold">
                Upload file for:{" "}
                <span className="font-bold">{content.title}</span>
              </h4>
              <button
                className="px-2 py-1 rounded hover:bg-gray-100"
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
              className="border-2 border-dashed border-gray-300 rounded-lg p-5 text-center transition-all"
            >
              <p className="text-sm text-gray-600 mb-2">
                Drag & drop a file here, or click to choose
              </p>
              <input
                type="file"
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-700 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary/5 file:text-primary hover:file:bg-violet-100 cursor-pointer"
                // accept=".pdf,.mp4,.mov,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg"
              />
              {file && (
                <div className="mt-3 text-xs text-gray-700">
                  Selected: <span className="font-semibold">{file.name}</span>{" "}
                  <span className="text-gray-400">
                    ({Math.round(file.size / 1024)} KB)
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <button
                className="px-4 py-2 rounded border hover:bg-gray-50"
                onClick={closeUploadModal}
                disabled={uploading}
              >
                Cancel
              </button>
              <button
                className={`px-4 py-2 rounded text-white ${
                  !file || uploading
                    ? "bg-violet-300 cursor-not-allowed"
                    : "bg-primary/90 hover:bg-violet-700"
                }`}
                onClick={uploadData}
                disabled={!file || uploading}
              >
                {uploading ? "Uploading…" : "Upload"}
              </button>
            </div>
          </div>
        </div>
      )} */}

      {/* Preview Modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={closePreview}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`bg-white rounded-xl shadow-xl p-4 flex flex-col ${
              isFullscreen
                ? "w-[98vw] h-[94vh] max-w-none"
                : "w-[96vw] max-w-6xl h-[88vh] md:h-[92vh]"
            }`}
          >
            <div className="flex items-center justify-between mb-3 gap-2">
              <h4 className="font-semibold truncate">{previewName}</h4>
              <div className="flex items-center gap-2">
                <button
                  className="px-2 py-1 rounded border hover:bg-gray-50 text-xs"
                  onClick={() => setIsFullscreen((v) => !v)}
                  title={isFullscreen ? "Exit full screen" : "Full screen"}
                >
                  {isFullscreen ? "⤢" : "⤢"}
                </button>
                <button
                  className="px-2 py-1 rounded hover:bg-gray-100"
                  onClick={closePreview}
                  aria-label="Close"
                >
                  ✖
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 rounded overflow-hidden border">
              {previewKind === "image" && (
                <img
                  alt={previewName}
                  src={previewUrl}
                  className="w-full h-full object-contain bg-gray-50"
                />
              )}
              {previewKind === "video" && (
                <video
                  src={finalPreviewUrl}
                  controls
                  controlsList="nodownload"
                  disablePictureInPicture
                  onContextMenu={(e) => e.preventDefault()}
                  className="w-full h-full bg-black"
                />
              )}
              {previewKind === "pdf" && (
                <iframe
                  title="preview"
                  src={previewUrl}
                  className="w-full h-full"
                />
              )}
              {previewKind === "generic" && (
                <div className="p-6 text-sm text-gray-600">
                  Preview not supported for this file type. You can download it
                  instead.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* File Info Modal */}
      {/* {infoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
          onClick={closeInfo}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-[92vw] max-w-xl p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold">File Details</h4>
              <button
                className="px-2 py-1 rounded hover:bg-gray-100"
                onClick={closeInfo}
              >
                ✖
              </button>
            </div>
            <pre className="text-xs bg-gray-50 p-3 rounded border overflow-auto max-h-[60vh]">
              {JSON.stringify(fileInfo, null, 2)}
            </pre>
          </div>
        </div>
      )} */}
    </div>
  );
}

export default MaangContentCardStudent;

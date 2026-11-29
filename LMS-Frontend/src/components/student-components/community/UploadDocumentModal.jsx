import React, { useRef, useState } from "react";
import { X, Upload } from "lucide-react";

function UploadDocumentModal({ onClose, onUpload }) {
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFile = (file) => {
    if (!file) return;
    setSelectedFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleSubmit = () => {
    if (selectedFile) {
      onUpload?.(selectedFile);
      onClose?.();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6 relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900">Upload Document</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl flex flex-col items-center justify-center py-12 cursor-pointer transition-colors ${
            dragging
              ? "border-primary bg-primary/5"
              : "border-gray-300 hover:border-primary hover:bg-primary/5"
          }`}
        >
          <Upload size={36} className="text-gray-400 mb-3" strokeWidth={1.5} />
          {selectedFile ? (
            <p className="text-sm font-medium text-primary">{selectedFile.name}</p>
          ) : (
            <>
              <p className="text-sm font-medium text-gray-700">
                Drag &amp; Drop File Here
              </p>
              <p className="text-xs text-gray-400 mt-1">or</p>
              <button
                type="button"
                className="mt-3 px-4 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition"
              >
                Browse Files
              </button>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.ppt,.txt"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />
        </div>

        <p className="text-xs text-gray-400 text-center mt-3">
          Supported formats: PDF, DOCX, PPT, TXT
        </p>

        {selectedFile && (
          <button
            onClick={handleSubmit}
            className="mt-4 w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2.5 rounded-xl transition-colors"
          >
            Upload Document
          </button>
        )}
      </div>
    </div>
  );
}

export default UploadDocumentModal;

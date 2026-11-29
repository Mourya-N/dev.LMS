import React from "react";
import { Eye, Download, FileText } from "lucide-react";

function DocumentCard({ title, sharedBy, description, fileType = "PDF", onView, onDownload }) {
  return (
    <div className="bento-card bento-animate delay-100 p-5">
      <div className="flex items-start gap-3">
        {/* File Icon */}
        <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
          <FileText size={18} className="text-blue-500" strokeWidth={1.5} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-gray-900">{title}</p>
              {sharedBy && (
                <p className="text-xs text-gray-400 mt-0.5">Shared by {sharedBy}</p>
              )}
            </div>
            {fileType && (
              <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded flex-shrink-0">
                {fileType}
              </span>
            )}
          </div>

          {description && (
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">{description}</p>
          )}

          {/* Actions */}
          <div className="flex gap-2 mt-3">
            <button
              onClick={onView}
              className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Eye size={13} />
              View Document
            </button>
            <button
              onClick={onDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-xs font-medium transition-colors"
            >
              <Download size={13} />
              Download
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DocumentCard;

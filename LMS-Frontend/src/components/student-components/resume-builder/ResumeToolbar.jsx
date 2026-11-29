import React from "react";
import { Upload, CheckCircle, ZoomIn, ZoomOut, Filter, Save, Download, Loader2, Eye } from "lucide-react";

export default function ResumeToolbar({
  zoom,
  onZoomChange,
  onSave,
  onDownload,
  onCheckScore,
  onAutofill,
  onPreview,
  saving,
  downloading,
}) {
  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-[#B8B8B8] gap-3 flex-wrap">
      {/* Left group */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Autofill */}
        <button
          onClick={onAutofill}
          className="flex items-center gap-1.5 bg-[#22C55E] hover:bg-[#16A34A] text-white text-xs font-medium px-4 py-2 rounded-full transition-colors shadow-sm"
        >
          <Upload size={14} />
          Autofill existing resume
        </button>

        {/* Check Score */}
        <button
          onClick={onCheckScore}
          className="flex items-center gap-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-white text-xs font-medium px-4 py-2 rounded-full transition-colors shadow-sm"
        >
          <CheckCircle size={14} />
          Check Resume Score
        </button>
      </div>

      {/* Center — Zoom */}
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1.5 text-xs text-gray-500">
          <input
            type="checkbox"
            checked={zoom === 100}
            onChange={(e) => onZoomChange(e.target.checked ? 100 : 70)}
            className="accent-[#9D5CFF] w-3.5 h-3.5"
          />
          Autoscale
        </label>
        <div className="flex items-center gap-1.5 bg-gray-100 rounded-full px-2 py-1">
          <button onClick={() => onZoomChange(Math.max(30, zoom - 10))} className="text-gray-500 hover:text-gray-700">
            <ZoomOut size={14} />
          </button>
          <span className="text-[10px] text-gray-600 w-8 text-center font-medium">{zoom}%</span>
          <button onClick={() => onZoomChange(Math.min(150, zoom + 10))} className="text-gray-500 hover:text-gray-700">
            <ZoomIn size={14} />
          </button>
        </div>
      </div>

      {/* Right group */}
      <div className="flex items-center gap-2">
        <button onClick={onPreview} className="flex items-center gap-1.5 text-gray-600 hover:text-gray-800 text-xs font-medium px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
          <Eye size={14} />
          Preview
        </button>
        <button className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <Filter size={16} />
        </button>

        <button
          onClick={onSave}
          disabled={saving}
          className="flex items-center gap-1.5 text-gray-600 hover:text-gray-800 text-xs font-medium px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          Save
        </button>

        <button
          onClick={onDownload}
          disabled={downloading}
          className="flex items-center gap-1.5 bg-primary hover:bg-[#8a4de6] text-white text-xs font-medium px-4 py-2 rounded-full transition-colors shadow-sm disabled:opacity-50"
        >
          {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
          Download
        </button>
      </div>
    </div>
  );
}

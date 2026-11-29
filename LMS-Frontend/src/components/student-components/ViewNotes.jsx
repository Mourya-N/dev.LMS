import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

function ViewNotes() {
  const [searchParams] = useSearchParams();
  const notesUrl = searchParams.get("url");

  const [blobUrl, setBlobUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Disable right click context menu
    const handleContextMenu = (e) => e.preventDefault();
    document.addEventListener("contextmenu", handleContextMenu);

    // Disable print/save shortcuts (Ctrl+P, Cmd+P, Ctrl+S, Cmd+S)
    const handleKeyDown = (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === "p" || e.key === "P" || e.key === "s" || e.key === "S")
      ) {
        e.preventDefault();
        alert("Printing or saving is disabled for these notes.");
      }
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!notesUrl) return;

    let localUrl = "";

    const loadPdf = async () => {
      try {
        setLoading(true);
        setError("");
        
        // Fetch raw document bytes
        const res = await fetch(notesUrl);
        if (!res.ok) throw new Error("Failed to fetch PDF data");
        const blob = await res.blob();
        
        // Force MIME type to application/pdf so the browser is forced to render inline
        const pdfBlob = new Blob([blob], { type: "application/pdf" });
        localUrl = URL.createObjectURL(pdfBlob);
        setBlobUrl(localUrl);
      } catch (err) {
        console.error("Error loading PDF via blob:", err);
        setError("Failed to load PDF notes. Please make sure the notes file was uploaded correctly.");
      } finally {
        setLoading(false);
      }
    };

    loadPdf();

    return () => {
      if (localUrl) {
        URL.revokeObjectURL(localUrl);
      }
    };
  }, [notesUrl]);

  if (!notesUrl) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center p-6 bg-white rounded-xl border shadow-md">
          <p className="text-red-500 font-bold">Error: No notes URL provided</p>
        </div>
      </div>
    );
  }

  // Append toolbar parameters to hide controls in typical PDF viewers
  const viewerUrl = blobUrl ? `${blobUrl}#toolbar=0&navpanes=0&scrollbar=0` : "";

  return (
    <div className="w-screen h-screen flex flex-col bg-gray-900 overflow-hidden select-none">
      {/* Secure Header */}
      <div className="bg-gray-800 text-white px-6 py-3 flex justify-between items-center border-b border-gray-700">
        <div>
          <h2 className="font-bold text-sm tracking-wide">Lecture Study Notes</h2>
          <span className="text-[10px] text-violet-400 font-bold uppercase tracking-widest block">Secure View-Only Mode</span>
        </div>
        <div className="text-xs text-gray-400 font-medium italic">
          Downloads & printing are disabled
        </div>
      </div>

      {/* PDF View Frame */}
      <div className="flex-1 w-full h-full relative bg-gray-100">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950 text-white">
            <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-sm font-medium animate-pulse text-gray-400">Loading secure notes content...</p>
          </div>
        ) : error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950 text-center p-6">
            <p className="text-rose-500 font-semibold mb-2">{error}</p>
            <p className="text-xs text-gray-500 max-w-sm">If this notes file was uploaded using an old configuration, please try re-uploading the notes file in the course syllabus section.</p>
          </div>
        ) : (
          <iframe
            src={viewerUrl}
            className="w-full h-full border-none"
            title="Secure Study Notes"
            style={{ userSelect: "none" }}
          />
        )}
        {/* Transparent blocker shield to intercept right-clicks inside the iframe area */}
        <div className="absolute inset-0 bg-transparent pointer-events-none" style={{ userSelect: "none" }} />
      </div>
    </div>
  );
}

export default ViewNotes;

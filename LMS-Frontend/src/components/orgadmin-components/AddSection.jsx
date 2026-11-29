import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";
import { getWordCount } from "../../utils/textUtils";

function AddSection() {
  const { cId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { auth } = useAuth();

  const sectionId = searchParams.get("sectionId");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sequenceNumber, setSequenceNumber] = useState("");
  const [isFree, setIsFree] = useState(true);
  const [notesUrl, setNotesUrl] = useState("");
  const [uploadingNotes, setUploadingNotes] = useState(false);

  useEffect(() => {
    if (cId && sectionId) {
      fetchSectionDetails(cId, sectionId);
    }
  }, [cId, sectionId]);

  const fetchSectionDetails = async (courseId, id) => {
    try {
      const res = await axiosInstance.get(`/sections/course/${courseId}`);
      const found = res.data.find(s => String(s.id) === String(id));
      if (found) {
        setTitle(found.title || "");
        setDescription(found.description || "");
        setSequenceNumber(found.sequenceNumber || "");
        setIsFree(found.isFree ?? true);
        setNotesUrl(found.notesUrl || "");
      }
    } catch (err) {
      console.error("Error fetching section details:", err);
    }
  };

  const handleNotesUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploadingNotes(true);

      // 1. Get Cloudinary signature from backend
      const sigRes = await axiosInstance.post(
        `/storage/cloudinary/signature?resourceType=raw`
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
      console.log("Uploaded notes file to Cloudinary:", uploadResultData);

      // 3. Complete upload on backend to save media file
      await axiosInstance.post("/storage/cloudinary/complete", {
        fileName: file.name,
        publicId: uploadResultData.public_id,
        secureUrl: uploadResultData.secure_url,
        mediaType: "RAW",
        courseId: cId,
        fileSize: file.size,
      });

      setNotesUrl(uploadResultData.secure_url);
      alert("Notes file uploaded successfully!");
    } catch (err) {
      console.error("Notes upload failed:", err);
      alert("Notes upload failed");
    } finally {
      setUploadingNotes(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const descWordCount = getWordCount(description);
    if (descWordCount > 250) {
      alert(`Description cannot exceed 250 words (currently ${descWordCount} words).`);
      return;
    }

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        courseId: cId,
        organizationId: auth.organizationId,
        sequenceNumber: sequenceNumber ? parseInt(sequenceNumber, 10) : null,
        isFree: isFree,
        notesUrl: notesUrl,
        prerequisiteSectionIds: [],
      };

      if (sectionId) {
        await axiosInstance.put(`/sections/${sectionId}`, payload);
        alert("Section updated successfully!");
      } else {
        await axiosInstance.post(`/sections`, payload);
        alert("Section created successfully!");
      }
      navigate(`/orgadmin/courses/${cId}/syllabus`);
    } catch (err) {
      console.error("Failed to save section:", err);
      alert("Failed to save section. Please try again.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl border border-gray-100 shadow-xl my-8 animate-fade-in">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-xl font-bold text-gray-800">
            {sectionId ? "Edit Syllabus Section" : "Add New Syllabus Section"}
          </h2>
          <p className="text-xs text-gray-500 mt-1">Organize course content, define access, and upload notes</p>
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
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Section Title</label>
          <input
            type="text"
            placeholder="e.g. Getting Started"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="brand-input w-full p-2.5 border rounded-lg bg-gray-50/20"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Section Description</label>
          <textarea
            placeholder="Introduce the topics and goals covered in this section..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="brand-input w-full p-2.5 border rounded-lg h-28 bg-gray-50/20"
          />
          <div className={`text-xs mt-1 font-semibold ${getWordCount(description) > 250 ? "text-red-500" : "text-slate-400"}`}>
            Word count: {getWordCount(description)} / 250
          </div>
        </div>

        {/* Notes Upload */}
        <div className="p-4 bg-primary/5/20 border border-primary/10/50 rounded-xl flex flex-col gap-2">
          <label className="block text-xs font-bold text-gray-650 uppercase tracking-wider">Upload Section Notes (PDF, Docs)</label>
          <input
            type="file"
            accept="application/pdf,.doc,.docx"
            onChange={handleNotesUpload}
            className="border border-gray-200 cursor-pointer rounded bg-white text-xs w-full file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary/5 file:text-violet-750 hover:file:bg-violet-100"
            disabled={uploadingNotes}
          />
          {uploadingNotes && (
            <span className="text-xs text-primary animate-pulse">Uploading notes to Cloudinary...</span>
          )}
          {notesUrl && (
            <div className="mt-2 flex items-center gap-2 text-xs text-emerald-600 bg-emerald-50/40 p-2 rounded border border-emerald-100">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
              </svg>
              <span>Notes attached: <a href={notesUrl} target="_blank" rel="noreferrer" className="underline font-semibold">View File</a></span>
            </div>
          )}
        </div>

        {/* Free Checkbox */}
        <div className="flex items-center gap-2 p-1">
          <input
            type="checkbox"
            name="isFree"
            checked={isFree}
            onChange={(e) => setIsFree(e.target.checked)}
            className="w-4 h-4 text-violet-650 rounded focus:ring-violet-650"
          />
          <label className="text-sm font-semibold text-gray-600 cursor-pointer">
            Make this section free for trial students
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
            {sectionId ? "Save Changes" : "Create Section"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddSection;

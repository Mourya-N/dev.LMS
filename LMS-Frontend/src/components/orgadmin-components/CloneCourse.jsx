import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Copy, ChevronDown, Calendar, BookOpen, ArrowLeft, Loader2, Library, BookOpenCheck, MessageSquare, HelpCircle, Search, UploadCloud, X, DollarSign, Tag } from "lucide-react";
import { toast } from "react-toastify";
import { getAllCourses, cloneCourse } from "../../services/OrgAdminService";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";

function CloneCourse() {
  const navigate = useNavigate();
  const { auth } = useAuth();
  const { organizationId, adminId } = auth;

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);

  const [form, setForm] = useState({
    sourceCourseId: "",
    newTitle: "",
    startDate: "",
    publishContentImmediately: false,
    cloneSyllabus: true,
    cloneAssignments: true,
    cloneReviews: true,
    cloneFaq: true,
    thumbnailUrl: "",
    price: "",
    isFree: false,
  });

  const selectedCourse = courses.find((c) => c.id === form.sourceCourseId);
  const filteredCourses = courses.filter((c) =>
    c.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    setLoading(true);
    getAllCourses(organizationId)
      .then((res) => setCourses(res.data || []))
      .catch(() => toast.error("Failed to load courses"))
      .finally(() => setLoading(false));
  }, [organizationId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageUpload = async (file) => {
    try {
      setUploadingThumbnail(true);
      // 1. Fetch Cloudinary signature from backend
      const sigRes = await axiosInstance.post(
        `/storage/cloudinary/signature?resourceType=image`
      );
      const signatureData = sigRes.data;

      // 2. Upload directly to Cloudinary
      const formDataUpload = new FormData();
      formDataUpload.append("file", file);
      formDataUpload.append("api_key", signatureData.apiKey);
      formDataUpload.append("timestamp", signatureData.timestamp);
      formDataUpload.append("signature", signatureData.signature);
      formDataUpload.append("folder", signatureData.folder);

      const uploadRes = await fetch(signatureData.uploadUrl, {
        method: "POST",
        body: formDataUpload,
      });

      if (!uploadRes.ok) {
        const errJson = await uploadRes.json().catch(() => ({}));
        throw new Error(errJson.error?.message || `Cloudinary upload failed with status ${uploadRes.status}`);
      }

      const uploadData = await uploadRes.json();
      const secureUrl = uploadData.secure_url;

      // 3. Save metadata
      await axiosInstance.post("/storage/cloudinary/complete", {
        fileName: file.name,
        publicId: uploadData.public_id,
        secureUrl: secureUrl,
        mediaType: "IMAGE",
        courseId: null,
        fileSize: file.size,
      });

      // 4. Update state
      setForm((prev) => ({
        ...prev,
        thumbnailUrl: secureUrl,
      }));

      toast.success("New thumbnail uploaded successfully! 🖼️");
    } catch (err) {
      console.error("Upload failed:", err);
      toast.error("Upload failed: " + err.message);
    } finally {
      setUploadingThumbnail(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.sourceCourseId) {
      toast.warning("Please select a course to clone.");
      return;
    }
    if (!form.newTitle.trim()) {
      toast.warning("Please enter a name for the cloned course.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        sourceCourseId: form.sourceCourseId,
        newTitle: form.newTitle.trim(),
        startDate: form.startDate || null,
        publishContentImmediately: form.publishContentImmediately,
        cloneSyllabus: form.cloneSyllabus,
        cloneAssignments: form.cloneAssignments,
        cloneReviews: form.cloneReviews,
        cloneFaq: form.cloneFaq,
        thumbnailUrl: form.thumbnailUrl,
        price: form.isFree ? 0 : (form.price !== "" ? parseFloat(form.price) : null),
        isFree: form.isFree,
        organizationId,
        createdByAdminId: adminId,
      };
      const res = await cloneCourse(payload);
      toast.success(`Course "${res.data.title}" cloned successfully! 🎉`);
      navigate(`/orgadmin/courses/${res.data.id}`);
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Failed to clone course");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/30 to-indigo-50/20 p-6">
      <div className="max-w-2xl mx-auto">

        {/* Back button */}
        <button
          onClick={() => navigate("/orgadmin/courses")}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-primary mb-8 transition group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Courses
        </button>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-200">
              <Copy className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Clone Course</h1>
              <p className="text-sm text-slate-500">Duplicate an existing course with all its content</p>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Card header strip */}
          <div className="h-1.5 bg-gradient-to-r from-violet-500 via-indigo-500 to-purple-500" />

          <form onSubmit={handleSubmit} className="p-8 space-y-7">

            {/* Step 1: Select Course */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                Step 1 — Select Course to Clone
              </label>
              
              <div className="relative">
                {/* Trigger Button */}
                <div 
                  onClick={() => setIsOpen(!isOpen)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm font-semibold rounded-xl px-4 py-3.5 pr-10 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition cursor-pointer flex justify-between items-center"
                >
                  <span className={selectedCourse ? "text-slate-800 font-bold" : "text-slate-400 font-medium"}>
                    {selectedCourse ? selectedCourse.title : "— Choose a course —"}
                  </span>
                  <ChevronDown className={`w-4.5 h-4.5 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180 text-violet-500" : ""}`} />
                </div>

                {/* Dropdown Menu */}
                {isOpen && (
                  <>
                    {/* Click outside overlay */}
                    <div className="fixed inset-0 z-40 cursor-default" onClick={() => setIsOpen(false)} />
                    
                    <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden max-h-64 flex flex-col animate-in fade-in slide-in-from-top-2 duration-250">
                      {/* Search Bar */}
                      <div className="p-2 border-b border-slate-100 bg-slate-50/80 flex items-center gap-2">
                        <Search className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
                        <input
                          type="text"
                          placeholder="Search course by name..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onClick={(e) => e.stopPropagation()} // keep dropdown open
                          className="w-full bg-transparent border-none text-slate-800 text-xs font-semibold focus:outline-none focus:ring-0 placeholder-slate-400 py-1"
                          autoFocus
                        />
                      </div>
                      
                      {/* Options List */}
                      <div className="overflow-y-auto divide-y divide-slate-50">
                        {filteredCourses.length === 0 ? (
                          <div className="p-4 text-xs text-slate-400 text-center font-medium">
                            No courses match "{searchQuery}"
                          </div>
                        ) : (
                          filteredCourses.map((c) => (
                            <div
                              key={c.id}
                              onClick={() => {
                                setForm((prev) => ({ ...prev, sourceCourseId: c.id }));
                                setIsOpen(false);
                                setSearchQuery("");
                              }}
                              className={`p-3 text-xs text-slate-700 font-bold hover:bg-primary/5 hover:text-primary transition cursor-pointer flex justify-between items-center ${
                                form.sourceCourseId === c.id ? "bg-primary/5 text-primary" : ""
                              }`}
                            >
                              <span>{c.title}</span>
                              {form.sourceCourseId === c.id && (
                                <span className="w-1.5 h-1.5 bg-primary/90 rounded-full shrink-0" />
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Preview card for selected course */}

              {selectedCourse && (
                <div className="mt-4 flex gap-4 p-4 bg-primary/5 rounded-2xl border border-primary/10 animate-in fade-in duration-200">
                  {selectedCourse.thumbnailUrl ? (
                    <img
                      src={selectedCourse.thumbnailUrl}
                      alt={selectedCourse.title}
                      className="w-20 h-14 object-cover rounded-xl shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-14 bg-gradient-to-br from-violet-200 to-indigo-300 rounded-xl flex items-center justify-center shrink-0">
                      <BookOpen className="w-6 h-6 text-violet-500" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-800 truncate">{selectedCourse.title}</p>
                    {selectedCourse.subtitle && (
                      <p className="text-xs text-slate-500 truncate mt-0.5">{selectedCourse.subtitle}</p>
                    )}
                    <div className="flex gap-2 mt-2 flex-wrap">
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-violet-100 text-primary rounded-full">
                        {selectedCourse.category || "General"}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        selectedCourse.isPublished
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}>
                        {selectedCourse.isPublished ? "Published" : "Draft"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="h-px bg-slate-100" />

            {/* Step 2: New Course Name */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                Step 2 — Name Your Cloned Course
              </label>
              <input
                type="text"
                name="newTitle"
                value={form.newTitle}
                onChange={handleChange}
                placeholder={selectedCourse ? `${selectedCourse.title} (Clone)` : "Enter cloned course name…"}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm font-semibold rounded-xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
                required
              />
            </div>

            {/* Divider */}
            <div className="h-px bg-slate-100" />

            {/* Step 3: Start Date */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                Step 3 — Course Start Date <span className="text-slate-300 font-normal">(optional)</span>
              </label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl px-4 py-3.5 pl-10 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
                />
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-slate-100" />

            {/* Step 4: Optional Thumbnail Override */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                Step 4 — Course Thumbnail <span className="text-slate-300 font-normal">(optional)</span>
              </label>
              
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                <label className="flex items-center gap-2.5 px-5 py-3 text-xs font-bold text-primary bg-primary/5 hover:bg-primary/10 border border-violet-150 rounded-xl cursor-pointer transition select-none">
                  <UploadCloud className="w-4.5 h-4.5" />
                  {uploadingThumbnail ? "Uploading image..." : "Upload New Image"}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingThumbnail}
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleImageUpload(e.target.files[0]);
                      }
                    }}
                    className="hidden"
                  />
                </label>

                {form.thumbnailUrl && (
                  <div className="relative w-40 h-24 rounded-2xl overflow-hidden border border-slate-150 shadow-sm group animate-in fade-in duration-200 shrink-0">
                    <img
                      src={form.thumbnailUrl}
                      alt="New Thumbnail Preview"
                      className="w-full h-full object-cover"
                    />
                    <div 
                      onClick={() => setForm((prev) => ({ ...prev, thumbnailUrl: "" }))}
                      className="absolute top-1.5 right-1.5 bg-black/60 hover:bg-red-600 text-white rounded-full p-1 cursor-pointer transition"
                      title="Remove custom thumbnail"
                    >
                      <X className="w-3 h-3" />
                    </div>
                    <span className="absolute bottom-1.5 left-1.5 bg-primary/90 text-white text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md shadow">
                      New
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-slate-100" />

            {/* Step 5: Pricing */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                Step 5 — Course Pricing <span className="text-slate-300 font-normal">(optional)</span>
              </label>

              {/* isFree toggle */}
              <label
                htmlFor="cloneIsFree"
                className={`flex items-center gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 mb-3 ${
                  form.isFree
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                    : "border-slate-200 bg-slate-50 hover:border-emerald-200 text-slate-600"
                }`}
              >
                <input
                  type="checkbox"
                  id="cloneIsFree"
                  name="isFree"
                  checked={form.isFree}
                  onChange={handleChange}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer rounded"
                />
                <div className="flex items-center gap-2">
                  <Tag className={`w-4 h-4 ${form.isFree ? "text-emerald-600" : "text-slate-400"}`} />
                  <div>
                    <p className="text-xs font-bold">This course is free</p>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Students can enroll without payment</p>
                  </div>
                </div>
              </label>

              {/* Price input — shown only when not free */}
              {!form.isFree && (
                <div className="relative animate-in fade-in slide-in-from-top-1 duration-200">
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    placeholder={selectedCourse ? `Original: ${selectedCourse.price ?? 0}` : "Enter price (e.g. 1999)"}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm font-semibold rounded-xl px-4 py-3.5 pl-10 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
                  />
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="h-px bg-slate-100" />

            {/* Step 6: Components Checkboxes */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                Step 6 — Select Components to Clone
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                {/* Syllabus */}
                <label className={`flex items-center gap-3 p-4.5 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
                  form.cloneSyllabus ? "border-violet-300 bg-primary/5/40 text-violet-900" : "border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200"
                }`}>
                  <input
                    type="checkbox"
                    name="cloneSyllabus"
                    checked={form.cloneSyllabus}
                    onChange={handleChange}
                    className="w-4.5 h-4.5 accent-violet-600 cursor-pointer rounded"
                  />
                  <div className="flex items-center gap-2">
                    <Library className={`w-4 h-4 ${form.cloneSyllabus ? "text-primary" : "text-slate-450"}`} />
                    <span className="text-xs font-bold">Syllabus & Video Lectures</span>
                  </div>
                </label>

                {/* Assignments */}
                <label className={`flex items-center gap-3 p-4.5 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
                  form.cloneAssignments ? "border-violet-300 bg-primary/5/40 text-violet-900" : "border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200"
                }`}>
                  <input
                    type="checkbox"
                    name="cloneAssignments"
                    checked={form.cloneAssignments}
                    onChange={handleChange}
                    className="w-4.5 h-4.5 accent-violet-600 cursor-pointer rounded"
                  />
                  <div className="flex items-center gap-2">
                    <BookOpenCheck className={`w-4 h-4 ${form.cloneAssignments ? "text-primary" : "text-slate-450"}`} />
                    <span className="text-xs font-bold">Assignments & Tasks</span>
                  </div>
                </label>

                {/* Reviews */}
                <label className={`flex items-center gap-3 p-4.5 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
                  form.cloneReviews ? "border-violet-300 bg-primary/5/40 text-violet-900" : "border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200"
                }`}>
                  <input
                    type="checkbox"
                    name="cloneReviews"
                    checked={form.cloneReviews}
                    onChange={handleChange}
                    className="w-4.5 h-4.5 accent-violet-600 cursor-pointer rounded"
                  />
                  <div className="flex items-center gap-2">
                    <MessageSquare className={`w-4 h-4 ${form.cloneReviews ? "text-primary" : "text-slate-450"}`} />
                    <span className="text-xs font-bold">Reviews (Forum)</span>
                  </div>
                </label>

                {/* FAQ */}
                <label className={`flex items-center gap-3 p-4.5 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
                  form.cloneFaq ? "border-violet-300 bg-primary/5/40 text-violet-900" : "border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200"
                }`}>
                  <input
                    type="checkbox"
                    name="cloneFaq"
                    checked={form.cloneFaq}
                    onChange={handleChange}
                    className="w-4.5 h-4.5 accent-violet-600 cursor-pointer rounded"
                  />
                  <div className="flex items-center gap-2">
                    <HelpCircle className={`w-4 h-4 ${form.cloneFaq ? "text-primary" : "text-slate-450"}`} />
                    <span className="text-xs font-bold">Course FAQs</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Divider */}
            <div className="h-px bg-slate-100" />

            {/* Step 7: Publish Toggle */}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                Step 7 — Content Visibility
              </label>
              <label
                htmlFor="publishContentImmediately"
                className={`flex items-start gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
                  form.publishContentImmediately
                    ? "border-violet-400 bg-primary/5"
                    : "border-slate-200 bg-slate-50 hover:border-primary/20"
                }`}
              >
                <div className="flex items-center justify-center mt-0.5">
                  <input
                    type="checkbox"
                    id="publishContentImmediately"
                    name="publishContentImmediately"
                    checked={form.publishContentImmediately}
                    onChange={handleChange}
                    className="w-5 h-5 rounded accent-violet-600 cursor-pointer"
                  />
                </div>
                <div>
                  <p className={`text-sm font-bold ${form.publishContentImmediately ? "text-primary" : "text-slate-700"}`}>
                    Publish videos & assignments immediately after cloning
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    If unchecked, all content in the cloned course will be saved as draft. You can publish them manually later.
                  </p>
                </div>
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || loading}
              className={`w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl text-sm font-bold text-white shadow-lg transition-all duration-200 ${
                submitting || loading
                  ? "bg-violet-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-violet-200 hover:shadow-xl hover:-translate-y-0.5"
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Cloning Course…
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Clone Course
                </>
              )}
            </button>
          </form>
        </div>

        {/* Info note */}
        <p className="text-center text-xs text-slate-400 mt-6">
          Cloning copies all selected components. Student enrollments are NOT transferred.
        </p>
      </div>
    </div>
  );
}

export default CloneCourse;


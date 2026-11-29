import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  createCourse,
  getCourseById,
  EditCourse,
} from "../../services/OrgAdminService";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import axiosInstance from "../../utils/axiosInstance";
import { ArrowLeft, Sparkles, Upload, FileText, Check, Globe, HelpCircle, X } from "lucide-react";
import SearchableSelect from "../common-components/SearchableSelect";

const LANGUAGE_OPTIONS = ["English", "Hindi", "Telugu", "Tamil", "Kannada", "Spanish", "French", "German"];
const CATEGORY_OPTIONS = ["Programming", "Web Development", "Mobile Development", "Data Science", "Cybersecurity", "Design & UI/UX", "Business", "Marketing", "Finance"];
const DURATION_OPTIONS = ["1 - 4 Weeks", "1 - 3 Months", "3 - 6 Months", "6+ Months"];
const SUBTITLE_OPTIONS = [
  "From Zero to Hero",
  "The Complete Masterclass",
  "A Beginner's Crash Course",
  "Advanced Guide & Best Practices",
  "Complete Bootcamp & Certification Course",
  "Hands-On Practical Guide"
];
const COMMON_TAGS = [
  "Java", "Python", "JavaScript", "React", "Spring Boot",
  "HTML/CSS", "SQL", "Node.js", "Docker", "AWS",
  "Machine Learning", "Backend", "Frontend", "Full Stack"
];

function AddCourse() {
  const { cId } = useParams();
  const navigate = useNavigate();
  const { auth } = useAuth();
  const { organizationId, adminId } = auth;

  const [showCustomCategory, setShowCustomCategory] = useState(false);
  const [showCustomLanguage, setShowCustomLanguage] = useState(false);
  const [showCustomDuration, setShowCustomDuration] = useState(false);
  const [showCustomSubtitle, setShowCustomSubtitle] = useState(false);

  const handleDropdownSelectVal = (val, field, setShowCustom) => {
    if (val === "Other") {
      setShowCustom(true);
      setFormData(prev => ({ ...prev, [field]: "" }));
    } else {
      setShowCustom(false);
      setFormData(prev => ({ ...prev, [field]: val }));
    }
  };

  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    description: "",
    language: "",
    category: "",
    tags: "",
    thumbnailUrl: "",
    certificateSampleUrl: "",
    isFree: false,
    visibility: "PUBLIC",
    organizationId: organizationId,
    createdByAdminId: adminId,
    price: 0,
    level: "",
    duration: "",
  });

  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [uploadingCertificate, setUploadingCertificate] = useState(false);

  const handleImageUpload = async (file, type) => {
    try {
      if (type === "thumbnail") {
        setUploadingThumbnail(true);
      } else {
        setUploadingCertificate(true);
      }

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
        courseId: cId || null,
        fileSize: file.size,
      });

      // 4. Update state
      setFormData((prev) => ({
        ...prev,
        [type === "thumbnail" ? "thumbnailUrl" : "certificateSampleUrl"]: secureUrl,
      }));

      toast.success(`${type === "thumbnail" ? "Thumbnail" : "Certificate sample"} uploaded successfully!`);
    } catch (err) {
      console.error("Upload failed:", err);
      toast.error("Upload failed: " + err.message);
    } finally {
      if (type === "thumbnail") {
        setUploadingThumbnail(false);
      } else {
        setUploadingCertificate(false);
      }
    }
  };

  // Fetch existing course for editing
  useEffect(() => {
    if (cId) {
      getCourseById(cId)
        .then((res) => {
          const course = res.data;
          setFormData({
            ...course,
            tags: course.tags ? course.tags.join(", ") : "",
          });
          if (course.category && !CATEGORY_OPTIONS.includes(course.category)) {
            setShowCustomCategory(true);
          }
          if (course.language && !LANGUAGE_OPTIONS.includes(course.language)) {
            setShowCustomLanguage(true);
          }
          if (course.duration && !DURATION_OPTIONS.includes(course.duration)) {
            setShowCustomDuration(true);
          }
          if (course.subtitle && !SUBTITLE_OPTIONS.includes(course.subtitle)) {
            setShowCustomSubtitle(true);
          }
        })
        .catch((err) => {
          console.error("Failed to load course", err);
          toast.error("Failed to load course");
        });
    }
  }, [cId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "isFree" && checked ? { price: 0 } : {}), // reset price if free
    }));
  };

  const getWordCount = (text) => {
    if (!text) return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.language || !formData.category || !formData.level || !formData.duration) {
      toast.error("Please fill all required fields");
      return;
    }

    if (getWordCount(formData.description) > 250) {
      toast.error("Description cannot exceed 250 words");
      return;
    }

    const payload = {
      ...formData,
      tags: formData.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
    };

    try {
      if (cId) {
        await EditCourse(cId, payload);
        toast.success("Course updated successfully");
      } else {
        await createCourse(payload);
        toast.success("Course created successfully");
      }
      navigate(`/orgadmin/courses`);
    } catch (err) {
      toast.error("Operation failed");
      console.error(err);
    }
  };

  // Tags Helpers
  const currentTags = formData.tags ? formData.tags.split(",").map(t => t.trim()).filter(Boolean) : [];
  
  const handleAddTag = (tagToAdd) => {
    if (tagToAdd && !currentTags.includes(tagToAdd)) {
      const updated = [...currentTags, tagToAdd].join(", ");
      setFormData(prev => ({ ...prev, tags: updated }));
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    const updated = currentTags.filter(t => t !== tagToRemove).join(", ");
    setFormData(prev => ({ ...prev, tags: updated }));
  };

  const inputStyles = "w-full border border-slate-200 p-3 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all text-sm text-slate-800 placeholder-slate-400 bg-slate-50/30 hover:bg-slate-50/50";
  const labelStyles = "block text-xs font-bold uppercase tracking-[0.1em] text-slate-500 mb-2";

  return (
    <div className="px-4 sm:px-6 md:px-8 lg:px-10 py-6 bg-transparent w-full font-inter">
      <div className="max-w-4xl mx-auto">
        
        {/* Back Link */}
        <button
          type="button"
          onClick={() => navigate("/orgadmin/courses")}
          className="flex items-center gap-2 text-slate-500 hover:text-primary text-sm font-semibold transition bg-transparent border-0 cursor-pointer mb-6"
        >
          <ArrowLeft size={16} /> Back to Courses
        </button>

        {/* Main Form Bento Card */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-8 sm:p-10 shadow-sm relative overflow-visible">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

          <h2 className="text-2xl font-bold text-slate-800 mb-2 relative z-10">
            {cId ? "Update Course Details" : "Create New Course"}
          </h2>
          <p className="text-sm font-medium text-slate-500 mb-8 relative z-10">
            Fill in the information below to configure and publish this course session.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            
            {/* Title & Subtitle Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Title */}
              <div>
                <label className={labelStyles}>
                  Course Title <span className="text-red-500">*</span>
                </label>
                <input
                  name="title"
                  placeholder="e.g. Java Masterclass"
                  value={formData.title}
                  onChange={handleChange}
                  className={inputStyles}
                />
              </div>

              {/* Subtitle Dropdown */}
              <div>
                <label className={labelStyles}>Subtitle</label>
                <div className="space-y-2">
                  <SearchableSelect
                    value={showCustomSubtitle ? "Other" : (SUBTITLE_OPTIONS.includes(formData.subtitle) ? formData.subtitle : "")}
                    onChange={(val) => handleDropdownSelectVal(val, "subtitle", setShowCustomSubtitle)}
                    placeholder="Select Predefined Subtitle"
                    options={[
                      { value: "", label: "Select Predefined Subtitle" },
                      ...SUBTITLE_OPTIONS.map(opt => ({ value: opt, label: opt })),
                      { value: "Other", label: "Other (Type custom subtitle)" }
                    ]}
                  />
                  {showCustomSubtitle && (
                    <input
                      name="subtitle"
                      placeholder="e.g. From Zero to Expert"
                      value={formData.subtitle}
                      onChange={handleChange}
                      className={inputStyles}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className={labelStyles}>Description</label>
              <textarea
                name="description"
                rows={4}
                placeholder="Provide a comprehensive syllabus and details about this course..."
                value={formData.description}
                onChange={handleChange}
                className={`${inputStyles} resize-none`}
              />
              <div className={`text-xs mt-1 font-semibold ${getWordCount(formData.description) > 250 ? "text-red-500" : "text-slate-400"}`}>
                Word count: {getWordCount(formData.description)} / 250
              </div>
            </div>

            {/* Language & Category Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Language Dropdown */}
              <div>
                <label className={labelStyles}>
                  Language <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  <SearchableSelect
                    value={showCustomLanguage ? "Other" : (LANGUAGE_OPTIONS.includes(formData.language) ? formData.language : "")}
                    onChange={(val) => handleDropdownSelectVal(val, "language", setShowCustomLanguage)}
                    placeholder="Select Language"
                    options={[
                      { value: "", label: "Select Language" },
                      ...LANGUAGE_OPTIONS.map(opt => ({ value: opt, label: opt })),
                      { value: "Other", label: "Other (Type custom language)" }
                    ]}
                  />
                  {showCustomLanguage && (
                    <input
                      name="language"
                      placeholder="Type custom language..."
                      value={formData.language}
                      onChange={handleChange}
                      className={inputStyles}
                    />
                  )}
                </div>
              </div>

              {/* Category Dropdown */}
              <div>
                <label className={labelStyles}>
                  Category <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  <SearchableSelect
                    value={showCustomCategory ? "Other" : (CATEGORY_OPTIONS.includes(formData.category) ? formData.category : "")}
                    onChange={(val) => handleDropdownSelectVal(val, "category", setShowCustomCategory)}
                    placeholder="Select Category"
                    options={[
                      { value: "", label: "Select Category" },
                      ...CATEGORY_OPTIONS.map(opt => ({ value: opt, label: opt })),
                      { value: "Other", label: "Other (Type custom category)" }
                    ]}
                  />
                  {showCustomCategory && (
                    <input
                      name="category"
                      placeholder="Type custom category..."
                      value={formData.category}
                      onChange={handleChange}
                      className={inputStyles}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Level & Duration Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Level Select */}
              <div>
                <label className={labelStyles}>
                  Difficulty Level <span className="text-red-500">*</span>
                </label>
                <SearchableSelect
                  value={formData.level}
                  onChange={(val) => setFormData(prev => ({ ...prev, level: val }))}
                  placeholder="Select Level"
                  options={[
                    { value: "", label: "Select Level" },
                    { value: "Beginner", label: "Beginner" },
                    { value: "Intermediate", label: "Intermediate" },
                    { value: "Advanced", label: "Advanced" }
                  ]}
                />
              </div>

              {/* Duration Select */}
              <div>
                <label className={labelStyles}>
                  Duration <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  <SearchableSelect
                    value={showCustomDuration ? "Other" : (DURATION_OPTIONS.includes(formData.duration) ? formData.duration : "")}
                    onChange={(val) => handleDropdownSelectVal(val, "duration", setShowCustomDuration)}
                    placeholder="Select Duration"
                    options={[
                      { value: "", label: "Select Duration" },
                      ...DURATION_OPTIONS.map(opt => ({ value: opt, label: opt })),
                      { value: "Other", label: "Other (Type custom duration)" }
                    ]}
                  />
                  {showCustomDuration && (
                    <input
                      name="duration"
                      placeholder="Type custom duration..."
                      value={formData.duration}
                      onChange={handleChange}
                      className={inputStyles}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Tags Dropdown + Badge Builder */}
            <div>
              <label className={labelStyles}>Course Tags</label>
              <div className="space-y-3">
                {/* Select standard tags */}
                <SearchableSelect
                  value=""
                  onChange={(val) => handleAddTag(val)}
                  placeholder="Add standard tag from list..."
                  options={[
                    { value: "", label: "Add standard tag from list..." },
                    ...COMMON_TAGS.map(tag => ({ value: tag, label: tag }))
                  ]}
                />

                {/* Display tag badges */}
                {currentTags.length > 0 && (
                  <div className="flex flex-wrap gap-2 p-3 bg-slate-50/50 border border-slate-200/50 rounded-2xl">
                    {currentTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 bg-primary/5 text-primary border border-primary/10 rounded-full select-none"
                      >
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="text-primary/60 hover:text-primary transition-colors cursor-pointer bg-transparent border-0 p-0 flex items-center justify-center"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Text field for direct input/custom tags */}
                <input
                  name="tags"
                  placeholder="Type custom tags separated by commas (e.g. Docker, Devops)..."
                  value={formData.tags}
                  onChange={handleChange}
                  className={inputStyles}
                />
              </div>
            </div>

            {/* Image Upload Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Thumbnail Image */}
              <div>
                <label className={`${labelStyles} font-bold`}>Thumbnail Image</label>
                <div className="space-y-3">
                  <div className="flex gap-4 items-center">
                    <label className="flex-1 flex items-center justify-between border border-slate-200 p-3 rounded-2xl bg-slate-50/30 hover:bg-slate-50/50 cursor-pointer transition text-sm text-slate-600">
                      <span className="truncate">{uploadingThumbnail ? "Uploading..." : "Choose File..."}</span>
                      <Upload size={16} className="text-slate-400" />
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingThumbnail}
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleImageUpload(e.target.files[0], "thumbnail");
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {formData.thumbnailUrl && (
                    <div className="relative w-40 h-24 rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                      <img
                        src={formData.thumbnailUrl}
                        alt="Thumbnail Preview"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 bg-emerald-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                        Active
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Certificate Sample */}
              <div>
                <label className={`${labelStyles} font-bold`}>Certificate Sample Image</label>
                <div className="space-y-3">
                  <div className="flex gap-4 items-center">
                    <label className="flex-1 flex items-center justify-between border border-slate-200 p-3 rounded-2xl bg-slate-50/30 hover:bg-slate-50/50 cursor-pointer transition text-sm text-slate-600">
                      <span className="truncate">{uploadingCertificate ? "Uploading..." : "Choose File..."}</span>
                      <Upload size={16} className="text-slate-400" />
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingCertificate}
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleImageUpload(e.target.files[0], "certificateSample");
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {formData.certificateSampleUrl && (
                    <div className="relative w-40 h-24 rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                      <img
                        src={formData.certificateSampleUrl}
                        alt="Certificate Preview"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 bg-emerald-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                        Active
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Price & Visibility Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end pt-4 border-t border-slate-100">
              
              {/* Visibility Select */}
              <div>
                <label className={labelStyles}>Course Visibility</label>
                <SearchableSelect
                  value={formData.visibility}
                  onChange={(val) => setFormData(prev => ({ ...prev, visibility: val }))}
                  placeholder="Select Visibility"
                  options={[
                    { value: "PUBLIC", label: "Public" },
                    { value: "PRIVATE", label: "Private" }
                  ]}
                />
              </div>

              {/* Free status and Price input */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isFree"
                    name="isFree"
                    checked={formData.isFree}
                    onChange={handleChange}
                    className="w-4 h-4 rounded text-primary focus:ring-primary/20 border-slate-300"
                  />
                  <label
                    htmlFor="isFree"
                    className="ml-2 text-sm font-semibold text-slate-600 select-none cursor-pointer"
                  >
                    Is this course free?
                  </label>
                </div>
                {!formData.isFree && (
                  <div>
                    <label className={labelStyles}>Price (₹)</label>
                    <input
                      type="number"
                      name="price"
                      placeholder="e.g. 4999"
                      value={formData.price}
                      onChange={handleChange}
                      className={inputStyles}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-6 border-t border-slate-150">
              <button
                type="button"
                onClick={() => navigate("/orgadmin/courses")}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-primary hover:bg-primary/5 transition-all text-sm font-semibold cursor-pointer bg-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-primary hover:bg-violet-600 text-white font-semibold text-sm transition-all shadow-[0_4px_12px_rgba(139,92,246,0.15)] cursor-pointer"
              >
                {cId ? "Update Course" : "Create Course"}
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}

export default AddCourse;

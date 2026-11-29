import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { limitTo250Words } from "../../utils/textUtils";
import { deleteCourse, deleteCourseContent, deleteCourseEnrollments, getCourseById, registerCourseStudent, registerCourseStudentBulk } from "../../services/OrgAdminService";
import { toast } from "react-toastify";
import CourseFaqs from "./CourseFaqs";
import CourseReviews from "./CourseReviews";
import CourseOutcomes from "./CourseOutcomes";
import CourseInstructors from "./CourseInstructors";
import CourseCertificate from "./CourseCertificate";
import CourseTags from "./CourseTags";
import CourseDetails from "./CourseDetails";
import { 
  Edit, 
  Trash2, 
  BookOpen, 
  UserPlus, 
  Layers, 
  Globe, 
  Tag, 
  IndianRupee, 
  Clock, 
  BookOpenCheck, 
  X,
  Users,
  Copy,
  Calendar
} from "lucide-react";

function CoursePage() {
  const navigate = useNavigate();
  const { cId } = useParams();
  const [course, setCourse] = useState(null);

  // Student registration states
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [isBulk, setIsBulk] = useState(false);
  const [studentFormData, setStudentFormData] = useState({
    name: "",
    email: "",
    password: "",
    mobile: "",
    learningMode: "ONLINE",
  });
  const [csvFile, setCsvFile] = useState(null);
  const [bulkLearningMode, setBulkLearningMode] = useState("ONLINE");
  const [registering, setRegistering] = useState(false);
  const [bulkUploading, setBulkUploading] = useState(false);

  const fetchCourse = async () => {
    try {
      const response = await getCourseById(cId);
      setCourse(response.data);
    } catch (error) {
      console.error("Error fetching course:", error);
    }
  };

  const handleDelete = async () => {
    const ok = window.confirm("Are you sure you want to delete this course? This action is irreversible.");
    if (!ok) return;
    try {
      // Clean up course contents and sections
      try {
        await deleteCourseContent(cId);
      } catch (err) {
        console.error("Error deleting course content/sections:", err);
      }

      // Clean up course enrollments
      try {
        await deleteCourseEnrollments(cId);
      } catch (err) {
        console.error("Error deleting course enrollments:", err);
      }

      // Delete the course record permanently
      await deleteCourse(cId);
      toast.success("Course deleted successfully");
      navigate("/orgadmin/courses");
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete course");
    }
  };

  const resetStudentForm = () => {
    setStudentFormData({
      name: "",
      email: "",
      password: "",
      mobile: "",
      learningMode: "ONLINE",
    });
    setBulkLearningMode("ONLINE");
    setCsvFile(null);
    setRegistering(false);
    setBulkUploading(false);
  };

  const closeStudentModal = () => {
    setShowStudentModal(false);
    resetStudentForm();
  };

  const handleStudentChange = (e) => {
    const { name, value } = e.target;
    setStudentFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegisterStudent = async (e) => {
    e.preventDefault();
    if (registering) return;
    try {
      setRegistering(true);
      await registerCourseStudent(cId, studentFormData);
      toast.success("Student registered and enrolled successfully!");
      closeStudentModal();
    } catch (err) {
      console.error(err);
      const errorMessage = typeof err?.response?.data === "string"
        ? err.response.data
        : (err?.response?.data?.message || "Error registering student");
      toast.error(errorMessage);
    } finally {
      setRegistering(false);
    }
  };

  const handleBulkRegisterStudent = async () => {
    if (!csvFile) {
      toast.info("Please select a CSV file first.");
      return;
    }
    try {
      setBulkUploading(true);
      const response = await registerCourseStudentBulk(cId, csvFile, bulkLearningMode);
      const apiResponse = response?.data;
      const result = apiResponse?.data;

      const successCount = result?.registered?.length || 0;
      const failedCount = result?.failed?.length || 0;

      if (failedCount > 0) {
        if (successCount === 0) {
          const sampleReason = result?.failed?.[0]?.reason || "Validation failed";
          toast.error(`All ${failedCount} students failed validation! E.g. ${sampleReason}`);
        } else {
          toast.warn(`Registered ${successCount} students successfully. ${failedCount} failed validation.`);
        }
      } else if (successCount > 0) {
        toast.success(`Successfully registered & enrolled all ${successCount} students!`);
      } else {
        toast.success("Bulk registration and enrollment completed successfully!");
      }

      closeStudentModal();
    } catch (error) {
      console.error("Bulk registration failed:", error);
      toast.error(error?.response?.data?.message || "Error during bulk registration");
    } finally {
      setBulkUploading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [cId]);

  if (!course) {
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-violet-600 mb-3"></div>
        <p className="text-gray-500 font-semibold text-sm">Loading course details...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1440px] mx-auto space-y-8 pb-12 animate-in fade-in duration-300 font-inter">
      
      {/* 1. HERO COVER BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-900 via-indigo-950 to-slate-900 text-white shadow-xl shadow-violet-950/10">
        {/* Background glow effects */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-primary/90/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="p-8 md:p-10 flex flex-col lg:flex-row items-center gap-8 relative z-10">
          {/* Cover Details */}
          <div className="flex-grow space-y-4 text-center lg:text-left min-w-0">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <span className="px-3.5 py-1 rounded-full text-[10px] font-bold bg-primary/50/20 text-violet-300 border border-violet-500/30 backdrop-blur-sm uppercase tracking-wider">
                {course.category || "General"}
              </span>
              <span className={`px-3.5 py-1 rounded-full text-[10px] font-bold border backdrop-blur-sm uppercase tracking-wider ${
                course.isPublished 
                  ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" 
                  : "bg-amber-500/20 text-amber-300 border-amber-500/30"
              }`}>
                {course.isPublished ? "Published" : "Draft"}
              </span>
              <span className="px-3.5 py-1 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 backdrop-blur-sm uppercase tracking-wider">
                {course.isFree ? "Free Course" : "Premium"}
              </span>
              {course.isCloned && (
                <span className="flex items-center gap-1 px-3.5 py-1 rounded-full text-[10px] font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30 backdrop-blur-sm uppercase tracking-wider">
                  <Copy className="w-3 h-3" />
                  Cloned Course
                </span>
              )}
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-tight text-white truncate max-w-full">
              {course.title}
            </h1>
            
            {course.subtitle && (
              <p className="text-slate-350 text-base md:text-lg font-medium max-w-2xl leading-relaxed">
                {course.subtitle}
              </p>
            )}
            
            <div className="flex flex-wrap justify-center lg:justify-start gap-5 pt-3 text-slate-300 text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-violet-400" />
                Language: {course.language || "English"}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-violet-400" />
                Visibility: {course.visibility || "Public"}
              </span>
              <span className="flex items-center gap-1.5 font-bold text-violet-300">
                <IndianRupee className="w-4 h-4 text-violet-400" />
                Price: {course.isFree ? "Free" : `₹${course.price || "0"}`}
              </span>
            </div>

            {/* Clone info sub-row */}
            {course.isCloned && (
              <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-semibold text-pink-300/90">
                {course.clonedAt && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Cloned on {new Date(course.clonedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                )}
                {course.startDate && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Starts {new Date(course.startDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                )}
              </div>
            )}
          </div>
          
          {/* Cover Thumbnail / Dynamic placeholder */}
          <div className="shrink-0 w-full sm:w-[320px] lg:w-[360px] aspect-[16/10] rounded-2xl overflow-hidden border-4 border-white/10 shadow-2xl relative group bg-indigo-950">
            {course.thumbnailUrl ? (
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-violet-600/30 to-indigo-950 flex flex-col items-center justify-center p-6 text-center text-white/90">
                <BookOpenCheck className="w-16 h-16 text-violet-400 mb-3 animate-pulse" />
                <span className="font-bold text-sm tracking-wide uppercase">LMS Course Space</span>
                <span className="text-[10px] text-white/50 mt-1 uppercase tracking-widest truncate max-w-[200px]">{course.title}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. ADMIN CONTROLS TOOLBAR */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate(`/orgadmin/update-course/${cId}`)}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-violet-300 hover:text-primary rounded-xl transition cursor-pointer shadow-sm"
          >
            <Edit className="w-3.5 h-3.5 text-slate-400" />
            Update Course
          </button>
          
          <button
            onClick={() => navigate(`/orgadmin/courses/${cId}/assignments`)}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-violet-300 hover:text-primary rounded-xl transition cursor-pointer shadow-sm"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-400" />
            Assignments
          </button>
          
          <button
            onClick={() => setShowStudentModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-primary bg-primary/5 hover:bg-primary/10 rounded-xl transition cursor-pointer border border-primary/10/60"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Add Student
          </button>

          <button
            onClick={() => navigate(`/orgadmin/courses/${cId}/students`)}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-sky-600 bg-sky-50 hover:bg-sky-100 rounded-xl transition cursor-pointer border border-sky-100/60"
          >
            <Users className="w-3.5 h-3.5" />
            View Students
          </button>

          <button
            onClick={handleDelete}
            className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-red-600 bg-red-50/20 hover:bg-red-50 border border-red-100/50 rounded-xl transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Course
          </button>
        </div>

        <button
          onClick={() => navigate(`/orgadmin/courses/${cId}/syllabus`)}
          className="flex items-center gap-2 px-6 py-3 text-xs font-bold text-white bg-primary hover:bg-primary/90 rounded-xl transition cursor-pointer shadow-lg shadow-violet-200 shrink-0 justify-center"
        >
          <Layers className="w-3.5 h-3.5" />
          View & Manage Syllabus
        </button>
      </div>

      {/* 3. TWO-COLUMN DASHBOARD */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (2/3 width) - Content Modules */}
        <div className="lg:col-span-2 space-y-8">
          {/* About/Description Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="w-1.5 h-5 bg-primary/90 rounded-full" />
              Course Description
            </h3>
            <p className="text-slate-650 leading-relaxed text-sm md:text-base whitespace-pre-line font-medium">
              {limitTo250Words(course.description) || "No description available for this course yet."}
            </p>
          </div>
          
          {/* Outcomes Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm">
            <CourseOutcomes />
          </div>

          {/* FAQs Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm">
            <CourseFaqs />
          </div>

          {/* Reviews Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm">
            <CourseReviews />
          </div>
        </div>

        {/* Right Column (1/3 width) - Metadata & Settings */}
        <div className="space-y-8">
          {/* Details Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm">
            <CourseDetails course={course} fetchCourse={fetchCourse} />
          </div>

          {/* Certificate Sample Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
              <span className="w-1.5 h-5 bg-primary/90 rounded-full" />
              Certificate Sample
            </h3>
            <CourseCertificate course={course} />
          </div>

          {/* Instructors Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm">
            <CourseInstructors />
          </div>

          {/* Tags Card */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm">
            <CourseTags course={course} />
          </div>
        </div>

      </div>

      {/* Student Registration Modal */}
      {showStudentModal && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          onClick={closeStudentModal}
        >
          <div
            className="p-6 w-[440px] max-w-full shadow-2xl bg-white relative rounded-3xl border border-primary/10 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                {isBulk ? "Bulk Student Registration" : "Register Student for Course"}
              </h3>
              <button
                onClick={closeStudentModal}
                className="absolute top-4 right-4 cursor-pointer text-gray-400 hover:text-red-500 font-bold p-1 bg-gray-50 hover:bg-gray-100 rounded-full transition"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Toggle tabs */}
            <div className="flex bg-primary/5/50 p-1 rounded-xl">
              <button
                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all duration-300 ${!isBulk ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                onClick={() => setIsBulk(false)}
                disabled={registering || bulkUploading}
              >
                Single Entry
              </button>
              <button
                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all duration-300 ${isBulk ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
                onClick={() => setIsBulk(true)}
                disabled={registering || bulkUploading}
              >
                Bulk Upload (CSV)
              </button>
            </div>

            {!isBulk ? (
              <form className="space-y-4" onSubmit={handleRegisterStudent}>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="John Doe"
                    value={studentFormData.name}
                    onChange={handleStudentChange}
                    className="brand-input w-full"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="johndoe@example.com"
                    value={studentFormData.email}
                    onChange={handleStudentChange}
                    className="brand-input w-full"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Password</label>
                  <input
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    value={studentFormData.password}
                    onChange={handleStudentChange}
                    className="brand-input w-full"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    name="mobile"
                    placeholder="+919876543210"
                    value={studentFormData.mobile}
                    onChange={handleStudentChange}
                    className="brand-input w-full"
                    required
                  />
                </div>

                {/* Learning Mode Toggle */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-2">Student Access Mode</label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setStudentFormData((p) => ({ ...p, learningMode: "ONLINE" }))}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all duration-200 ${
                        studentFormData.learningMode === "ONLINE"
                          ? "border-blue-400 bg-blue-50 text-blue-700 shadow-sm"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                      id="course-mode-online-btn"
                    >
                      🔵 Online
                    </button>
                    <button
                      type="button"
                      onClick={() => setStudentFormData((p) => ({ ...p, learningMode: "OFFLINE" }))}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all duration-200 ${
                        studentFormData.learningMode === "OFFLINE"
                          ? "border-emerald-400 bg-emerald-50 text-emerald-700 shadow-sm"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                      id="course-mode-offline-btn"
                    >
                      🟢 Offline
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1.5">
                    <strong>Online:</strong> sequential video unlock &nbsp;|&nbsp; <strong>Offline:</strong> all content open immediately
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                  <button
                    type="button"
                    onClick={closeStudentModal}
                    disabled={registering}
                    className="brand-btn-secondary flex-1 py-2 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={registering}
                    className="brand-btn-primary flex-1 py-2 text-xs"
                  >
                    {registering ? "Registering…" : "Register & Enroll"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="border border-dashed border-primary/20 rounded-xl p-6 text-center bg-primary/5/10 hover:bg-primary/5/20 transition-all duration-300">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="csv-file-upload"
                  />
                  <label htmlFor="csv-file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                    <span className="text-sm font-semibold text-primary">Click to upload CSV</span>
                    <span className="text-xs text-gray-400">
                      {csvFile ? csvFile.name : "or drag and drop your file here"}
                    </span>
                  </label>
                </div>

                {/* Default Access Mode Selector for Bulk */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-2">Default Batch Access Mode</label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setBulkLearningMode("ONLINE")}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all duration-200 ${
                        bulkLearningMode === "ONLINE"
                          ? "border-blue-400 bg-blue-50 text-blue-700 shadow-sm"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      🔵 Online
                    </button>
                    <button
                      type="button"
                      onClick={() => setBulkLearningMode("OFFLINE")}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all duration-200 ${
                        bulkLearningMode === "OFFLINE"
                          ? "border-emerald-400 bg-emerald-50 text-emerald-700 shadow-sm"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      🟢 Offline
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1.5">
                    <strong>Online:</strong> sequential video unlock &nbsp;|&nbsp; <strong>Offline:</strong> all content open immediately
                  </p>
                </div>

                <p className="text-[11px] text-gray-400 bg-gray-55 p-2.5 rounded-lg border border-gray-100 leading-relaxed">
                  Required CSV columns: <code className="font-semibold text-primary">name</code>, <code className="font-semibold text-primary">email</code>, <code className="font-semibold text-primary">password</code>, <code className="font-semibold text-primary">mobile</code> (or <code className="font-semibold text-primary">phoneNumber</code>)
                  <br />
                  <span className="text-amber-600 font-semibold block mt-1">
                    * Mobile numbers must start with '+' and include country code (e.g. +919876543210).
                  </span>
                </p>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                  <button
                    type="button"
                    onClick={closeStudentModal}
                    disabled={bulkUploading}
                    className="brand-btn-secondary flex-1 py-2 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkRegisterStudent}
                    disabled={!csvFile || bulkUploading}
                    className={`brand-btn-primary flex-1 py-2 text-xs ${
                      !csvFile || bulkUploading ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {bulkUploading ? "Uploading…" : "Upload & Register"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CoursePage;

import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import { 
  getStudentProfile, 
  updateStudentProfile, 
  uploadFile, 
  uploadResumeAndParse,
  getStudentActivityReport,
  getUserCertificates
} from "../../services/StudentService";
import {
  User,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  Upload,
  Globe,
  Award,
  BookOpen,
  Briefcase,
  Layers,
  FileText,
  Percent,
  CheckCircle,
  FileCode,
  Check
} from "lucide-react";
import { toast } from "react-toastify";

function ProfilePage() {
  const { studentAuth } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("view-edit"); // "view-edit" or "insights"
  
  // Section refs for scrolling
  const sectionRefs = {
    preference: useRef(null),
    education: useRef(null),
    skills: useRef(null),
    languages: useRef(null),
    internships: useRef(null),
    projects: useRef(null),
    summary: useRef(null),
    accomplishments: useRef(null),
    exams: useRef(null),
    resume: useRef(null)
  };

  // Modals state
  const [activeModal, setActiveModal] = useState(null); // 'preference', 'education', 'skills', etc.
  const [modalData, setModalData] = useState(null);
  const [editIndex, setEditIndex] = useState(-1);

  useEffect(() => {
    fetchProfile();
  }, [studentAuth?.userId]);

  const fetchProfile = async () => {
    if (!studentAuth?.userId) return;
    try {
      setLoading(true);
      const [profileRes, reportRes, certsRes] = await Promise.all([
        getStudentProfile(studentAuth.userId),
        getStudentActivityReport(studentAuth.userId).catch(err => {
          console.error("Failed to load activity report:", err);
          return { data: null };
        }),
        getUserCertificates(studentAuth.userId).catch(err => {
          console.error("Failed to load certificates:", err);
          return { data: [] };
        })
      ]);
      setProfileData(profileRes.data);
      localStorage.setItem("studentProfilePictureUrl", profileRes.data?.profilePictureUrl || "");
      window.dispatchEvent(new Event("profilePictureUpdated"));
      setReportData(reportRes.data);
      setCertificates(certsRes.data || []);
    } catch (err) {
      console.error("Failed to load profile details:", err);
      toast.error("Could not fetch profile details");
    } finally {
      setLoading(false);
    }
  };

  const handleScrollToSection = (sectionKey) => {
    const targetRef = sectionRefs[sectionKey];
    if (targetRef && targetRef.current) {
      targetRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Parsing JSON fields helper
  const parseJsonField = (fieldValue, defaultValue = []) => {
    if (!fieldValue) return defaultValue;
    if (Array.isArray(fieldValue)) return fieldValue;
    try {
      return typeof fieldValue === "string" ? JSON.parse(fieldValue) : fieldValue;
    } catch (e) {
      console.error("Failed to parse field", fieldValue, e);
      return defaultValue;
    }
  };

  // Save profile updates helper
  const saveProfileUpdates = async (updatedFields) => {
    try {
      const payload = {
        ...profileData,
        ...updatedFields
      };

      await updateStudentProfile(payload);
      localStorage.setItem("studentProfilePictureUrl", payload.profilePictureUrl || "");
      window.dispatchEvent(new Event("profilePictureUpdated"));
      toast.success("Profile updated successfully!");
      fetchProfile();
      setActiveModal(null);
      setModalData(null);
      setEditIndex(-1);
    } catch (err) {
      console.error("Update profile failed:", err);
      toast.error("Failed to save changes");
    }
  };

  // Dynamic Profile Completion Calculation
  const calculateCompletion = () => {
    if (!profileData) return 0;
    let score = 30; // base score for registration details
    
    if (profileData.profilePictureUrl) score += 5;
    if (profileData.gender) score += 5;
    if (profileData.dateOfBirth) score += 5;
    if (profileData.bio) score += 10;
    if (profileData.preferredJobType || profileData.preferredLocation) score += 5;
    
    const edu = parseJsonField(profileData.educationHistory);
    if (edu.length > 0) score += 10;
    
    const skillsList = profileData.skills || [];
    if (skillsList.length > 0) score += 10;
    
    const projectList = parseJsonField(profileData.projects);
    if (projectList.length > 0) score += 10;
    
    const internList = parseJsonField(profileData.internships);
    if (internList.length > 0) score += 10;
    
    const langList = parseJsonField(profileData.languages);
    if (langList.length > 0) score += 5;

    return Math.min(score, 100);
  };

  const getMissingDetails = () => {
    if (!profileData) return [];
    const missing = [];
    const edu = parseJsonField(profileData.educationHistory);
    const skillsList = profileData.skills || [];
    const projectList = parseJsonField(profileData.projects);
    const internList = parseJsonField(profileData.internships);

    if (edu.length === 0) missing.push({ label: "Add education history", pct: 10, section: "education" });
    if (skillsList.length === 0) missing.push({ label: "Add key skills", pct: 10, section: "skills" });
    if (projectList.length === 0) missing.push({ label: "Add projects", pct: 10, section: "projects" });
    if (internList.length === 0) missing.push({ label: "Add internships", pct: 10, section: "internships" });
    if (!profileData.bio) missing.push({ label: "Add profile summary/bio", pct: 10, section: "summary" });
    if (!profileData.gender || !profileData.dateOfBirth) missing.push({ label: "Complete personal details", pct: 10, section: "resume" });

    return missing;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  const completionPct = calculateCompletion();
  const missingDetails = getMissingDetails();

  // Parsing JSON arrays for render
  const educations = parseJsonField(profileData?.educationHistory);
  const internships = parseJsonField(profileData?.internships);
  const projects = parseJsonField(profileData?.projects);
  const languages = parseJsonField(profileData?.languages);
  const certifications = parseJsonField(profileData?.certifications);
  const exams = parseJsonField(profileData?.competitiveExams);

  return (
    <div className="min-h-screen bg-slate-50/60 font-inter text-slate-800">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        {/* Top Banner Profile Summary */}
      <div className="w-full mt-6">
        <div className="relative overflow-hidden rounded-[32px] bg-white border border-slate-200 p-6 md:p-8 flex flex-col lg:flex-row justify-between gap-8 items-stretch text-slate-800 shadow-sm hover:shadow-md transition-all duration-300">
          {/* Decorative blur elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none" />

          {/* Profile Circle & Details */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 flex-grow relative z-10">
            {/* SVG Completion Ring */}
            <div className="relative w-36 h-36 flex-shrink-0">
              <svg className="w-full h-full transform -rotate-95" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="stroke-slate-100"
                  strokeWidth="6"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="stroke-emerald-400 transition-all duration-500 ease-out"
                  strokeWidth="6"
                  fill="transparent"
                  strokeDasharray={`${2 * Math.PI * 42}`}
                  strokeDashoffset={`${2 * Math.PI * 42 * (1 - completionPct / 100)}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <img
                  src={profileData?.profilePictureUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256"}
                  alt="avatar"
                  className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                />
                <span className="absolute bottom-2 bg-emerald-500 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full shadow border-2 border-white">
                  {completionPct}%
                </span>
              </div>
            </div>

            {/* Basic Info */}
            <div className="flex-grow text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-800 uppercase">
                  {profileData?.name}
                </h1>
                <button 
                  onClick={() => {
                    setActiveModal("basic");
                    setModalData({
                      name: profileData?.name || "",
                      collegeName: profileData?.collegeName || "",
                      gender: profileData?.gender || "",
                      dateOfBirth: profileData?.dateOfBirth || "",
                      preferredLocation: profileData?.preferredLocation || "",
                      profilePictureUrl: profileData?.profilePictureUrl || ""
                    });
                  }}
                  className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-primary rounded-full transition bg-transparent border-0 cursor-pointer"
                >
                  <Edit2 size={14} />
                </button>
              </div>
              <p className="text-slate-500 font-semibold text-xs mt-1">
                {profileData?.collegeName || "Add College Name"}
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-xs text-slate-650">
                <div className="flex items-center gap-2 bg-slate-50/50 border border-slate-100/50 px-3.5 py-2 rounded-2xl">
                  <MapPin size={14} className="text-primary/70" />
                  <span className="font-semibold truncate">{profileData?.preferredLocation || "Location Not Provided"}</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-50/50 border border-slate-100/50 px-3.5 py-2 rounded-2xl">
                  <Phone size={14} className="text-primary/70" />
                  <span className="font-semibold truncate">{profileData?.mobile || "Phone Not Provided"}</span>
                  {profileData?.mobile && <CheckCircle size={12} className="text-emerald-500 ml-auto" />}
                </div>
                <div className="flex items-center gap-2 bg-slate-50/50 border border-slate-100/50 px-3.5 py-2 rounded-2xl">
                  <User size={14} className="text-primary/70" />
                  <span className="font-semibold truncate">{profileData?.gender || "Gender Not Provided"}</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-50/50 border border-slate-100/50 px-3.5 py-2 rounded-2xl">
                  <Mail size={14} className="text-primary/70" />
                  <span className="font-semibold truncate max-w-[140px] sm:max-w-none">{profileData?.email}</span>
                  <CheckCircle size={12} className="text-emerald-500 ml-auto" />
                </div>
                <div className="flex items-center gap-2 bg-slate-50/50 border border-slate-100/50 px-3.5 py-2 rounded-2xl sm:col-span-2">
                  <Calendar size={14} className="text-primary/70" />
                  <span className="font-semibold">Date of Birth: {profileData?.dateOfBirth || "Add Date of Birth"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Missing Details Panel */}
          {missingDetails.length > 0 && (
            <div className="lg:w-80 bg-slate-50/50 border border-slate-100/50 rounded-2xl p-5 flex flex-col justify-between relative z-10">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-700">Complete Profile</span>
                  <span className="text-[10px] font-semibold bg-emerald-500 text-white px-2 py-0.5 rounded-full">
                    {missingDetails.length} missing
                  </span>
                </div>
                <div className="space-y-2">
                  {missingDetails.slice(0, 2).map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white border border-slate-100/50 p-2.5 rounded-xl text-xs font-semibold text-slate-600">
                      <span className="truncate mr-2">{item.label}</span>
                      <button 
                        onClick={() => handleScrollToSection(item.section)} 
                        className="text-primary hover:bg-primary hover:text-white border border-primary/20 px-2.5 py-1 rounded-xl transition shrink-0 font-semibold bg-transparent cursor-pointer"
                      >
                        +{item.pct}%
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <button
                onClick={() => handleScrollToSection(missingDetails[0].section)}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl text-xs py-2.5 mt-4 transition shadow-sm border-0 cursor-pointer"
              >
                Add {missingDetails.length} missing details
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="w-full mt-6">
        <div className="flex gap-2 border-b border-gray-200/50 pb-3">
          <button
            onClick={() => setActiveTab("view-edit")}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200 ${
              activeTab === "view-edit"
                ? "bg-gradient-to-r from-primary to-[var(--primary)] text-white shadow-md shadow-primary/15"
                : "bg-white/60 hover:bg-white text-gray-600 border border-gray-100"
            }`}
          >
            View & Edit
          </button>
          <button
            onClick={() => setActiveTab("insights")}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200 ${
              activeTab === "insights"
                ? "bg-gradient-to-r from-primary to-[var(--primary)] text-white shadow-md shadow-primary/15"
                : "bg-white/60 hover:bg-white text-gray-600 border border-gray-100"
            }`}
          >
            Activity Insights
          </button>
        </div>
      </div>

      {/* Main Split Layout */}
      {activeTab === "view-edit" ? (
        <div className="w-full mt-6 grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Left Navigation Sidebar */}
          <div className="hidden lg:block rounded-[32px] border border-slate-200 bg-white p-5 sticky top-24 shadow-sm">
            <h3 className="font-bold text-[10px] tracking-[0.2em] text-slate-400 uppercase px-3 mb-3">
              Quick links
            </h3>
            <div className="space-y-1">
              {[
                { label: "Resume", key: "resume" },
                { label: "Preferences", key: "preference" },
                { label: "Education", key: "education" },
                { label: "Key skills", key: "skills" },
                { label: "Languages", key: "languages" },
                { label: "Internships", key: "internships" },
                { label: "Projects", key: "projects" },
                { label: "Profile summary", key: "summary" },
                { label: "Accomplishments", key: "accomplishments" },
                { label: "Competitive exams", key: "exams" }
              ].map((link) => (
                <button
                  key={link.key}
                  onClick={() => handleScrollToSection(link.key)}
                  className="w-full text-left font-semibold text-xs text-slate-500 hover:bg-primary/5 hover:text-primary px-3.5 py-2.5 rounded-xl transition bg-transparent border-0 cursor-pointer"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Main Panel Sections */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Row 1: Resume (Full Width) */}
            <div ref={sectionRefs.resume} className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300 relative">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center">
                  <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                  <h2 className="font-bold text-base text-slate-800">Resume</h2>
                </div>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Your resume is the first impression you make on potential employers. Craft it carefully to secure your desired job or internship.
              </p>
              
              {profileData?.resumeUrl ? (
                <div className="p-4 bg-primary/5 border border-primary/10 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="text-primary w-9 h-9" />
                    <div>
                      <span className="font-bold text-slate-700 text-xs block truncate max-w-[200px] md:max-w-md">
                        {profileData?.resumeUrl.substring(profileData.resumeUrl.lastIndexOf("/") + 1) || "Resume.pdf"}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">Attached resume</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={profileData.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 hover:bg-primary/10 text-primary rounded-xl transition"
                      title="Download/View Resume"
                    >
                      <ExternalLink size={16} />
                    </a>
                    <button
                      onClick={() => saveProfileUpdates({ resumeUrl: "" })}
                      className="p-2 hover:bg-red-50 text-red-500 rounded-xl transition bg-transparent border-0 cursor-pointer"
                      title="Remove Resume"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center bg-slate-50/30 hover:border-primary/20 transition-colors">
                  <Upload className="text-slate-350 w-10 h-10 mb-3 animate-pulse" />
                  <p className="text-xs font-bold text-slate-700">Upload Your Resume File</p>
                  <p className="text-[10px] text-slate-400 mt-1 mb-4">Supported formats: PDF, DOCX (Max 10MB)</p>
                  
                  <label className="bg-primary hover:bg-violet-600 text-white font-bold text-[10px] px-6 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-2 shadow-md">
                    <Upload size={12} />
                    Choose Resume File
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files[0];
                        if (file) {
                          const loadingToast = toast.loading("Uploading and parsing resume...");
                          try {
                            const formData = new FormData();
                            formData.append("file", file);
                            const res = await uploadResumeAndParse(formData);
                            setProfileData(res.data);
                            toast.update(loadingToast, {
                              render: "Resume processed successfully!",
                              type: "success",
                              isLoading: false,
                              autoClose: 3000
                            });
                          } catch (err) {
                            toast.update(loadingToast, {
                              render: "Failed to process resume.",
                              type: "error",
                              isLoading: false,
                              autoClose: 3000
                            });
                          }
                        }
                      }}
                    />
                  </label>
                </div>
              )}
            </div>

            {/* Row 2: Preferences & Skills (Side-by-side Grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Preferences */}
              <div ref={sectionRefs.preference} className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300 relative flex flex-col justify-between">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center">
                    <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                    <h2 className="font-bold text-base text-slate-800">Preferences</h2>
                  </div>
                  <button 
                    onClick={() => {
                      setActiveModal("preference");
                      setModalData({
                        preferredJobType: profileData?.preferredJobType || "",
                        preferredLocation: profileData?.preferredLocation || "",
                        availabilityToWork: profileData?.availabilityToWork || ""
                      });
                    }}
                    className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-primary transition bg-transparent border-0 cursor-pointer"
                  >
                    <Edit2 size={14} />
                  </button>
                </div>
                <div className="space-y-4 text-xs">
                  <div>
                    <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Preferred job type</span>
                    <p className="font-bold text-slate-700 mt-1">
                      {profileData?.preferredJobType || "Add Job Type (e.g. Jobs, Internships)"}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Availability to work</span>
                    <p className="font-bold text-slate-700 mt-1">
                      {profileData?.availabilityToWork || "Add availability (e.g. More than 3 Months)"}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold uppercase tracking-wider block text-[10px]">Preferred location</span>
                    <p className="font-bold text-slate-700 mt-1">
                      {profileData?.preferredLocation || "Add preferred location (e.g. Bangalore/Bengaluru)"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Key Skills */}
              <div ref={sectionRefs.skills} className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300 relative flex flex-col justify-between">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center">
                    <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                    <h2 className="font-bold text-base text-slate-800">Key Skills</h2>
                  </div>
                  <button 
                    onClick={() => {
                      setActiveModal("skills");
                      setModalData(profileData?.skills?.join(", ") || "");
                    }}
                    className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-primary transition bg-transparent border-0 cursor-pointer"
                  >
                    <Edit2 size={14} />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 overflow-y-auto max-h-40 py-1">
                  {!profileData?.skills || profileData.skills.length === 0 ? (
                    <p className="text-slate-400 text-xs">No skills added yet.</p>
                  ) : (
                    profileData.skills.map((skill, idx) => (
                      <span 
                        key={idx} 
                        className="bg-slate-50 border border-slate-100 text-slate-700 font-semibold text-[10px] px-3 py-1.5 rounded-full"
                      >
                        {skill}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Row 3: Education & Languages (Side-by-side Grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Education */}
              <div ref={sectionRefs.education} className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300 relative flex flex-col justify-between">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center">
                    <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                    <h2 className="font-bold text-base text-slate-800">Education</h2>
                  </div>
                  <button 
                    onClick={() => {
                      setActiveModal("education");
                      setModalData({
                        institution: "",
                        degree: "",
                        startDate: "",
                        endDate: "",
                        gpa: "",
                        details: ""
                      });
                      setEditIndex(-1);
                    }}
                    className="text-xs font-semibold text-primary hover:text-violet-800 flex items-center gap-1 bg-primary/5 hover:bg-primary/10 px-3 py-1.5 rounded-xl transition cursor-pointer border-0"
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>
                <div className="space-y-4 max-h-64 overflow-y-auto py-1">
                  {educations.length === 0 ? (
                    <p className="text-slate-400 text-xs">No education details added yet.</p>
                  ) : (
                    educations.map((edu, idx) => (
                      <div key={idx} className="relative group border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                        <div className="absolute right-0 top-0 opacity-0 group-hover:opacity-100 flex gap-2 transition">
                          <button
                            onClick={() => {
                              setActiveModal("education");
                              setModalData(edu);
                              setEditIndex(idx);
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-primary bg-transparent border-0 cursor-pointer"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => {
                              const updated = [...educations];
                              updated.splice(idx, 1);
                              saveProfileUpdates({ educationHistory: updated });
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-red-650 bg-transparent border-0 cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                        <h4 className="font-bold text-slate-800 text-xs">{edu.degree}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{edu.institution}</p>
                        <div className="flex gap-4 mt-2 text-[10px] text-slate-400 font-bold">
                          <span>{edu.startDate} — {edu.endDate}</span>
                          {edu.gpa && <span>GPA/Score: {edu.gpa}</span>}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Languages */}
              <div ref={sectionRefs.languages} className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300 relative flex flex-col justify-between">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center">
                    <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                    <h2 className="font-bold text-base text-slate-800">Languages</h2>
                  </div>
                  <button 
                    onClick={() => {
                      setActiveModal("languages");
                      setModalData({
                        name: "",
                        proficiency: "Can speak, read and write"
                      });
                      setEditIndex(-1);
                    }}
                    className="text-xs font-semibold text-primary hover:text-violet-800 flex items-center gap-1 bg-primary/5 hover:bg-primary/10 px-3 py-1.5 rounded-xl transition cursor-pointer border-0"
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto py-1">
                  {languages.length === 0 ? (
                    <p className="text-slate-400 text-xs">No languages added yet.</p>
                  ) : (
                    languages.map((lang, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 bg-slate-50/50 rounded-2xl border border-slate-100/50 group relative">
                        <div>
                          <h4 className="font-bold text-slate-800 text-xs">{lang.name}</h4>
                          <p className="text-[10px] text-slate-450 mt-0.5">{lang.proficiency}</p>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition">
                          <button
                            onClick={() => {
                              setActiveModal("languages");
                              setModalData(lang);
                              setEditIndex(idx);
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-450 hover:text-primary bg-transparent border-0 cursor-pointer"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => {
                              const updated = [...languages];
                              updated.splice(idx, 1);
                              saveProfileUpdates({ languages: updated });
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-450 hover:text-red-600 bg-transparent border-0 cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Row 4: Internships & Projects (Side-by-side Grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Internships */}
              <div ref={sectionRefs.internships} className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300 relative flex flex-col justify-between">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center">
                    <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                    <h2 className="font-bold text-base text-slate-800">Experience</h2>
                  </div>
                  <button 
                    onClick={() => {
                      setActiveModal("internship");
                      setModalData({
                        company: "",
                        role: "",
                        startDate: "",
                        endDate: "",
                        description: ""
                      });
                      setEditIndex(-1);
                    }}
                    className="text-xs font-semibold text-primary hover:text-violet-800 flex items-center gap-1 bg-primary/5 hover:bg-primary/10 px-3 py-1.5 rounded-xl transition cursor-pointer border-0"
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>
                <div className="space-y-4 max-h-72 overflow-y-auto py-1">
                  {internships.length === 0 ? (
                    <p className="text-slate-400 text-xs">No experience details added yet.</p>
                  ) : (
                    internships.map((intern, idx) => (
                      <div key={idx} className="relative group border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                        <div className="absolute right-0 top-0 opacity-0 group-hover:opacity-100 flex gap-2 transition">
                          <button
                            onClick={() => {
                              setActiveModal("internship");
                              setModalData(intern);
                              setEditIndex(idx);
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-primary bg-transparent border-0 cursor-pointer"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => {
                              const updated = [...internships];
                              updated.splice(idx, 1);
                              saveProfileUpdates({ internships: updated });
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-red-650 bg-transparent border-0 cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                        <h4 className="font-bold text-slate-800 text-xs">{intern.role}</h4>
                        <p className="text-xs text-primary font-semibold mt-0.5">{intern.company}</p>
                        <p className="text-[10px] text-slate-400 font-bold mt-1">{intern.startDate} — {intern.endDate}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Projects */}
              <div ref={sectionRefs.projects} className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300 relative flex flex-col justify-between">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center">
                    <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                    <h2 className="font-bold text-base text-slate-800">Projects</h2>
                  </div>
                  <button 
                    onClick={() => {
                      setActiveModal("projects");
                      setModalData({
                        title: "",
                        techStack: "",
                        description: "",
                        link: ""
                      });
                      setEditIndex(-1);
                    }}
                    className="text-xs font-semibold text-primary hover:text-violet-800 flex items-center gap-1 bg-primary/5 hover:bg-primary/10 px-3 py-1.5 rounded-xl transition cursor-pointer border-0"
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>
                <div className="space-y-4 max-h-72 overflow-y-auto py-1">
                  {projects.length === 0 ? (
                    <p className="text-slate-400 text-xs">No project details added yet.</p>
                  ) : (
                    projects.map((proj, idx) => (
                      <div key={idx} className="relative group border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                        <div className="absolute right-0 top-0 opacity-0 group-hover:opacity-100 flex gap-2 transition">
                          <button
                            onClick={() => {
                              setActiveModal("projects");
                              setModalData(proj);
                              setEditIndex(idx);
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-primary bg-transparent border-0 cursor-pointer"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => {
                              const updated = [...projects];
                              updated.splice(idx, 1);
                              saveProfileUpdates({ projects: updated });
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-red-650 bg-transparent border-0 cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-800 text-xs">{proj.title}</h4>
                          {proj.link && (
                            <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-violet-800">
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                        {proj.techStack && (
                          <span className="inline-block text-[9px] bg-primary/5 text-primary font-bold px-2 py-0.5 rounded-full mt-1.5">
                            {proj.techStack}
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Row 5: Profile Summary (Full Width) */}
            <div ref={sectionRefs.summary} className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300 relative">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center">
                  <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                  <h2 className="font-bold text-base text-slate-800">Profile Summary</h2>
                </div>
                <button 
                  onClick={() => {
                    setActiveModal("summary");
                    setModalData(profileData?.bio || "");
                  }}
                  className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-primary transition bg-transparent border-0 cursor-pointer"
                >
                  <Edit2 size={14} />
                </button>
              </div>
              <p className="text-xs text-slate-650 leading-relaxed font-medium">
                {profileData?.bio || "Your Profile Summary should mention the highlights of your career and education, what your professional interests are, and what kind of a career you are looking for. Write a meaningful summary."}
              </p>
            </div>

            {/* Row 6: Accomplishments & Competitive Exams (Side-by-side Grid) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Accomplishments */}
              <div ref={sectionRefs.accomplishments} className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300 relative flex flex-col justify-between">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center">
                    <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                    <h2 className="font-bold text-base text-slate-800">Accomplishments</h2>
                  </div>
                  <button 
                    onClick={() => {
                      setActiveModal("accomplishment");
                      setModalData({
                        name: "",
                        issuer: "",
                        date: ""
                      });
                      setEditIndex(-1);
                    }}
                    className="text-xs font-semibold text-primary hover:text-violet-800 flex items-center gap-1 bg-primary/5 hover:bg-primary/10 px-3 py-1.5 rounded-xl transition cursor-pointer border-0"
                  >
                    <Plus size={14} /> Add Cert
                  </button>
                </div>
                
                <div className="space-y-3 max-h-64 overflow-y-auto py-1">
                  {certifications.length === 0 ? (
                    <p className="text-slate-400 text-xs">No certifications added yet.</p>
                  ) : (
                    certifications.map((cert, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 bg-slate-50/50 rounded-2xl border border-slate-100/50 group relative">
                        <div>
                          <h4 className="font-bold text-slate-800 text-xs">{cert.name}</h4>
                          <p className="text-[10px] text-slate-450 mt-0.5">{cert.issuer} {cert.date ? `| ${cert.date}` : ""}</p>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition">
                          <button
                            onClick={() => {
                              setActiveModal("accomplishment");
                              setModalData(cert);
                              setEditIndex(idx);
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-450 hover:text-primary bg-transparent border-0 cursor-pointer"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => {
                              const updated = [...certifications];
                              updated.splice(idx, 1);
                              saveProfileUpdates({ certifications: updated });
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-450 hover:text-red-600 bg-transparent border-0 cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Competitive Exams */}
              <div ref={sectionRefs.exams} className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-all duration-300 relative flex flex-col justify-between">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                  <div className="flex items-center">
                    <div className="w-1.5 h-5 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                    <h2 className="font-bold text-base text-slate-800">Competitive Exams</h2>
                  </div>
                  <button 
                    onClick={() => {
                      setActiveModal("exams");
                      setModalData({
                        name: "",
                        rank: "",
                        score: "",
                        year: ""
                      });
                      setEditIndex(-1);
                    }}
                    className="text-xs font-semibold text-primary hover:text-violet-800 flex items-center gap-1 bg-primary/5 hover:bg-primary/10 px-3 py-1.5 rounded-xl transition cursor-pointer border-0"
                  >
                    <Plus size={14} /> Add
                  </button>
                </div>
                <div className="space-y-3 max-h-64 overflow-y-auto py-1">
                  {exams.length === 0 ? (
                    <p className="text-slate-400 text-xs">No competitive exams added yet.</p>
                  ) : (
                    exams.map((exam, idx) => (
                      <div key={idx} className="flex justify-between items-center p-3 bg-slate-50/50 rounded-2xl border border-slate-100/50 group relative">
                        <div>
                          <h4 className="font-bold text-slate-800 text-xs">{exam.name}</h4>
                          <div className="flex gap-4 text-[10px] text-slate-405 mt-1 font-bold">
                            {exam.rank && <span>Rank: {exam.rank}</span>}
                            {exam.score && <span>Score: {exam.score}</span>}
                            {exam.year && <span>Year: {exam.year}</span>}
                          </div>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 flex gap-1 transition">
                          <button
                            onClick={() => {
                              setActiveModal("exams");
                              setModalData(exam);
                              setEditIndex(idx);
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-450 hover:text-primary bg-transparent border-0 cursor-pointer"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={() => {
                              const updated = [...exams];
                              updated.splice(idx, 1);
                              saveProfileUpdates({ competitiveExams: updated });
                            }}
                            className="p-1 hover:bg-slate-100 rounded text-slate-450 hover:text-red-650 bg-transparent border-0 cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      ) : (
        <div className="w-full mt-6 space-y-6">
          {/* Header */}
          <div className="mb-2">
            <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <span className="p-2 bg-purple-50 text-primary rounded-xl border border-purple-100/50">
                🏆
              </span>
              Activity Insights
            </h1>
            <p className="text-gray-500 text-sm">Real-time statistics of your learning progress, completed modules, and assessment results.</p>
          </div>

          {/* Metric Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {/* XP Earned */}
            <div className="brand-card p-5 flex items-center gap-4 bg-gradient-to-br from-purple-500/5 to-indigo-500/5 border border-purple-100/50 hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-primary flex items-center justify-center shrink-0 border border-purple-100">
                <span className="text-xl">✨</span>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">XP Earned</p>
                <span className="text-2xl font-bold text-gray-900">{reportData?.activity?.xpEarned || 0} pts</span>
              </div>
            </div>

            {/* Time Spent */}
            <div className="brand-card p-5 flex items-center gap-4 bg-gradient-to-br from-purple-500/5 to-indigo-500/5 border border-purple-100/50 hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-primary/5 text-primary flex items-center justify-center shrink-0 border border-primary/10">
                <span className="text-xl">⏱️</span>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Time Spent</p>
                <span className="text-2xl font-bold text-gray-900">{reportData?.activity?.timeSpent || 0} mins</span>
              </div>
            </div>

            {/* Courses Registered */}
            <div className="brand-card p-5 flex items-center gap-4 bg-gradient-to-br from-purple-500/5 to-indigo-500/5 border border-purple-100/50 hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                <span className="text-xl">📚</span>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Courses</p>
                <span className="text-2xl font-bold text-gray-900">{reportData?.enrollments?.length || 0} enrolled</span>
              </div>
            </div>

            {/* Certificates Earned */}
            <div className="brand-card p-5 flex items-center gap-4 bg-gradient-to-br from-purple-500/5 to-indigo-500/5 border border-purple-100/50 hover:shadow-lg transition-all duration-300">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                <span className="text-xl">🎓</span>
              </div>
              <div>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Certificates</p>
                <span className="text-2xl font-bold text-gray-900">{certificates?.length || 0} earned</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left side: Enrolled Courses & Progress */}
            <div className="lg:col-span-2 space-y-6">
              <div className="brand-card p-6 space-y-4">
                <div className="flex items-center border-b border-purple-100/50 pb-3 mb-4">
                  <div className="w-1.5 h-6 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                  <h3 className="font-bold text-gray-950 text-base flex items-center gap-2">
                    Course Progress Status
                  </h3>
                </div>

                {!reportData?.enrollments || reportData.enrollments.length === 0 ? (
                  <div className="text-center text-gray-400 py-8 text-sm italic">
                    No course enrollments found.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reportData.enrollments.map((course, i) => (
                      <div key={i} className="p-4 bg-gray-50/50 rounded-xl border border-gray-100 flex flex-col justify-between hover:border-purple-200 transition-all">
                        <div className="flex items-start justify-between gap-3">
                          <span className="font-bold text-sm text-gray-800 leading-tight">
                            {course.courseName}
                          </span>
                          <span className="text-[10px] font-bold text-primary bg-primary/5 px-2 py-0.5 rounded-full border border-primary/10 shrink-0">
                            {course.progressPercentage}% Complete
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mt-3">
                          <div
                            className="bg-gradient-to-r from-primary to-[var(--primary)] h-2 rounded-full transition-all duration-500"
                            style={{ width: `${course.progressPercentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Exam Outcomes */}
              <div className="brand-card p-6 space-y-4">
                <div className="flex items-center border-b border-purple-100/50 pb-3 mb-4">
                  <div className="w-1.5 h-6 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                  <h3 className="font-bold text-gray-950 text-base flex items-center gap-2">
                    Exam Performance
                  </h3>
                </div>

                {!reportData?.exams || reportData.exams.length === 0 ? (
                  <div className="text-center text-gray-400 py-8 text-sm italic">
                    No exam attempts found.
                  </div>
                ) : (
                  <div className="overflow-x-auto w-full">
                    <table className="brand-table">
                      <thead>
                        <tr className="brand-table-header">
                          <th className="px-4 py-3 text-left font-bold text-xs uppercase tracking-wider text-gray-400">Exam Title</th>
                          <th className="px-4 py-3 text-left font-bold text-xs uppercase tracking-wider text-gray-400">Type</th>
                          <th className="px-4 py-3 text-left font-bold text-xs uppercase tracking-wider text-gray-400">Score</th>
                          <th className="px-4 py-3 text-right font-bold text-xs uppercase tracking-wider text-gray-400">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.exams.map((exam, idx) => (
                          <tr key={idx} className="brand-table-row">
                            <td className="px-4 py-3 font-semibold text-gray-800 text-sm">{exam.examTitle}</td>
                            <td className="px-4 py-3 text-gray-500 text-xs">{exam.examType}</td>
                            <td className="px-4 py-3 font-bold text-gray-800 text-sm">
                              {exam.score !== null ? `${exam.score} pts` : "N/A"}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xxs font-bold border ${
                                exam.status?.toUpperCase() === "PASSED" || exam.status?.toUpperCase() === "COMPLETED"
                                  ? "bg-green-50 text-green-600 border-green-200"
                                  : "bg-red-50 text-red-600 border-red-200"
                              }`}>
                                {exam.status || "COMPLETED"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Right side: Activity Timeline */}
            <div className="space-y-6">
              <div className="brand-card p-6">
                <div className="flex items-center border-b border-purple-100/50 pb-3 mb-4">
                  <div className="w-1.5 h-6 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                  <h3 className="font-bold text-gray-950 text-base">
                    Activity Logs
                  </h3>
                </div>
                <div className="space-y-6 mt-4">
                  <div className="relative pl-6 border-l-2 border-primary/10">
                    <span className="absolute left-[-6px] top-1 bg-primary/90 w-2.5 h-2.5 rounded-full ring-4 ring-violet-100"></span>
                    <span className="text-xs text-gray-400 font-semibold block">Today</span>
                    <p className="text-sm font-semibold text-gray-800 mt-1">Profile View Opened</p>
                    <p className="text-xs text-gray-500 mt-0.5">Checked current profile completeness and dashboard metrics.</p>
                  </div>
                  {profileData?.resumeUrl && (
                    <div className="relative pl-6 border-l-2 border-primary/10">
                      <span className="absolute left-[-6px] top-1 bg-primary w-2.5 h-2.5 rounded-full ring-4 ring-purple-100"></span>
                      <span className="text-xs text-gray-400 font-semibold block">Active</span>
                      <p className="text-sm font-semibold text-gray-800 mt-1">Resume Attached</p>
                      <p className="text-xs text-gray-500 mt-0.5">Verified parsed resume details are added successfully.</p>
                    </div>
                  )}
                  <div className="relative pl-6">
                    <span className="absolute left-[-6px] top-1 bg-gray-400 w-2.5 h-2.5 rounded-full ring-4 ring-gray-100"></span>
                    <span className="text-xs text-gray-400 font-semibold block">Account Created</span>
                    <p className="text-sm font-semibold text-gray-800 mt-1">Student Account Active</p>
                    <p className="text-xs text-gray-500 mt-0.5">Completed enrollment on the LMS platform.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RENDER DYNAMIC DIALOG MODALS */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="brand-card shadow-xl p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto relative space-y-6">
            <button
              onClick={() => {
                setActiveModal(null);
                setModalData(null);
                setEditIndex(-1);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold"
            >
              ✕
            </button>

            <h3 className="font-bold text-xl text-gray-900 border-b pb-2">
              Edit {activeModal.toUpperCase()}
            </h3>

            {/* Basic Info Modal */}
            {activeModal === "basic" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                saveProfileUpdates(modalData);
              }} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">NAME</label>
                  <input
                    type="text"
                    required
                    value={modalData.name}
                    onChange={(e) => setModalData({ ...modalData, name: e.target.value })}
                    className="brand-input"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">COLLEGE NAME</label>
                  <input
                    type="text"
                    required
                    value={modalData.collegeName}
                    onChange={(e) => setModalData({ ...modalData, collegeName: e.target.value })}
                    className="brand-input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 block mb-1">GENDER</label>
                    <select
                      value={modalData.gender}
                      onChange={(e) => setModalData({ ...modalData, gender: e.target.value })}
                      className="brand-input"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 block mb-1">DATE OF BIRTH</label>
                    <input
                      type="text"
                      placeholder="e.g. 7th May 2005"
                      value={modalData.dateOfBirth}
                      onChange={(e) => setModalData({ ...modalData, dateOfBirth: e.target.value })}
                      className="brand-input"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">LOCATION (PREFERRED)</label>
                  <input
                    type="text"
                    value={modalData.preferredLocation || ""}
                    onChange={(e) => setModalData({ ...modalData, preferredLocation: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. Bangalore/Bengaluru"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">PROFILE PICTURE</label>
                  <div className="flex items-center gap-4">
                    {modalData.profilePictureUrl ? (
                      <img
                        src={modalData.profilePictureUrl}
                        alt="Preview"
                        className="w-16 h-16 rounded-full object-cover border-2 border-primary/20 shadow"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-violet-100 flex items-center justify-center border border-primary/20 text-violet-500 font-bold">
                        No Pic
                      </div>
                    )}
                    <label className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 bg-white transition text-xs text-gray-600 font-bold">
                      <Upload size={14} />
                      Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (file) {
                            const loadingToast = toast.loading("Uploading profile image...");
                            try {
                              const res = await uploadFile(file);
                              setModalData({ ...modalData, profilePictureUrl: res.data.url });
                              toast.update(loadingToast, {
                                render: "Profile image uploaded!",
                                type: "success",
                                isLoading: false,
                                autoClose: 2000
                              });
                            } catch (err) {
                              toast.update(loadingToast, {
                                render: "Failed to upload image.",
                                type: "error",
                                isLoading: false,
                                autoClose: 2000
                              });
                            }
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <button type="submit" className="w-full bg-primary/90 hover:bg-violet-700 text-white font-semibold rounded-xl py-3 shadow transition">
                  Save Changes
                </button>
              </form>
            )}

            {/* Career Preferences Modal */}
            {activeModal === "preference" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                saveProfileUpdates(modalData);
              }} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">PREFERRED JOB TYPE</label>
                  <input
                    type="text"
                    required
                    value={modalData.preferredJobType}
                    onChange={(e) => setModalData({ ...modalData, preferredJobType: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. Jobs, Internships"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">PREFERRED LOCATION</label>
                  <input
                    type="text"
                    required
                    value={modalData.preferredLocation}
                    onChange={(e) => setModalData({ ...modalData, preferredLocation: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. Bangalore/Bengaluru"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">AVAILABILITY TO WORK</label>
                  <input
                    type="text"
                    required
                    value={modalData.availabilityToWork}
                    onChange={(e) => setModalData({ ...modalData, availabilityToWork: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. More than 3 Months"
                  />
                </div>
                <button type="submit" className="w-full bg-primary/90 hover:bg-violet-700 text-white font-semibold rounded-xl py-3 shadow transition">
                  Save Changes
                </button>
              </form>
            )}

            {/* Education Modal */}
            {activeModal === "education" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const updatedList = [...educations];
                if (editIndex >= 0) {
                  updatedList[editIndex] = modalData;
                } else {
                  updatedList.push(modalData);
                }
                saveProfileUpdates({ educationHistory: updatedList });
              }} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">DEGREE / COURSE</label>
                  <input
                    type="text"
                    required
                    value={modalData.degree}
                    onChange={(e) => setModalData({ ...modalData, degree: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. B.Tech / B.E."
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">INSTITUTION / SCHOOL</label>
                  <input
                    type="text"
                    required
                    value={modalData.institution}
                    onChange={(e) => setModalData({ ...modalData, institution: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. Sri Krishna Institute of Technology, Bangalore"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2">
                    <label className="text-xs font-bold text-gray-500 block mb-1">TIMELINE</label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        required
                        value={modalData.startDate}
                        onChange={(e) => setModalData({ ...modalData, startDate: e.target.value })}
                        className="brand-input"
                        placeholder="Start (e.g. 2022)"
                      />
                      <span>—</span>
                      <input
                        type="text"
                        required
                        value={modalData.endDate}
                        onChange={(e) => setModalData({ ...modalData, endDate: e.target.value })}
                        className="brand-input"
                        placeholder="End (e.g. 2026)"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 block mb-1">GPA / SCORE</label>
                    <input
                      type="text"
                      value={modalData.gpa}
                      onChange={(e) => setModalData({ ...modalData, gpa: e.target.value })}
                      className="brand-input"
                      placeholder="e.g. 8.9 CGPA"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">EXTRA DETAILS (Optional)</label>
                  <textarea
                    value={modalData.details}
                    onChange={(e) => setModalData({ ...modalData, details: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. Graduated with honors, distinction"
                    rows={3}
                  />
                </div>
                <button type="submit" className="w-full bg-primary/90 hover:bg-violet-700 text-white font-semibold rounded-xl py-3 shadow transition">
                  {editIndex >= 0 ? "Save Changes" : "Add Education"}
                </button>
              </form>
            )}

            {/* Skills Modal */}
            {activeModal === "skills" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const cleanSkillsList = modalData
                  .split(",")
                  .map(s => s.trim())
                  .filter(s => s.length > 0);
                saveProfileUpdates({ skills: cleanSkillsList });
              }} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">SKILLS (comma separated)</label>
                  <textarea
                    required
                    value={modalData}
                    onChange={(e) => setModalData(e.target.value)}
                    className="brand-input"
                    placeholder="Java, React, Python, Machine Learning"
                    rows={4}
                  />
                </div>
                <button type="submit" className="w-full bg-primary/90 hover:bg-violet-700 text-white font-semibold rounded-xl py-3 shadow transition">
                  Save Skills
                </button>
              </form>
            )}

            {/* Languages Modal */}
            {activeModal === "languages" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const updatedList = [...languages];
                if (editIndex >= 0) {
                  updatedList[editIndex] = modalData;
                } else {
                  updatedList.push(modalData);
                }
                saveProfileUpdates({ languages: updatedList });
              }} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">LANGUAGE</label>
                  <input
                    type="text"
                    required
                    value={modalData.name}
                    onChange={(e) => setModalData({ ...modalData, name: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. English, Hindi, Spanish"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">PROFICIENCY</label>
                  <select
                    value={modalData.proficiency}
                    onChange={(e) => setModalData({ ...modalData, proficiency: e.target.value })}
                    className="brand-input"
                  >
                    <option value="Can speak, read and write">Can speak, read and write</option>
                    <option value="Can read and write only">Can read and write only</option>
                    <option value="Conversational / Speaking only">Conversational / Speaking only</option>
                    <option value="Fluent / Native speaker">Fluent / Native speaker</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-primary/90 hover:bg-violet-700 text-white font-semibold rounded-xl py-3 shadow transition">
                  {editIndex >= 0 ? "Save Changes" : "Add Language"}
                </button>
              </form>
            )}

            {/* Internship Modal */}
            {activeModal === "internship" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const updatedList = [...internships];
                if (editIndex >= 0) {
                  updatedList[editIndex] = modalData;
                } else {
                  updatedList.push(modalData);
                }
                saveProfileUpdates({ internships: updatedList });
              }} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">ROLE / TITLE</label>
                  <input
                    type="text"
                    required
                    value={modalData.role}
                    onChange={(e) => setModalData({ ...modalData, role: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. Frontend Developer Intern"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">COMPANY</label>
                  <input
                    type="text"
                    required
                    value={modalData.company}
                    onChange={(e) => setModalData({ ...modalData, company: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. skyllx Technologies"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">TIMELINE</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      required
                      value={modalData.startDate}
                      onChange={(e) => setModalData({ ...modalData, startDate: e.target.value })}
                      className="brand-input"
                      placeholder="Start (e.g. Jan'26)"
                    />
                    <span>—</span>
                    <input
                      type="text"
                      required
                      value={modalData.endDate}
                      onChange={(e) => setModalData({ ...modalData, endDate: e.target.value })}
                      className="brand-input"
                      placeholder="End (e.g. May'26)"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">DESCRIPTION</label>
                  <textarea
                    value={modalData.description}
                    onChange={(e) => setModalData({ ...modalData, description: e.target.value })}
                    className="brand-input"
                    placeholder="Describe your role, stack, achievements..."
                    rows={4}
                  />
                </div>
                <button type="submit" className="w-full bg-primary/90 hover:bg-violet-700 text-white font-semibold rounded-xl py-3 shadow transition">
                  {editIndex >= 0 ? "Save Changes" : "Add Internship"}
                </button>
              </form>
            )}

            {/* Projects Modal */}
            {activeModal === "projects" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const updatedList = [...projects];
                if (editIndex >= 0) {
                  updatedList[editIndex] = modalData;
                } else {
                  updatedList.push(modalData);
                }
                saveProfileUpdates({ projects: updatedList });
              }} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">PROJECT TITLE</label>
                  <input
                    type="text"
                    required
                    value={modalData.title}
                    onChange={(e) => setModalData({ ...modalData, title: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. Learning Management System"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">TECH STACK</label>
                  <input
                    type="text"
                    value={modalData.techStack}
                    onChange={(e) => setModalData({ ...modalData, techStack: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. React, Spring Boot, MySQL"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">PROJECT LINK (Optional)</label>
                  <input
                    type="url"
                    value={modalData.link}
                    onChange={(e) => setModalData({ ...modalData, link: e.target.value })}
                    className="brand-input"
                    placeholder="https://github.com/my-project"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">DESCRIPTION</label>
                  <textarea
                    value={modalData.description}
                    onChange={(e) => setModalData({ ...modalData, description: e.target.value })}
                    className="brand-input"
                    placeholder="Describe what you built and how..."
                    rows={4}
                  />
                </div>
                <button type="submit" className="w-full bg-primary/90 hover:bg-violet-700 text-white font-semibold rounded-xl py-3 shadow transition">
                  {editIndex >= 0 ? "Save Changes" : "Add Project"}
                </button>
              </form>
            )}

            {/* Profile Summary Modal */}
            {activeModal === "summary" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                saveProfileUpdates({ bio: modalData });
              }} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">BIO / SUMMARY</label>
                  <textarea
                    required
                    value={modalData}
                    onChange={(e) => setModalData(e.target.value)}
                    className="brand-input"
                    placeholder="Add a brief summary about your career profile..."
                    rows={6}
                  />
                </div>
                <button type="submit" className="w-full bg-primary/90 hover:bg-violet-700 text-white font-semibold rounded-xl py-3 shadow transition">
                  Save Bio
                </button>
              </form>
            )}

            {/* Accomplishments / Certifications Modal */}
            {activeModal === "accomplishment" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const updatedList = [...certifications];
                if (editIndex >= 0) {
                  updatedList[editIndex] = modalData;
                } else {
                  updatedList.push(modalData);
                }
                saveProfileUpdates({ certifications: updatedList });
              }} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">CERTIFICATE NAME</label>
                  <input
                    type="text"
                    required
                    value={modalData.name}
                    onChange={(e) => setModalData({ ...modalData, name: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. AWS Certified Developer Associate"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">ISSUER</label>
                  <input
                    type="text"
                    required
                    value={modalData.issuer}
                    onChange={(e) => setModalData({ ...modalData, issuer: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. Amazon Web Services"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">DATE / YEAR</label>
                  <input
                    type="text"
                    value={modalData.date}
                    onChange={(e) => setModalData({ ...modalData, date: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. 2026"
                  />
                </div>
                <button type="submit" className="w-full bg-primary/90 hover:bg-violet-700 text-white font-semibold rounded-xl py-3 shadow transition">
                  {editIndex >= 0 ? "Save Changes" : "Add Certification"}
                </button>
              </form>
            )}

            {/* Competitive Exams Modal */}
            {activeModal === "exams" && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const updatedList = [...exams];
                if (editIndex >= 0) {
                  updatedList[editIndex] = modalData;
                } else {
                  updatedList.push(modalData);
                }
                saveProfileUpdates({ competitiveExams: updatedList });
              }} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">EXAM NAME</label>
                  <input
                    type="text"
                    required
                    value={modalData.name}
                    onChange={(e) => setModalData({ ...modalData, name: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. GATE Computer Science"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-gray-500 block mb-1">RANK (Optional)</label>
                    <input
                      type="text"
                      value={modalData.rank}
                      onChange={(e) => setModalData({ ...modalData, rank: e.target.value })}
                      className="brand-input"
                      placeholder="e.g. AIR 452"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gray-500 block mb-1">SCORE (Optional)</label>
                    <input
                      type="text"
                      value={modalData.score}
                      onChange={(e) => setModalData({ ...modalData, score: e.target.value })}
                      className="brand-input"
                      placeholder="e.g. 98.7 percentile"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 block mb-1">YEAR</label>
                  <input
                    type="text"
                    required
                    value={modalData.year}
                    onChange={(e) => setModalData({ ...modalData, year: e.target.value })}
                    className="brand-input"
                    placeholder="e.g. 2026"
                  />
                </div>
                <button type="submit" className="w-full bg-primary/90 hover:bg-violet-700 text-white font-semibold rounded-xl py-3 shadow transition">
                  {editIndex >= 0 ? "Save Changes" : "Add Exam"}
                </button>
              </form>
            )}

          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default ProfilePage;

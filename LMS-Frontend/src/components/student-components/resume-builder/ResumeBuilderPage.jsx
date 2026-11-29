import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../../context/AuthContext";
import { toast } from "react-toastify";
// import html2pdf from "html2pdf.js"; // removed static import
import {
  createResume,
  updateResume,
  getResumesByUser,
  downloadResumePdf,
  checkResumeScore,
  deleteResume,
  getUserProfile,
} from "../../../services/ResumeService";
import { v4 as uuidv4 } from "uuid";
import TemplateSidebar from "./TemplateSidebar";
import ResumeToolbar from "./ResumeToolbar";
import TemplateGallery from "./TemplateGallery";
import ResumeEditor from "./ResumeEditor";
import ResumePreview, { TEMPLATE_MAP } from "./ResumePreview";
import ResumeScoreModal from "./ResumeScoreModal";
import {
  Plus,
  FileText,
  Trash2,
  Loader2,
  Clock,
  Palette,
  X,
} from "lucide-react";
import PageHeader from "../../common-components/PageHeader";

// Default empty resume data
const EMPTY_RESUME = {
  personalDetails: {},
  workExperience: [],
  education: [],
  projects: [],
  skills: [],
  certifications: [],
  languages: [],
  custom: {
    sectionTitle: "Custom Section",
    items: [],
  },
};

// Accent colors for customization
const ACCENT_COLORS = [
  "#9D5CFF", "#6366F1", "#1A56DB", "#0EA5E9",
  "#10B981", "#F59E0B", "#EF4444", "#EC4899",
  "#1F2937", "#6B7280",
];

const FONT_OPTIONS = [
  { label: "Sans-serif (Default)", value: "sans-serif" },
  { label: "Serif", value: "serif" },
  { label: "Mono", value: "monospace" },
  { label: "Inter", value: "'Inter', sans-serif" },
  { label: "League Spartan", value: "'League Spartan', sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Times New Roman", value: "'Times New Roman', serif" },
  { label: "Arial", value: "Arial, Helvetica, sans-serif" },
  { label: "Verdana", value: "Verdana, sans-serif" },
  { label: "Courier New", value: "'Courier New', monospace" },
  { label: "Tahoma", value: "Tahoma, sans-serif" },
  { label: "Trebuchet MS", value: "'Trebuchet MS', sans-serif" },
];

export default function ResumeBuilderPage() {
  const { studentAuth } = useAuth();
  const userId = studentAuth?.userId;

  // --- State ---
  const [view, setView] = useState("templates"); // 'templates' | 'editor' | 'customize'
  const [activeSection, setActiveSection] = useState("personalDetails");
  const [selectedTemplate, setSelectedTemplate] = useState("classic");
  const [zoom, setZoom] = useState(60);

  const [resumeData, setResumeData] = useState(EMPTY_RESUME);
  const [resumeId, setResumeId] = useState(null);
  const [resumeTitle, setResumeTitle] = useState("Untitled Resume");
  const [accentColor, setAccentColor] = useState("#9D5CFF");
  const [fontFamily, setFontFamily] = useState("sans-serif");

  const [savedResumes, setSavedResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const [scoreModalOpen, setScoreModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  const [showSavedList, setShowSavedList] = useState(true);

  // --- Load saved resumes ---
  const fetchSavedResumes = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await getResumesByUser(userId);
      setSavedResumes(res?.data || []);
    } catch (err) {
      console.error("Failed to load resumes:", err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchSavedResumes();
  }, [fetchSavedResumes]);

  // --- Load a saved resume ---
  const loadResume = (resume) => {
    setResumeId(resume.id);
    setResumeTitle(resume.title || "Untitled Resume");
    setSelectedTemplate(resume.templateId || "classic");
    setAccentColor(resume.accentColor || "#9D5CFF");
    setFontFamily(resume.fontFamily || "sans-serif");
    setResumeData({
      personalDetails: safeJsonParse(resume.personalDetails, {}),
      workExperience: safeJsonParse(resume.workExperience, []),
      education: safeJsonParse(resume.education, []),
      projects: safeJsonParse(resume.projects, []),
      skills: safeJsonParse(resume.skills, []),
      certifications: safeJsonParse(resume.certifications, []),
      languages: safeJsonParse(resume.languages, []),
      custom: safeJsonParse(resume.customSections, { sectionTitle: "Custom Section", items: [] }),
    });
    setView("editor");
    setActiveSection("personalDetails");
    setShowSavedList(false);
  };

  // --- Create new resume ---
  const createNew = async () => {
    setResumeId(null);
    setResumeTitle("Untitled Resume");
    setSelectedTemplate("classic");
    setView("templates");
    setShowSavedList(false);

    if (userId) {
      try {
        const res = await getUserProfile(userId);
        const profile = res?.data;
        if (profile) {
          const parsedData = mapProfileToResume(profile);
          setResumeData(parsedData);
          return;
        }
      } catch (err) {
        console.error("Failed to load user profile for prefill:", err);
      }
    }
    setResumeData(EMPTY_RESUME);
  };

  // --- Save ---
  const handleSave = async () => {
    if (!userId) {
      toast.error("Please log in to save your resume.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        userId,
        title: resumeTitle,
        templateId: selectedTemplate,
        personalDetails: JSON.stringify(resumeData.personalDetails),
        workExperience: JSON.stringify(resumeData.workExperience),
        education: JSON.stringify(resumeData.education),
        projects: JSON.stringify(resumeData.projects),
        skills: JSON.stringify(resumeData.skills),
        certifications: JSON.stringify(resumeData.certifications),
        languages: JSON.stringify(resumeData.languages),
        customSections: JSON.stringify(resumeData.custom),
        accentColor,
        fontFamily,
      };

      let res;
      if (resumeId) {
        res = await updateResume(resumeId, payload);
      } else {
        res = await createResume(payload);
        setResumeId(res.data.id);
      }
      toast.success("Resume saved!");
      fetchSavedResumes();
    } catch (err) {
      console.error("Save error:", err);
      toast.error("Failed to save resume.");
    } finally {
      setSaving(false);
    }
  };

  // --- Download PDF (Client-side) ---
  const handleDownload = async () => {
    // Save first if not yet saved (optional but good practice)
    if (!resumeId && !saving) {
      await handleSave();
    }

    setDownloading(true);
    try {
      const element = document.getElementById("resume-pdf-content");
      if (!element) {
        toast.error("Could not find resume content to download.");
        return;
      }

      // Use html-to-image and jspdf instead of html2canvas/html2pdf
      // because html2canvas crashes on Tailwind v4's modern 'oklch' and 'oklab' color spaces.
      const htmlToImage = await import("html-to-image");
      const { jsPDF } = await import("jspdf");

      // Temporarily remove the scaling so html-to-image captures it at full 1:1 A4 resolution
      const originalTransform = element.style.transform;
      element.style.transform = "scale(1)";

      // Wait a tiny bit for the browser to apply the transform reset before capturing
      await new Promise(r => setTimeout(r, 150));

      // Capture high-res image of the resume element
      const dataUrl = await htmlToImage.toJpeg(element, { quality: 1, pixelRatio: 2 });

      // A4 dimensions at 96 DPI: 794 x 1123 (matching our CSS)
      const pdf = new jsPDF({
        unit: 'px',
        format: [794, 1123],
        orientation: 'portrait'
      });

      pdf.addImage(dataUrl, 'JPEG', 0, 0, 794, 1123);
      pdf.save(`${resumeTitle || "resume"}.pdf`);

      // Restore the scale
      element.style.transform = originalTransform;

      toast.success("Resume downloaded successfully!");
    } catch (err) {
      console.error("Download error:", err);
      toast.error(`PDF Error: ${err.message || 'Unknown error'}`);
    } finally {
      setDownloading(false);
    }
  };

  const getLatestResumeId = async () => {
    if (!userId) return null;
    const res = await getResumesByUser(userId);
    const list = res?.data || [];
    return list.length > 0 ? list[0].id : null;
  };

  // --- Check Score ---
  const handleCheckScore = async () => {
    if (!resumeId) {
      toast.info("Save your resume first to check the score.");
      await handleSave();
      if (!resumeId) return;
    }
    setScoreModalOpen(true);
  };

  // Called by the modal when user submits the form
  const handleScoreAnalyze = async (jobRole, jobDescription) => {
    const res = await checkResumeScore(resumeId, jobRole, jobDescription);
    return res.data;
  };

  // --- Delete ---
  const handleDelete = async (id) => {
    try {
      await deleteResume(id);
      toast.success("Resume deleted.");
      if (resumeId === id) {
        createNew();
        setShowSavedList(true);
      }
      fetchSavedResumes();
    } catch (err) {
      toast.error("Failed to delete.");
    }
  };

  const fileInputRef = React.useRef(null);

  // --- Click handler for hidden file input ---
  const handleAutofillClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // --- Handle uploaded file ---
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const toastId = toast.loading(`Uploading and parsing resume: "${file.name}"...`);

    try {
      let extractedText = "";

      if (file.name.endsWith(".json")) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const parsed = JSON.parse(event.target.result);
            if (parsed.personalDetails) {
              setResumeData({
                personalDetails: parsed.personalDetails || {},
                workExperience: parsed.workExperience || [],
                education: parsed.education || [],
                projects: parsed.projects || [],
                skills: parsed.skills || [],
                certifications: parsed.certifications || [],
                languages: parsed.languages || [],
                custom: parsed.custom || { sectionTitle: "Custom Section", items: [] },
              });
              if (parsed.title) setResumeTitle(parsed.title);
              if (parsed.templateId) setSelectedTemplate(parsed.templateId);
              if (parsed.accentColor) setAccentColor(parsed.accentColor);
              if (parsed.fontFamily) setFontFamily(parsed.fontFamily);

              setView("editor");
              setActiveSection("personalDetails");
              toast.update(toastId, {
                render: "Resume data loaded successfully from JSON!",
                type: "success",
                isLoading: false,
                autoClose: 3000,
              });
            } else {
              toast.update(toastId, {
                render: "Invalid resume JSON structure.",
                type: "error",
                isLoading: false,
                autoClose: 3000,
              });
            }
          } catch (err) {
            console.error("JSON parse error:", err);
            toast.update(toastId, {
              render: "Failed to parse JSON file.",
              type: "error",
              isLoading: false,
              autoClose: 3000,
            });
          }
        };
        reader.readAsText(file);
        e.target.value = null;
        return;
      }

      // If PDF, extract text
      if (file.name.toLowerCase().endsWith(".pdf")) {
        extractedText = await extractTextFromPdf(file);
      } else if (file.name.toLowerCase().endsWith(".txt")) {
        extractedText = await file.text();
      } else {
        extractedText = await file.text().catch(() => "");
      }

      // Retrieve user profile fallback
      let profileFallback = {};
      if (userId) {
        try {
          const res = await getUserProfile(userId);
          profileFallback = res?.data || {};
        } catch (profileErr) {
          console.warn("Failed to fetch profile fallback details", profileErr);
        }
      }

      // Parse the extracted text
      const parsedData = parseResumeText(extractedText, profileFallback, uuidv4);

      // Populate state
      setResumeData(parsedData);
      setView("editor");
      setActiveSection("personalDetails");

      toast.update(toastId, {
        render: `Successfully extracted data from "${file.name}"!`,
        type: "success",
        isLoading: false,
        autoClose: 3000,
      });

    } catch (err) {
      console.error("File parsing error:", err);
      toast.update(toastId, {
        render: `Error parsing "${file.name}". Please ensure it is a valid document.`,
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }

    e.target.value = null;
  };

  // --- Autofill from Profile details (with loading simulation for parsing) ---
  const autofillFromProfile = async (fileName) => {
    if (!userId) {
      toast.error("Please log in to autofill details.");
      return;
    }

    const toastId = toast.loading(`Parsing resume: "${fileName}"...`);

    try {
      // Simulate resume parsing delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const res = await getUserProfile(userId);
      const profile = res?.data;

      if (!profile) {
        toast.update(toastId, {
          render: "No profile data found to autofill.",
          type: "warning",
          isLoading: false,
          autoClose: 3000,
        });
        return;
      }

      const parsedData = mapProfileToResume(profile);
      setResumeData(parsedData);

      // Switch to editor view & personalDetails section
      setView("editor");
      setActiveSection("personalDetails");

      toast.update(toastId, {
        render: `Successfully parsed "${fileName}" and autofilled resume!`,
        type: "success",
        isLoading: false,
        autoClose: 3000,
      });
    } catch (err) {
      console.error("Autofill error:", err);
      toast.update(toastId, {
        render: "Failed to parse file. Please fill in details manually.",
        type: "error",
        isLoading: false,
        autoClose: 3000,
      });
    }
  };

  // --- Data update handler ---
  const handleDataChange = (section, value) => {
    setResumeData((prev) => ({ ...prev, [section]: value }));
  };

  // --- Template selection from gallery ---
  const handleSelectTemplate = (templateId) => {
    setSelectedTemplate(templateId);
    setView("editor");
    setActiveSection("personalDetails");
  };

  if (showSavedList) {
    return (
      <div className="min-h-screen w-full py-5 px-4 md:px-8 lg:px-10 font-inter bg-slate-50/50">
        {/* Page Header */}
        <PageHeader
          title="Resume Builder"
          subtitle="Create professional resumes in minutes with beautiful templates."
          icon={FileText}
          extra={
            <button
              onClick={createNew}
              className="flex items-center gap-2 bg-primary hover:bg-[#8349E0] text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all duration-300 shadow-sm whitespace-nowrap active:scale-[0.98] cursor-pointer"
            >
              <Plus size={16} /> New Resume
            </button>
          }
        />

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-24">
            <Loader2 size={36} className="animate-spin text-primary" />
          </div>
        )}

        {/* Empty state */}
        {!loading && savedResumes.length === 0 && (
          <div className="rounded-[32px] border border-slate-200 bg-white p-12 text-center shadow-sm max-w-xl mx-auto mt-12">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-5 mx-auto animate-pulse">
              <FileText size={32} className="text-primary" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1">No Resumes Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed mb-6">
              Create your first professional resume using our guided builder with beautiful templates.
            </p>
            <button
              onClick={createNew}
              className="flex items-center gap-1.5 bg-primary hover:bg-[#8349E0] text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer"
            >
              <Plus size={16} /> Create Resume
            </button>
          </div>
        )}

        {/* Saved resumes grid */}
        {!loading && savedResumes.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {/* New resume card */}
            <div
              onClick={createNew}
              className="rounded-[24px] border-2 border-dashed border-primary/20 hover:border-primary/50 hover:bg-primary/5 hover:-translate-y-1 transition-all duration-300 min-h-[340px] flex flex-col items-center justify-center cursor-pointer shadow-sm group p-6"
            >
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <Plus size={24} className="text-primary" />
              </div>
              <p className="text-sm font-bold text-primary">New Resume</p>
              <p className="text-xxs text-slate-400 text-center mt-1 leading-relaxed">
                Choose template & populate details
              </p>
            </div>

            {/* Saved resume cards */}
            {savedResumes.map((resume) => (
              <div
                key={resume.id}
                className="rounded-[24px] border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 overflow-hidden bg-white flex flex-col group relative"
              >
                {/* Template preview thumbnail */}
                <div
                  onClick={() => loadResume(resume)}
                  className="aspect-[794/1123] w-full bg-slate-50 border-b border-slate-100 flex items-start justify-center cursor-pointer relative overflow-hidden group-hover:opacity-95 transition-opacity"
                >
                  <ResumeCardPreview resume={resume} />
                  
                  {/* Glassmorphic template badge */}
                  <span className="absolute top-3 right-3 bg-white/70 backdrop-blur-md text-primary text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full border border-white/40 shadow-sm capitalize z-10">
                    {resume.templateId || "classic"}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3
                      onClick={() => loadResume(resume)}
                      className="font-bold text-sm text-slate-800 truncate cursor-pointer hover:text-primary transition-colors"
                    >
                      {resume.title || "Untitled Resume"}
                    </h3>
                    <p className="text-[10px] font-semibold text-slate-400 flex items-center gap-1 mt-1">
                      <Clock size={11} />
                      Last updated: {resume.updatedAt
                        ? new Date(resume.updatedAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </p>
                  </div>

                  <div className="flex gap-2.5 mt-1 border-t border-slate-100 pt-3">
                    <button
                      onClick={() => loadResume(resume)}
                      className="flex-1 text-xs font-bold text-primary bg-primary/5 hover:bg-primary hover:text-white border border-primary/10 py-2 rounded-xl transition-all cursor-pointer shadow-sm active:scale-95"
                    >
                      Edit Resume
                    </button>
                    <button
                      onClick={() => handleDelete(resume.id)}
                      className="text-slate-400 hover:text-rose-600 p-2 rounded-xl hover:bg-rose-50 border border-slate-100 hover:border-rose-100 transition-all cursor-pointer"
                      title="Delete Resume"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
  // --- Editor view ---
  return (
    <div className="flex flex-col h-[calc(100vh-80px)] sm:h-[calc(100vh-96px)] font-inter overflow-hidden">
      {/* Toolbar */}
      <ResumeToolbar
        zoom={zoom}
        onZoomChange={setZoom}
        onSave={handleSave}
        onDownload={handleDownload}
        onCheckScore={handleCheckScore}
        onAutofill={handleAutofillClick}
        onPreview={() => setIsPreviewModalOpen(true)}
        saving={saving}
        downloading={downloading}
      />

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".pdf,.txt,.docx,.json"
        className="hidden"
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar */}
        <div className="w-48 lg:w-56 shrink-0 overflow-y-auto">
          <TemplateSidebar
            activeSection={activeSection}
            onSectionClick={(s) => {
              setActiveSection(s);
              setView("editor");
            }}
            view={view}
            onViewChange={setView}
          />
        </div>

        {/* Main content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left panel — editor or templates or customize */}
          <div className="w-1/2 lg:w-[45%] overflow-y-auto border-r border-gray-200 bg-white">
            {/* Resume title */}
            <div className="px-4 pt-3 pb-2 border-b border-gray-100 flex items-center gap-2">
              <input
                className="text-sm font-semibold text-gray-800 bg-transparent border-none outline-none w-full placeholder:text-gray-300"
                value={resumeTitle}
                onChange={(e) => setResumeTitle(e.target.value)}
                placeholder="Resume title..."
              />
              <button
                onClick={() => { setShowSavedList(true); setView("templates"); }}
                className="text-[10px] text-gray-400 hover:text-primary font-medium whitespace-nowrap"
              >
                ← My Resumes
              </button>
            </div>

            {view === "templates" && (
              <div className="p-4">
                <h3 className="font-semibold text-sm text-gray-700 mb-3">Choose a Template</h3>
                <TemplateGallery
                  selectedTemplate={selectedTemplate}
                  onSelectTemplate={handleSelectTemplate}
                />
              </div>
            )}

            {view === "editor" && (
              <ResumeEditor
                section={activeSection}
                data={resumeData}
                onChange={handleDataChange}
              />
            )}

            {view === "customize" && (
              <div className="p-4 space-y-6">
                <h3 className="font-semibold text-base text-gray-800 flex items-center gap-2">
                  <Palette size={18} className="text-primary" /> Customize
                </h3>

                {/* Template selection */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">Template</label>
                  <select
                    value={selectedTemplate}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {["classic", "modern", "professional", "creative", "minimal", "executive"].map(t => (
                      <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                    ))}
                  </select>
                </div>

                {/* Accent color */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">Accent Color</label>
                  <div className="flex flex-wrap gap-2">
                    {ACCENT_COLORS.map((color) => (
                      <button
                        key={color}
                        onClick={() => setAccentColor(color)}
                        className={`w-8 h-8 rounded-full border-2 transition-all ${accentColor === color
                          ? "border-gray-800 scale-110 shadow-md"
                          : "border-transparent hover:scale-105"
                          }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                {/* Font family */}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-2">Font</label>
                  <select
                    value={fontFamily}
                    onChange={(e) => setFontFamily(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {FONT_OPTIONS.map(f => (
                      <option key={f.value} value={f.value}>{f.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Right panel — Live Preview */}
          <div className="flex-1 overflow-hidden bg-gray-100">
            <ResumePreview
              data={resumeData}
              templateId={selectedTemplate}
              zoom={zoom}
              fontFamily={fontFamily}
              accentColor={accentColor}
            />
          </div>
        </div>
      </div>

      {/* Fullscreen Preview Modal */}
      {isPreviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex flex-col backdrop-blur-sm">
          <div className="flex justify-end p-4">
            <button
              onClick={() => setIsPreviewModalOpen(false)}
              className="bg-gray-800/50 hover:bg-gray-800 text-white rounded-full p-2 transition-colors shadow-lg"
            >
              <X size={24} />
            </button>
          </div>
          <div className="flex-1 overflow-auto flex items-start justify-center pb-8">
            <ResumePreview
              data={resumeData}
              templateId={selectedTemplate}
              zoom={100}
              fontFamily={fontFamily}
              accentColor={accentColor}
            />
          </div>
        </div>
      )}

      {/* Score Modal */}
      <ResumeScoreModal
        isOpen={scoreModalOpen}
        onClose={() => setScoreModalOpen(false)}
        resumeId={resumeId}
        onAnalyze={handleScoreAnalyze}
      />
    </div>
  );
}

// --- Helpers ---
function safeJsonParse(str, fallback) {
  if (!str || typeof str !== "string") return fallback;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

// A4 dimensions at 96 DPI: 794px × 1123px
const A4_WIDTH = 794;

const mapProfileToResume = (profile) => {
  if (!profile) return EMPTY_RESUME;

  // Map personal details
  const personalDetails = {
    fullName: profile.name || "",
    email: profile.email || "",
    phone: profile.mobile || "",
    location: profile.preferredLocation || profile.collegeName || "",
    linkedin: profile.linkedinUrl || "",
    portfolio: profile.githubUrl || "",
    summary: profile.bio || "",
  };

  // Map skills
  const skills = profile.skills
    ? profile.skills.map((skill) => ({ name: skill, _id: uuidv4() }))
    : [];

  // Map education
  let education = [];
  if (profile.educationHistory) {
    const parsedEdu = safeJsonParse(profile.educationHistory, []);
    education = parsedEdu.map((edu) => ({
      _id: uuidv4(),
      degree: edu.degree || "",
      institution: edu.institution || "",
      startDate: edu.startDate || "",
      endDate: edu.endDate || "",
      gpa: edu.gpa || "",
    }));
  } else if (profile.collegeName) {
    education.push({
      _id: uuidv4(),
      institution: profile.collegeName,
      degree: profile.profileType === "FRESHER" ? "Bachelor's Student" : "Degree",
      startDate: profile.yearOfStudy ? `Year ${profile.yearOfStudy}` : "",
      endDate: profile.yearOfPassing ? `${profile.yearOfPassing}` : "",
      gpa: "",
    });
  }

  // Map internships -> workExperience
  let workExperience = [];
  if (profile.internships) {
    const parsedInternships = safeJsonParse(profile.internships, []);
    workExperience = parsedInternships.map((intern) => ({
      _id: uuidv4(),
      role: intern.role || "",
      company: intern.company || "",
      startDate: intern.startDate || "",
      endDate: intern.endDate || "",
      description: intern.description || "",
    }));
  } else {
    if (profile.currentJobTitle || profile.currentCompany) {
      workExperience.push({
        _id: uuidv4(),
        role: profile.currentJobTitle || "",
        company: profile.currentCompany || "",
        startDate: "",
        endDate: "Present",
        description: "",
      });
    }
    if (profile.previousJobTitle || profile.previousCompany) {
      workExperience.push({
        _id: uuidv4(),
        role: profile.previousJobTitle || "",
        company: profile.previousCompany || "",
        startDate: "",
        endDate: "",
        description: "",
      });
    }
  }

  // Map projects
  let projects = [];
  if (profile.projects) {
    const parsedProjects = safeJsonParse(profile.projects, []);
    projects = parsedProjects.map((p) => ({
      _id: uuidv4(),
      title: p.title || "",
      techStack: p.techStack || "",
      description: p.description || "",
      link: p.link || "",
    }));
  }

  // Map certifications
  let certifications = [];
  if (profile.certifications) {
    const parsedCerts = safeJsonParse(profile.certifications, []);
    certifications = parsedCerts.map((c) => ({
      _id: uuidv4(),
      name: c.name || "",
      issuer: c.issuer || "",
      date: c.date || "",
    }));
  }

  // Map languages
  let languages = [];
  if (profile.languages) {
    const parsedLangs = safeJsonParse(profile.languages, []);
    languages = parsedLangs.map((l) => ({
      _id: uuidv4(),
      name: l.name || "",
      proficiency: l.proficiency || "",
    }));
  }

  return {
    personalDetails,
    workExperience,
    education,
    projects,
    skills,
    certifications,
    languages,
    custom: {
      sectionTitle: "Custom Section",
      items: [],
    },
  };
};
const A4_HEIGHT = 1123;

function ResumeCardPreview({ resume }) {
  const containerRef = React.useRef(null);
  const [scale, setScale] = useState(0.2);

  useEffect(() => {
    if (!containerRef.current) return;

    const updateScale = () => {
      if (containerRef.current) {
        const width = containerRef.current.getBoundingClientRect().width;
        setScale(width / A4_WIDTH);
      }
    };

    updateScale();

    // Use ResizeObserver for responsive scale updates
    const observer = new ResizeObserver(() => {
      updateScale();
    });
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
    };
  }, []);

  const parsedData = {
    personalDetails: safeJsonParse(resume.personalDetails, {}),
    workExperience: safeJsonParse(resume.workExperience, []),
    education: safeJsonParse(resume.education, []),
    projects: safeJsonParse(resume.projects, []),
    skills: safeJsonParse(resume.skills, []),
    certifications: safeJsonParse(resume.certifications, []),
    languages: safeJsonParse(resume.languages, []),
    custom: safeJsonParse(resume.customSections, { sectionTitle: "Custom Section", items: [] }),
  };

  const templateId = resume.templateId || "classic";
  const TemplateComponent = TEMPLATE_MAP[templateId] || TEMPLATE_MAP.classic;

  return (
    <div
      ref={containerRef}
      className="w-full relative overflow-hidden bg-white select-none pointer-events-none aspect-[794/1123]"
    >
      <div
        className="absolute origin-top-left"
        style={{
          width: `${A4_WIDTH}px`,
          height: `${A4_HEIGHT}px`,
          transform: `scale(${scale})`,
        }}
      >
        <TemplateComponent
          data={parsedData}
          fontFamily={resume.fontFamily || "sans-serif"}
          accentColor={resume.accentColor || "#9D5CFF"}
        />
      </div>
    </div>
  );
}

// --- Dynamic PDF.js Loader from CDN ---
const loadPdfJS = () => {
  return new Promise((resolve, reject) => {
    if (window.pdfjsLib) {
      resolve(window.pdfjsLib);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js";
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js";
      resolve(window.pdfjsLib);
    };
    script.onerror = (err) => reject(err);
    document.body.appendChild(script);
  });
};

// --- Extract text from PDF File ---
const extractTextFromPdf = async (file) => {
  const pdfjsLib = await loadPdfJS();
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let text = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();

    let pageText = "";
    let lastY = null;
    for (const item of textContent.items) {
      if (!item || typeof item.str !== "string") continue;

      const currentY = item.transform ? item.transform[5] : lastY;

      // If Y coordinate changed significantly, add a newline
      if (lastY !== null && Math.abs(currentY - lastY) > 5) {
        pageText += "\n";
      } else if (lastY !== null) {
        pageText += " ";
      }
      pageText += item.str;
      lastY = currentY;
    }
    text += pageText + "\n";
  }
  return text;
};

// --- Smart Resume Text Parser ---
const parseResumeText = (text, profileFallback = {}, uuidv4) => {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);

  // Section text maps
  const sections = {
    personal: [],
    education: [],
    experience: [],
    projects: [],
    skills: [],
    certifications: [],
    languages: []
  };

  let currentSection = "personal";

  const sectionKeywords = {
    education: ["education", "academic background", "academic profile", "qualification", "qualifications", "academics"],
    experience: ["experience", "work experience", "professional experience", "employment history", "employment", "work history", "internships", "professional background"],
    projects: ["projects", "personal projects", "academic projects", "technical projects", "key projects", "academic accomplishments"],
    skills: ["skills", "technical skills", "skills & expertise", "skills and expertise", "core competencies", "technologies", "key skills", "expertise"],
    certifications: ["certifications", "licenses & certifications", "certifications & licenses", "courses & certifications", "credentials", "certification"],
    languages: ["languages", "languages known", "spoken languages", "language"]
  };

  lines.forEach((line) => {
    const cleanLine = line.toLowerCase().replace(/[:\-\s]/g, "");

    // Check if line is a section header
    let matchedHeader = false;
    for (const [secName, keywords] of Object.entries(sectionKeywords)) {
      if (keywords.some(k => cleanLine === k.replace(/[:\-\s]/g, "") || line.toLowerCase().startsWith(k + " ") || line.toLowerCase().endsWith(" " + k))) {
        currentSection = secName;
        matchedHeader = true;
        break;
      }
    }

    if (!matchedHeader) {
      sections[currentSection].push(line);
    }
  });

  // --- 1. Parse Personal Details ---
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  const emailMatch = text.match(emailRegex);
  const email = emailMatch ? emailMatch[0] : (profileFallback.email || "");

  const phoneRegex = /(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
  const phoneMatch = text.match(phoneRegex) || text.match(/\+?\d{10,12}/);
  const phone = phoneMatch ? phoneMatch[0] : (profileFallback.mobile || "");

  const linkedinMatch = text.match(/linkedin\.com\/in\/[a-zA-Z0-9_-]+/i);
  const linkedin = linkedinMatch ? `https://${linkedinMatch[0]}` : (profileFallback.linkedinUrl || "");

  const githubMatch = text.match(/github\.com\/[a-zA-Z0-9_-]+/i);
  const portfolio = githubMatch ? `https://${githubMatch[0]}` : (profileFallback.githubUrl || "");

  let fullName = profileFallback.name || "";
  const stopWords = ["resume", "curriculum", "vitae", "cv", "page", "contact", "email", "phone", "profile", "education", "experience", "skills", "projects"];
  for (const line of sections.personal.slice(0, 5)) {
    const words = line.split(/\s+/).filter(w => w.length > 1);
    const isStopWord = words.some(w => stopWords.includes(w.toLowerCase()));
    const allCapitalized = words.every(w => /^[A-Z]/.test(w) || /^[a-zA-Z]/.test(w));
    if (words.length >= 2 && words.length <= 4 && !isStopWord && allCapitalized) {
      fullName = line;
      break;
    }
  }

  // Summary
  let summary = profileFallback.bio || "";
  if (sections.personal.length > 1) {
    const summaryLines = sections.personal.filter(l => l.length > 40 && !l.includes("@") && !l.includes("http"));
    if (summaryLines.length > 0) {
      summary = summaryLines.join(" ");
    }
  }

  const personalDetails = {
    fullName,
    email,
    phone,
    location: profileFallback.collegeName || "",
    linkedin,
    portfolio,
    summary
  };

  // --- 2. Parse Skills ---
  const skillsText = sections.skills.join(" ");
  const commonSkills = [
    "Java", "Python", "JavaScript", "TypeScript", "React", "Angular", "Vue",
    "Spring Boot", "Node.js", "Express", "SQL", "MySQL", "PostgreSQL", "MongoDB",
    "HTML", "CSS", "Tailwind", "Git", "Docker", "Kubernetes", "C++", "C#", "AWS",
    "REST API", "Microservices", "Hibernate", "Flask", "Django", "Machine Learning", "Data Science"
  ];
  const foundSkills = [];
  commonSkills.forEach(skill => {
    const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, "i");
    if (regex.test(skillsText) || regex.test(text)) {
      foundSkills.push({ name: skill, _id: uuidv4() });
    }
  });

  sections.skills.forEach(line => {
    const parts = line.split(/[,|•-]/).map(s => s.trim()).filter(s => s.length > 1 && s.length < 35);
    parts.forEach(part => {
      if (!foundSkills.some(s => s.name.toLowerCase() === part.toLowerCase())) {
        foundSkills.push({ name: part, _id: uuidv4() });
      }
    });
  });

  const skills = foundSkills.length > 0 ? foundSkills : (profileFallback.skills ? profileFallback.skills.map(s => ({ name: s, _id: uuidv4() })) : []);

  // --- 3. Parse Education ---
  const education = [];
  const eduSectionLines = sections.education;
  if (eduSectionLines.length > 0) {
    let currentEdu = null;
    eduSectionLines.forEach((line) => {
      const degreeKeywords = ["B.Tech", "B.E.", "B.Sc", "M.Tech", "M.Sc", "BCA", "MCA", "Bachelor", "Master", "Degree", "PhD", "Intermediate", "High School", "Diploma"];
      const instKeywords = ["University", "College", "School", "Institute", "Academy", "SKIT", "VIT", "IIT", "NIT"];

      const hasDegree = degreeKeywords.some(dk => new RegExp(`\\b${dk}\\b`, "i").test(line));
      const hasInst = instKeywords.some(ik => new RegExp(ik, "i").test(line));
      const hasDate = line.match(/\b(19|20)\d{2}\b/);

      const isNewEntry = (hasInst || hasDegree) && (!currentEdu || (currentEdu.institution && currentEdu.degree !== "Degree" && currentEdu.startDate));

      if (isNewEntry || !currentEdu) {
        if (currentEdu) education.push(currentEdu);
        currentEdu = {
          _id: uuidv4(),
          institution: hasInst ? line : "",
          degree: hasDegree ? line : "Degree",
          startDate: "",
          endDate: "",
          gpa: ""
        };
      }
      if (currentEdu) {
        const dateMatch = line.match(/\b(19|20)\d{2}\b/g);
        if (dateMatch) {
          currentEdu.startDate = dateMatch[0] || "";
          currentEdu.endDate = dateMatch[1] || "";
        } else if (line.toLowerCase().includes("gpa") || line.toLowerCase().includes("cgpa") || line.includes("%")) {
          currentEdu.gpa = line.replace(/gpa|cgpa|percentage|:/gi, "").trim();
        } else if (!currentEdu.institution && line !== currentEdu.degree) {
          currentEdu.institution = line;
        } else if (currentEdu.degree === "Degree" && line !== currentEdu.institution) {
          currentEdu.degree = line;
        }
      }
    });
    if (currentEdu) education.push(currentEdu);
  }

  if (education.length === 0 && profileFallback.collegeName) {
    education.push({
      _id: uuidv4(),
      institution: profileFallback.collegeName,
      degree: profileFallback.profileType === "FRESHER" ? "Bachelor's Student" : "Degree",
      startDate: profileFallback.yearOfStudy ? `Year ${profileFallback.yearOfStudy}` : "",
      endDate: profileFallback.yearOfPassing ? `${profileFallback.yearOfPassing}` : "",
      gpa: ""
    });
  }

  // --- 4. Parse Work Experience ---
  const workExperience = [];
  const expSectionLines = sections.experience;
  if (expSectionLines.length > 0) {
    let currentExp = null;
    expSectionLines.forEach((line) => {
      const hasDate = line.match(/\b(19|20)\d{2}\b/) || line.toLowerCase().includes("present");
      const isShortLine = line.length > 0 && line.length < 60 && !line.includes(".");

      // Start new experience if we hit a date or a short title-like line and we already have some description for the current one
      const isNewEntry = (isShortLine || hasDate) && (!currentExp || currentExp.description.length > 20);

      if (isNewEntry || !currentExp) {
        if (currentExp) workExperience.push(currentExp);
        currentExp = {
          _id: uuidv4(),
          role: isShortLine && !hasDate ? line : "Role",
          company: "",
          startDate: "",
          endDate: "",
          description: (!isShortLine && !hasDate) ? line : ""
        };
      }

      if (currentExp) {
        if (hasDate) {
          const dates = line.match(/\b\w+\s+(?:19|20)\d{2}\b/g) || line.match(/\b(?:19|20)\d{2}\b/g) || [line];
          currentExp.startDate = dates[0] || "";
          currentExp.endDate = dates[1] || "";
        } else if (!currentExp.company && isShortLine && line !== currentExp.role) {
          currentExp.company = line;
        } else if (line !== currentExp.role) {
          currentExp.description += (currentExp.description ? "\n" : "") + line;
        }
      }
    });
    if (currentExp) workExperience.push(currentExp);
  }

  if (workExperience.length === 0 && (profileFallback.currentJobTitle || profileFallback.currentCompany)) {
    workExperience.push({
      _id: uuidv4(),
      role: profileFallback.currentJobTitle || "",
      company: profileFallback.currentCompany || "",
      startDate: "",
      endDate: "Present",
      description: ""
    });
  }

  // --- 5. Parse Projects ---
  const projects = [];
  const projSectionLines = sections.projects;
  if (projSectionLines.length > 0) {
    let currentProj = null;
    projSectionLines.forEach((line) => {
      const isShortLine = line.length > 0 && line.length < 60 && !line.includes(".");
      const isNewProject = isShortLine && (!currentProj || currentProj.description.length > 20);

      if (isNewProject || !currentProj) {
        if (currentProj) projects.push(currentProj);
        currentProj = {
          _id: uuidv4(),
          title: isShortLine ? line : "Project Title",
          techStack: "",
          description: (!isShortLine) ? line : "",
          link: ""
        };
      } else if (currentProj) {
        if (line.toLowerCase().includes("tech") || line.toLowerCase().includes("stack") || line.includes(" - ")) {
          currentProj.techStack = line.replace(/tech\s*stack|technologies|tools|:/gi, "").trim();
        } else if (line.toLowerCase().includes("http") || line.toLowerCase().includes("github.com")) {
          currentProj.link = line;
        } else if (line !== currentProj.title) {
          currentProj.description += (currentProj.description ? "\n" : "") + line;
        }
      }
    });
    if (currentProj) projects.push(currentProj);
  }

  // --- 6. Parse Certifications ---
  const certifications = [];
  const certSectionLines = sections.certifications;
  if (certSectionLines.length > 0) {
    certSectionLines.forEach(line => {
      if (line.length > 4) {
        const parts = line.split(/ - | — |,/);
        if (parts.length > 1) {
          certifications.push({
            _id: uuidv4(),
            name: parts[0]?.trim() || line,
            issuer: parts[1]?.trim() || "",
            date: parts[2]?.trim() || ""
          });
        } else {
          certifications.push({
            _id: uuidv4(),
            name: line.trim(),
            issuer: "",
            date: ""
          });
        }
      }
    });
  }

  // --- 7. Parse Languages ---
  const languages = [];
  const langSectionLines = sections.languages;
  if (langSectionLines.length > 0) {
    langSectionLines.forEach(line => {
      const parts = line.split(/ - | — |,/);
      languages.push({
        _id: uuidv4(),
        name: parts[0]?.trim() || line,
        proficiency: parts[1]?.trim() || "Full Professional"
      });
    });
  }

  return {
    personalDetails,
    workExperience,
    education,
    projects,
    skills,
    certifications,
    languages,
    custom: { sectionTitle: "Custom Section", items: [] },
  };
};

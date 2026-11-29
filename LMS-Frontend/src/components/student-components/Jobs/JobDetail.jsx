import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, MapPin, Briefcase, Users, Clock, CheckCircle,
  FileText, Bookmark, BookmarkCheck,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import * as JobService from "../../../services/JobService";
import * as ResumeService from "../../../services/ResumeService";

export default function JobDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { studentAuth } = useAuth();
  const studentId = studentAuth?.userId;

  const [job, setJob] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [resume, setResume] = useState(null);
  
  const [activeTab, setActiveTab] = useState("description");
  const [saved, setSaved] = useState(false);
  const [applied, setApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [applyType, setApplyType] = useState("auto"); // "auto" | "custom"
  const [customResumeFile, setCustomResumeFile] = useState(null);

  useEffect(() => {
    loadData();
  }, [id, studentId]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Get current job details
      const jobRes = await JobService.getJobById(id);
      const currentJob = jobRes.data;
      setJob(currentJob);

      // Get all jobs to generate similar jobs recommendations
      const allJobsRes = await JobService.getAllJobs();
      setJobs(allJobsRes.data);

      if (studentId) {
        // Check if job is saved
        const savedRes = await JobService.getSavedJobs(studentId);
        const isSaved = savedRes.data.some((j) => j.id === id);
        setSaved(isSaved);

        // Check if job is applied
        const isApplied = currentJob.applicants?.some(
          (a) => String(a.studentId) === String(studentId)
        );
        setApplied(isApplied);

        // Fetch user profile and resumes to autofill the application
        try {
          const profileRes = await ResumeService.getUserProfile(studentId);
          setProfile(profileRes.data);
          
          const resumeRes = await ResumeService.getResumesByUser(studentId);
          if (resumeRes.data && resumeRes.data.length > 0) {
            setResume(resumeRes.data[0]);
          }
        } catch (profileErr) {
          console.error("Error fetching student profile/resume details:", profileErr);
        }
      }
    } catch (err) {
      console.error("Error loading job details:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSave = async () => {
    if (!studentId) return;
    try {
      if (saved) {
        await JobService.unsaveJob(id, studentId);
        setSaved(false);
      } else {
        await JobService.saveJob(id, studentId);
        setSaved(true);
      }
    } catch (err) {
      console.error("Error toggling save:", err);
    }
  };

  const handleApply = async () => {
    if (!studentId) return;
    if (applyType === "custom" && !customResumeFile) {
      alert("Please select a PDF file to attach.");
      return;
    }
    try {
      let parsedSkills = ["React", "Node.js"];
      if (resume?.skills) {
        try {
          if (Array.isArray(resume.skills)) {
            parsedSkills = resume.skills.map(s => typeof s === 'object' ? s.name : s);
          } else if (typeof resume.skills === 'string') {
            const parsed = JSON.parse(resume.skills);
            if (Array.isArray(parsed)) {
              parsedSkills = parsed.map(s => typeof s === 'object' ? s.name : s);
            } else {
              parsedSkills = [resume.skills];
            }
          }
        } catch (e) {
          console.error("Failed to parse resume skills:", e);
          parsedSkills = [resume.skills];
        }
      } else if (job.skills && job.skills.length > 0) {
        parsedSkills = job.skills;
      }

      const applicantDto = {
        name: profile?.name || studentAuth?.name || "Student",
        email: profile?.email || studentAuth?.email || "student@example.com",
        phone: profile?.phoneNumber || "1234567890",
        linkedin: resume?.linkedin || profile?.linkedinUrl || "",
        skills: parsedSkills
      };
      const fileToSubmit = applyType === "custom" ? customResumeFile : null;
      await JobService.applyForJob(id, studentId, applicantDto, fileToSubmit);
      setApplied(true);
      alert("Application submitted successfully!");
    } catch (err) {
      console.error("Error applying for job:", err);
      alert(err.response?.data?.message || "Failed to submit application.");
    }
  };

  const getPostedAgo = (createdDate) => {
    if (!createdDate) return "recently";
    try {
      const created = new Date(createdDate);
      const today = new Date();
      const diffTime = today - created;
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays === 0) return "today";
      if (diffDays === 1) return "1 day ago";
      return `${diffDays} days ago`;
    } catch {
      return "recently";
    }
  };

  const getClosesIn = (deadlineStr) => {
    if (!deadlineStr) return "N/A";
    try {
      const deadline = new Date(deadlineStr);
      const today = new Date();
      const diffTime = deadline - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? `${diffDays} days` : "Closed";
    } catch {
      return "N/A";
    }
  };

  const formatDeadline = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 bg-transparent min-h-screen">
        <p className="text-slate-500 animate-pulse text-lg font-medium">Loading job details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="p-6 bg-transparent min-h-screen text-center">
        <p className="text-red-500 font-semibold text-lg">Job posting not found.</p>
        <button
          onClick={() => navigate("/student/jobs")}
          className="mt-4 px-6 py-2 bg-primary text-white rounded-lg"
        >
          Back to Jobs List
        </button>
      </div>
    );
  }

  const about = {
    size: job.companySize || "N/A",
    industry: job.industry || "N/A",
    headquarters: job.location || "Remote",
    founded: job.founded || "N/A"
  };

  const similarJobs = jobs
    .filter((j) => j.id !== id && j.status !== "Closed")
    .slice(0, 3)
    .map((j) => ({
      id: j.id,
      title: j.title,
      company: j.company,
      location: j.location,
      salary: j.salary
        ? `₹${j.salary} LPA`
        : (j.salaryMin && j.salaryMax
          ? `₹${j.salaryMin}k - ₹${j.salaryMax}k`
          : (j.salaryMin ? `₹${j.salaryMin}k` : "N/A")),
    }));

  const salaryRange = job.salary
    ? `₹${job.salary} LPA`
    : (job.salaryMin && job.salaryMax
      ? `₹${job.salaryMin}k - ₹${job.salaryMax}k`
      : (job.salaryMin ? `₹${job.salaryMin}k` : "Not specified"));

  return (
    <div className="px-4 sm:px-6 md:px-8 lg:px-10 py-6 bg-transparent min-h-full">
      <button
        onClick={() => navigate("/student/jobs")}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm mb-5 transition"
      >
        <ArrowLeft size={16} /> Back to Jobs
      </button>

      <div className="flex gap-6 items-start">
        <div className="flex-1 flex flex-col gap-5">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-14 h-14 rounded-full bg-violet-100 flex items-center justify-center">
                <Briefcase size={24} className="text-violet-500" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-gray-900 text-lg">{job.company}</span>
                  <span className="flex items-center gap-1 text-green-600 text-xs font-medium">
                    <CheckCircle size={13} /> Verified Company
                  </span>
                </div>
                <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {[
                { icon: <MapPin size={13} />, label: job.location },
                { icon: <Briefcase size={13} />, label: job.jobType },
                { icon: <Users size={13} />, label: job.experience },
                { icon: <Clock size={13} />, label: `Posted ${getPostedAgo(job.createdAt)}` },
              ].filter(({ label }) => label != null).map(({ icon, label }, i) => (
                <span key={i} className="flex items-center gap-1 text-xs px-3 py-1.5 bg-gray-100 text-gray-600 rounded-full">
                  {icon} {label}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex gap-6 border-b border-gray-200 mb-5">
              {["description", "company"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 text-sm font-medium transition border-b-2 -mb-px ${
                    activeTab === tab
                      ? "border-violet-500 text-primary"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab === "description" ? "Job Description" : "About Company"}
                </button>
              ))}
            </div>

            {activeTab === "description" ? (
              <div className="flex flex-col gap-5">
                {job.description && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">About the Role</h3>
                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{job.description}</p>
                  </div>
                )}
                {job.responsibilities && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Responsibilities</h3>
                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{job.responsibilities}</p>
                  </div>
                )}
                {job.requirements && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Requirements</h3>
                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{job.requirements}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">About {job.company}</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Company Size", value: about.size, icon: <Users size={16} /> },
                    { label: "Industry", value: about.industry, icon: <Briefcase size={16} /> },
                    { label: "Headquarters", value: about.headquarters, icon: <MapPin size={16} /> },
                    { label: "Founded", value: about.founded, icon: <Clock size={16} /> },
                  ].map(({ label, value, icon }) => (
                    <div key={label} className="flex flex-col gap-1">
                      <span className="text-xs text-gray-400 flex items-center gap-1">{icon} {label}</span>
                      <span className="text-sm font-semibold text-gray-900">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Skills Required</h3>
            <div className="flex flex-wrap gap-2">
              {(job.skills || []).filter(Boolean).map((s, i) => (
                <span key={s ?? i} className="text-sm px-3 py-1.5 bg-primary/5 text-primary rounded-full border border-primary/10">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="w-80 shrink-0 sticky top-6 flex flex-col gap-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <p className="text-xs text-gray-400 mb-1">Salary Range</p>
            <p className="text-2xl font-bold text-violet-500">
              {salaryRange}
            </p>
            <p className="text-xs text-gray-400 mb-4">per year</p>

            <div className="border-t border-gray-100 pt-4 flex flex-col gap-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Application Deadline</span>
                <span className="font-semibold text-gray-900">{formatDeadline(job.deadline)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Closes in</span>
                <span className="font-semibold text-orange-500">{getClosesIn(job.deadline)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Number of Openings</span>
                <span className="font-semibold text-gray-900">{job.openings || 1} positions</span>
              </div>
            </div>

            <div className="flex flex-col gap-3 mt-5">
              {applied ? (
                <button
                  disabled
                  className="w-full py-3 rounded-xl bg-gray-100 text-gray-400 font-medium text-sm flex items-center justify-center gap-2 cursor-not-allowed"
                >
                  <CheckCircle size={16} /> Application Submitted
                </button>
              ) : job.status === "Closed" ? (
                <button
                  disabled
                  className="w-full py-3 rounded-xl bg-gray-200 text-gray-400 font-medium text-sm flex items-center justify-center gap-2 cursor-not-allowed"
                >
                  Job Closed
                </button>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', gap: 8, background: '#f1f5f9', borderRadius: 8, padding: 4 }}>
                    <button
                      type="button"
                      onClick={() => setApplyType("auto")}
                      style={{
                        flex: 1, padding: '6px 12px', fontSize: 13, fontWeight: 500, borderRadius: 6, border: 'none', cursor: 'pointer',
                        background: applyType === "auto" ? '#fff' : 'transparent',
                        color: applyType === "auto" ? '#8b5cf6' : '#64748b',
                        boxShadow: applyType === "auto" ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                        transition: 'all 0.2s'
                      }}
                    >
                      Resume Builder
                    </button>
                    <button
                      type="button"
                      onClick={() => setApplyType("custom")}
                      style={{
                        flex: 1, padding: '6px 12px', fontSize: 13, fontWeight: 500, borderRadius: 6, border: 'none', cursor: 'pointer',
                        background: applyType === "custom" ? '#fff' : 'transparent',
                        color: applyType === "custom" ? '#8b5cf6' : '#64748b',
                        boxShadow: applyType === "custom" ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                        transition: 'all 0.2s'
                      }}
                    >
                      Attach PDF
                    </button>
                  </div>

                  {applyType === "custom" && (
                    <div style={{ border: '1px dashed #cbd5e1', borderRadius: 8, padding: 12, textAlign: 'center', background: '#f8fafc' }}>
                      <input
                        type="file"
                        accept=".pdf"
                        id="resume-upload"
                        onChange={(e) => setCustomResumeFile(e.target.files[0])}
                        style={{ display: 'none' }}
                      />
                      <label htmlFor="resume-upload" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                        <span style={{ fontSize: 24 }}>📄</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>
                          {customResumeFile ? customResumeFile.name : "Select Resume PDF"}
                        </span>
                        <span style={{ fontSize: 11, color: '#94a3b8' }}>PDF up to 10MB</span>
                      </label>
                    </div>
                  )}

                  <button
                    onClick={handleApply}
                    className="w-full py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white font-medium text-sm flex items-center justify-center gap-2 transition"
                  >
                    <FileText size={16} /> {applyType === "auto" ? "Auto Apply" : "Apply with PDF"}
                  </button>

                  <div className="text-center my-1 text-xs text-gray-400">or</div>

                  <button
                    onClick={() => navigate(`/student/jobs/${id}/apply-manual`)}
                    className="w-full py-3 rounded-xl border border-primary/20 text-primary hover:bg-primary/5 font-medium text-sm flex items-center justify-center gap-2 transition"
                  >
                    <FileText size={16} /> Apply Manually
                  </button>
                </div>
              )}
              {applyType === "auto" && !applied && (
                <div className="bg-blue-50 rounded-xl p-3 flex items-start gap-2">
                  <span className="text-blue-500 text-xs mt-0.5">ℹ</span>
                  <p className="text-xs text-blue-600">
                    Your resume from Resume Builder will be automatically attached
                  </p>
                </div>
              )}
            </div>
          </div>

          {similarJobs.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-900 mb-4">Similar Jobs</h3>
              <div className="flex flex-col gap-3">
                {similarJobs.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => navigate(`/student/jobs/${s.id}`)}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition text-left w-full"
                  >
                    <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
                      <Briefcase size={14} className="text-violet-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{s.title}</p>
                      <p className="text-xs text-gray-400">{s.company}</p>
                      <div className="flex justify-between">
                        <p className="text-xs text-violet-500 font-medium">{s.salary}</p>
                        <p className="text-xs text-gray-400">{s.location}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from "react";
import PageHeader from "../../common-components/PageHeader";
import { useNavigate } from "react-router-dom";
import {
  Search, Bookmark, BookmarkCheck, MapPin, Briefcase,
  Calendar, IndianRupee, ChevronDown, X, Flame
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import * as JobService from "../../../services/JobService";

const SKILLS_OPTIONS = ["React", "Java", "Python", "SQL", "Node.js", "TypeScript", "AWS", "Swift"];
const SALARY_OPTIONS = ["0-3 LPA", "3-6 LPA", "6-10 LPA", "10+ LPA"];
const LOCATION_OPTIONS = ["Remote", "Onsite", "Hybrid"];
const EXPERIENCE_OPTIONS = ["Fresher", "0-1 years", "1-3 years", "3-5 years", "5+ years"];
const JOB_TYPE_OPTIONS = ["Full Time", "Internship", "Contract"];

const locationColors = {
  remote: "bg-blue-100 text-blue-700",
  hybrid: "bg-orange-100 text-orange-700",
  onsite: "bg-green-100 text-green-700",
};

export const JOBS_DATA_EXPORT = [];

export default function StudentJobs() {
  const navigate = useNavigate();
  const { studentAuth } = useAuth();
  const studentId = studentAuth?.userId;

  const [jobs, setJobs] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [openDropdown, setOpenDropdown] = useState(null);
  const [filters, setFilters] = useState({
    salary: [], skills: [], location: [], experience: [], jobType: [],
  });

  useEffect(() => {
    fetchJobsAndSaved();
  }, [studentId]);

  const fetchJobsAndSaved = async () => {
    try {
      setLoading(true);
      const jobsRes = await JobService.getAllJobs();
      setJobs(jobsRes.data);

      if (studentId) {
        const savedRes = await JobService.getSavedJobs(studentId);
        setSaved(savedRes.data.map(j => j.id));
      }
    } catch (err) {
      console.error("Error fetching jobs/saved list:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSave = async (id) => {
    if (!studentId) return;
    try {
      if (saved.includes(id)) {
        await JobService.unsaveJob(id, studentId);
        setSaved((prev) => prev.filter((s) => s !== id));
      } else {
        await JobService.saveJob(id, studentId);
        setSaved((prev) => [...prev, id]);
      }
    } catch (err) {
      console.error("Error updating saved job:", err);
    }
  };

  const toggleFilter = (type, value) => {
    setFilters((prev) => ({
      ...prev,
      [type]: prev[type].includes(value)
        ? prev[type].filter((v) => v !== value)
        : [...prev[type], value],
    }));
  };

  const removeFilter = (type, value) => toggleFilter(type, value);
  const clearAll = () =>
    setFilters({ salary: [], skills: [], location: [], experience: [], jobType: [] });

  const activeFilters = Object.entries(filters).flatMap(([type, values]) =>
    values.map((value) => ({ type, value }))
  );

  const isClosingSoon = (deadlineStr) => {
    if (!deadlineStr) return false;
    const deadline = new Date(deadlineStr);
    const today = new Date();
    const diffTime = deadline - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 && diffDays <= 7;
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

  const filtered = jobs.filter((job) => {
    // Remove the early return for isApplied so applied jobs still show up in "Browse Jobs"
    // We'll handle the UI change on the button itself.
    // Filter by company or job title search
    const q = search.toLowerCase();
    const matchSearch =
      (job.company || "").toLowerCase().includes(q) || (job.title || "").toLowerCase().includes(q);

    // Filter by location
    const locationTypeMatch = (job.locationType || "").toLowerCase();
    const matchLocation =
      filters.location.length === 0 ||
      filters.location.map((l) => l.toLowerCase()).includes(locationTypeMatch);

    // Filter by experience
    const matchExperience = filters.experience.length === 0 || filters.experience.some(opt => {
      const expStr = (job.experience || "").toLowerCase();
      let jobMin = 0;
      let jobMax = 0;
      
      const numbers = expStr.match(/\d+/g);
      if (numbers && numbers.length > 0) {
        jobMin = parseInt(numbers[0], 10);
        jobMax = numbers.length > 1 ? parseInt(numbers[1], 10) : jobMin;
      } else if (!expStr.includes("fresher") && expStr.trim() !== "") {
        // Fallback for exact match if it doesn't fit standard patterns
        return expStr === opt.toLowerCase();
      }

      if (opt === "Fresher") return (jobMin === 0 && jobMax === 0) || expStr.includes("fresher");
      if (opt === "0-1 years") return jobMin <= 1 && jobMax >= 0;
      if (opt === "1-3 years") return jobMin <= 3 && jobMax >= 1;
      if (opt === "3-5 years") return jobMin <= 5 && jobMax >= 3;
      if (opt === "5+ years") return jobMax >= 5;
      
      return false;
    });

    // Filter by jobType
    const matchJobType =
      filters.jobType.length === 0 || filters.jobType.includes(job.jobType);

    // Filter by salary
    const matchSalary = filters.salary.length === 0 || filters.salary.some(opt => {
      const s = job.salary ? parseFloat(job.salary) : (job.salaryMin ? parseFloat(job.salaryMin) / 100 : 0);
      if (opt === "0-3 LPA") return s >= 0 && s <= 3;
      if (opt === "3-6 LPA") return s > 3 && s <= 6;
      if (opt === "6-10 LPA") return s > 6 && s <= 10;
      if (opt === "10+ LPA") return s > 10;
      return false;
    });

    // Filter by skills
    const matchSkills =
      filters.skills.length === 0 ||
      filters.skills.some((s) => (job.skills || []).includes(s));

    return matchSearch && matchLocation && matchExperience && matchJobType && matchSkills && matchSalary;
  }).sort((a, b) => (a.status === "Closed" ? 1 : 0) - (b.status === "Closed" ? 1 : 0));

  const dropdowns = [
    { key: "salary", label: "Salary Range", options: SALARY_OPTIONS },
    { key: "skills", label: "Skills", options: SKILLS_OPTIONS },
    { key: "location", label: "Location", options: LOCATION_OPTIONS },
    { key: "experience", label: "Experience", options: EXPERIENCE_OPTIONS },
    { key: "jobType", label: "Job Type", options: JOB_TYPE_OPTIONS },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 bg-transparent min-h-screen">
        <p className="text-slate-500 animate-pulse text-lg font-medium">Loading jobs...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 w-full font-inter">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <PageHeader
        title="Jobs"
        subtitle="Explore and apply for career and placement opportunities matching your profile"
        icon={Briefcase}
      />

      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-3">
          <button className="px-5 py-2 rounded-lg font-medium text-sm bg-primary/50 text-white">
            Browse Jobs
          </button>
          <button
            onClick={() => navigate("/student/jobs/applied")}
            className="px-5 py-2 rounded-lg font-medium text-sm border border-violet-500 text-violet-500 bg-white hover:bg-primary/5 transition"
          >
            Applied Jobs
          </button>
          <button
            onClick={() => navigate("/student/jobs/saved")}
            className="px-5 py-2 rounded-lg font-medium text-sm border border-violet-500 text-violet-500 bg-white hover:bg-primary/5 transition flex items-center gap-2"
          >
            <Bookmark size={14} />
            Saved Jobs
            {saved.length > 0 && (
              <span className="bg-primary/50 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {saved.length}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="bento-card p-5 mb-5 relative">
        <div className="flex gap-3 flex-wrap items-center">
          <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 flex-1 min-w-48">
            <Search size={16} className="text-gray-400" />
            <input
              className="outline-none text-sm w-full text-gray-700 placeholder-gray-400"
              placeholder="Search by company or job title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {dropdowns.map(({ key, label, options }) => (
            <div key={key} className="relative">
              <button
                onClick={() => setOpenDropdown(openDropdown === key ? null : key)}
                className={`flex items-center gap-2 border rounded-lg px-4 py-2 text-sm font-medium transition ${
                  filters[key].length > 0
                    ? "border-violet-500 text-primary bg-primary/5"
                    : "border-gray-200 text-gray-700 bg-white"
                }`}
              >
                {label}
                {filters[key].length > 0 && (
                  <span className="bg-primary/50 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {filters[key].length}
                  </span>
                )}
                <ChevronDown size={14} />
              </button>
              {openDropdown === key && (
                <div className="absolute top-11 left-0 z-50 bg-white border border-gray-200 rounded-xl shadow-lg p-2 min-w-44">
                  {options.map((opt) => (
                    <label
                      key={opt}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded-lg cursor-pointer text-sm text-gray-700"
                    >
                      <input
                        type="checkbox"
                        checked={filters[key].includes(opt)}
                        onChange={() => toggleFilter(key, opt)}
                        className="accent-violet-500"
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3 items-center">
            {activeFilters.map(({ type, value }) => (
              <span
                key={`${type}-${value}`}
                className="flex items-center gap-1 bg-violet-100 text-primary text-xs px-3 py-1 rounded-full"
              >
                {value}
                <button onClick={() => removeFilter(type, value)}>
                  <X size={12} />
                </button>
              </span>
            ))}
            <button
              onClick={clearAll}
              className="text-violet-500 text-xs font-medium hover:underline"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-5">
        {[...filtered]
          .sort((a, b) => {
            const aClosed = a.status === 'Closed' ? 1 : 0;
            const bClosed = b.status === 'Closed' ? 1 : 0;
            if (aClosed !== bClosed) return aClosed - bClosed;
            
            const aApplied = studentId && a.applicants?.some(applicant => String(applicant.studentId) === String(studentId)) ? 1 : 0;
            const bApplied = studentId && b.applicants?.some(applicant => String(applicant.studentId) === String(studentId)) ? 1 : 0;
            return aApplied - bApplied;
          })
          .map((job) => {
          const isApplied = studentId && job.applicants?.some(a => String(a.studentId) === String(studentId));
          const closing = job.status !== 'Closed' && (job.urgent || isClosingSoon(job.deadline));
          const salaryStr = job.salary
            ? `₹${job.salary} LPA`
            : (job.salaryMin && job.salaryMax
              ? `₹${job.salaryMin}k - ₹${job.salaryMax}k/year`
              : (job.salaryMin ? `₹${job.salaryMin}k/year` : "Not specified"));

          return (
            <div
              key={job.id}
              onClick={() => navigate(`/student/jobs/${job.id}`)}
              className="bento-card p-6 flex flex-col gap-3 cursor-pointer group h-full"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center">
                  <Briefcase size={18} className="text-violet-500" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{job.company}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {job.status === "Closed" ? (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium flex items-center gap-1 w-fit">
                        Closed
                      </span>
                    ) : (
                      <>
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1 w-fit">
                          Active
                        </span>
                        {closing && (
                          <span className="text-xs text-red-500 font-medium flex items-center gap-1">
                            Closing Soon <Flame size={12} />
                          </span>
                        )}
                        {isApplied && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1 w-fit">
                            Applied
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              <h3 className="font-bold text-gray-900 text-base">{job.title}</h3>

              <div className="flex gap-2 flex-wrap">
                <span className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${locationColors[(job.locationType || "remote").toLowerCase()]}`}>
                  <MapPin size={11} /> {job.location}
                </span>
                <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600 font-medium">
                  {job.experience}
                </span>
              </div>

              <div className="flex items-center gap-1 text-sm text-gray-700">
                <IndianRupee size={14} className="text-gray-400" />
                {salaryStr}
              </div>

              <div className="flex flex-wrap gap-2">
                {(job.skills || []).filter(Boolean).map((s, i) => (
                  <span key={s ?? i} className="text-xs px-2 py-1 bg-primary/5 text-primary rounded-full">
                    {s}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Calendar size={13} /> Deadline: {formatDeadline(job.deadline)}
              </div>

              <div className="flex gap-2 mt-auto pt-2">
                <button
                  onClick={(e) => { e.stopPropagation(); navigate(`/student/jobs/${job.id}`); }}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition border ${
                    job.status === "Closed"
                      ? "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                      : isApplied
                      ? "bg-green-50 text-green-600 border-green-200 hover:bg-green-100"
                      : "bg-primary/50 hover:bg-primary/90 text-white border-violet-500"
                  }`}
                >
                  {job.status === "Closed" ? "View Details" : isApplied ? "Already Applied" : "View & Apply"}
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleSave(job.id); }}
                  className="w-10 h-9 flex items-center justify-center rounded-lg border border-violet-500 hover:bg-primary/5 transition"
                >
                  {saved.includes(job.id) ? (
                    <BookmarkCheck size={16} className="text-violet-500" />
                  ) : (
                    <Bookmark size={16} className="text-violet-500" />
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {openDropdown && (
        <div className="fixed inset-0 z-40" onClick={() => setOpenDropdown(null)} />
      )}
      </div>
    </div>
  );
}
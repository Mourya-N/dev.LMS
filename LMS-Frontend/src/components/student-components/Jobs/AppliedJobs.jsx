import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../common-components/PageHeader";
import {
  Search, Briefcase, Calendar, Clock, IndianRupee,
  ChevronDown, X, CheckCircle, Download, Bookmark
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import * as JobService from "../../../services/JobService";

const STATUS_STEPS = ["Applied", "Under Review", "Interview", "Decision"];

const statusConfig = {
  Pending: { bg: "bg-yellow-450 text-yellow-750 bg-yellow-50 border border-yellow-200", text: "text-yellow-700" },
  "Under Review": { bg: "bg-blue-500", text: "text-white" },
  Accepted: { bg: "bg-green-500", text: "text-white" },
  Rejected: { bg: "bg-red-500", text: "text-white" },
  Withdrawn: { bg: "bg-gray-400", text: "text-white" }
};

export default function AppliedJobs() {
  const navigate = useNavigate();
  const { studentAuth } = useAuth();
  const studentId = studentAuth?.userId;

  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);

  useEffect(() => {
    if (studentId) {
      fetchAppliedJobs();
    }
  }, [studentId]);

  const fetchAppliedJobs = async () => {
    try {
      setLoading(true);
      const res = await JobService.getAllJobs();
      const allJobs = res.data;

      // Filter jobs where the current student is in the applicants list
      const studentApplied = allJobs
        .filter((job) =>
          job.applicants?.some((a) => String(a.studentId) === String(studentId))
        )
        .map((job) => {
          const applicant = job.applicants.find(
            (a) => String(a.studentId) === String(studentId)
          );
          return {
            ...job,
            applicantId: applicant.id,
            appliedDate: applicant.appliedDate,
            applicationStatus: applicant.status,
            note: applicant.note,
          };
        });

      setAppliedJobs(studentApplied);
    } catch (err) {
      console.error("Error fetching applied jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (applicantId) => {
    if (window.confirm("Are you sure you want to withdraw this application?")) {
      try {
        await JobService.updateApplicantStatus(applicantId, "Withdrawn");
        fetchAppliedJobs();
      } catch (err) {
        console.error("Error withdrawing application:", err);
      }
    }
  };

  const getStepNumber = (status) => {
    switch (status) {
      case "Pending":
      case "Applied":
        return 1;
      case "Under Review":
        return 2;
      case "Interview":
        return 3;
      case "Accepted":
      case "Rejected":
      case "Decision":
      case "Withdrawn":
        return 4;
      default:
        return 1;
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

  const stats = {
    total: appliedJobs.length,
    underReview: appliedJobs.filter((j) => j.applicationStatus === "Under Review").length,
    accepted: appliedJobs.filter((j) => j.applicationStatus === "Accepted").length,
    rejected: appliedJobs.filter((j) => j.applicationStatus === "Rejected").length,
  };

  const filtered = appliedJobs.filter((job) => {
    const q = search.toLowerCase();
    const matchSearch =
      (job.company || "").toLowerCase().includes(q) || (job.title || "").toLowerCase().includes(q);
    const matchStatus = statusFilter === "All" || job.applicationStatus === statusFilter;
    return matchSearch && matchStatus;
  }).sort((a, b) => (a.status === "Closed" ? 1 : 0) - (b.status === "Closed" ? 1 : 0));

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 bg-transparent min-h-screen">
        <p className="text-slate-500 animate-pulse text-lg font-medium">Loading applied jobs...</p>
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
          <button
            onClick={() => navigate("/student/jobs")}
            className="px-5 py-2 rounded-lg font-medium text-sm border border-violet-500 text-violet-500 bg-white hover:bg-primary/5 transition"
          >
            Browse Jobs
          </button>
          <button className="px-5 py-2 rounded-lg font-medium text-sm bg-primary/50 text-white">
            Applied Jobs
          </button>
          <button
            onClick={() => navigate("/student/jobs/saved")}
            className="px-5 py-2 rounded-lg font-medium text-sm border border-violet-500 text-violet-500 bg-white hover:bg-primary/5 transition flex items-center gap-2"
          >
            <Bookmark size={14} /> Saved Jobs
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Applied", value: stats.total, color: "text-violet-500", icon: <Briefcase size={22} className="text-violet-400" /> },
          { label: "Under Review", value: stats.underReview, color: "text-yellow-500", icon: <Clock size={22} className="text-yellow-400" /> },
          { label: "Accepted", value: stats.accepted, color: "text-green-500", icon: <CheckCircle size={22} className="text-green-400" /> },
          { label: "Rejected", value: stats.rejected, color: "text-red-500", icon: <X size={22} className="text-red-400" /> },
        ].map(({ label, value, color, icon }) => (
          <div key={label} className="bg-white rounded-[32px] shadow-sm border border-slate-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">{label}</p>
              <p className={`text-3xl font-bold ${color}`}>{value}</p>
            </div>
            {icon}
          </div>
        ))}
      </div>

      <div className="flex gap-3 mb-5">
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 flex-1">
          <Search size={16} className="text-gray-400" />
          <input
            className="outline-none text-sm w-full text-gray-700 placeholder-gray-400"
            placeholder="Search by company or job title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="relative">
          <button
            onClick={() => setShowStatusDropdown(!showStatusDropdown)}
            className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-700 font-medium min-w-36"
          >
            Status: {statusFilter} <ChevronDown size={14} className="ml-auto" />
          </button>
          {showStatusDropdown && (
            <div className="absolute right-0 top-12 z-50 bg-white border border-gray-200 rounded-xl shadow-lg p-2 min-w-36">
              {["All", "Pending", "Under Review", "Accepted", "Rejected", "Withdrawn"].map((s) => (
                <button
                  key={s}
                  onClick={() => { setStatusFilter(s); setShowStatusDropdown(false); }}
                  className={`w-full text-left px-3 py-2 text-sm rounded-lg hover:bg-gray-50 transition ${
                    statusFilter === s ? "text-primary font-medium bg-primary/5" : "text-gray-700"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {filtered.map((job) => {
          const salaryStr = job.salary
            ? `₹${job.salary} LPA`
            : (job.salaryMin && job.salaryMax
              ? `₹${job.salaryMin}k - ₹${job.salaryMax}k/year`
              : (job.salaryMin ? `₹${job.salaryMin}k/year` : "Not specified"));
          const stepNum = getStepNumber(job.applicationStatus);
          const conf = statusConfig[job.applicationStatus] || { bg: "bg-gray-500", text: "text-white" };

          return (
            <div key={job.id} onClick={() => navigate(`/student/jobs/${job.id}`)} className="bento-card p-6 flex flex-col gap-4 cursor-pointer group">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-violet-100 flex items-center justify-center shrink-0">
                  <Briefcase size={20} className="text-violet-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-400">{job.company}</p>
                  <h3 className="font-bold text-gray-900 text-base">{job.title}</h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {(job.skills || []).map((s) => (
                      <span key={s} className="text-xs px-2 py-1 bg-primary/5 text-primary rounded-full">{s}</span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-1 text-sm text-gray-500 min-w-48">
                  <span className="flex items-center gap-1"><Calendar size={13} /> Applied: {formatDeadline(job.appliedDate)}</span>
                  <span className="flex items-center gap-1"><Clock size={13} /> Deadline: {formatDeadline(job.deadline)}</span>
                  <span className="flex items-center gap-1"><IndianRupee size={13} /> {salaryStr}</span>
                </div>
                <div className="flex flex-col gap-2 items-end shrink-0 min-w-44">
                  <span className={`px-4 py-1.5 rounded-full text-sm font-semibold text-center min-w-[120px] ${conf.bg} ${conf.text}`}>
                    {job.applicationStatus}
                  </span>
                  <button
                    onClick={() => navigate(`/student/jobs/${job.id}`)}
                    className="w-full py-2 rounded-lg border border-violet-500 text-violet-500 hover:bg-primary/5 text-sm font-medium transition"
                  >
                    View Details
                  </button>
                  {job.applicationStatus === "Accepted" && (
                    <button onClick={(e) => e.stopPropagation()} className="w-full py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white text-sm font-medium flex items-center justify-center gap-1 transition">
                      <Download size={14} /> Download Offer Letter
                    </button>
                  )}
                  {job.applicationStatus !== "Rejected" && job.applicationStatus !== "Accepted" && job.applicationStatus !== "Withdrawn" && (
                    <button
                      onClick={(e) => { e.stopPropagation(); handleWithdraw(job.applicantId); }}
                      className="w-full py-2 rounded-lg border border-red-400 text-red-400 hover:bg-red-50 text-sm font-medium flex items-center justify-center gap-1 transition"
                    >
                      <X size={14} /> Withdraw Application
                    </button>
                  )}
                  {(job.applicationStatus === "Rejected" || job.applicationStatus === "Withdrawn") && (
                    <button disabled className="w-full py-2 rounded-lg border border-gray-200 text-gray-300 text-sm font-medium flex items-center justify-center gap-1 cursor-not-allowed">
                      <X size={14} /> Withdraw Application
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between relative">
                {STATUS_STEPS.map((step, i) => {
                  const currentStepNum = i + 1;
                  const isCompleted = currentStepNum < stepNum;
                  const isCurrent = currentStepNum === stepNum;
                  const isRejected = (job.applicationStatus === "Rejected" || job.applicationStatus === "Withdrawn") && currentStepNum === stepNum;

                  return (
                    <div key={step} className="flex items-center flex-1">
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition ${
                          isCompleted ? "bg-primary/50 border-violet-500 text-white"
                            : isCurrent && !isRejected ? "bg-primary/50 border-violet-500 text-white"
                            : isRejected ? "bg-red-500 border-red-500 text-white"
                            : "bg-white border-gray-300 text-gray-400"
                        }`}>
                          {isCompleted ? <CheckCircle size={16} /> : currentStepNum}
                        </div>
                        <span className={`text-xs mt-1 font-medium ${isCompleted || isCurrent ? "text-gray-700" : "text-gray-400"}`}>
                          {step}
                        </span>
                      </div>
                      {i < STATUS_STEPS.length - 1 && (
                        <div className={`flex-1 h-0.5 mx-2 mb-5 ${currentStepNum < stepNum ? "bg-primary/50" : "bg-gray-200"}`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {showStatusDropdown && (
        <div className="fixed inset-0 z-40" onClick={() => setShowStatusDropdown(false)} />
      )}
      </div>
    </div>
  );
}
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ArrowRight, Briefcase, Flame, MapPin, IndianRupee, Calendar } from "lucide-react";
import * as JobService from "../../services/JobService";

const locationColors = {
  remote: "bg-blue-50 text-blue-600 border border-blue-100/50",
  hybrid: "bg-amber-50 text-amber-600 border border-amber-100/50",
  onsite: "bg-emerald-50 text-emerald-600 border border-emerald-100/50",
};

function PlacementOppertunities() {
  const navigate = useNavigate();
  const { studentAuth } = useAuth();
  const studentId = studentAuth?.userId;
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await JobService.getAllJobs();
      setJobs(res.data);
    } catch (err) {
      console.error("Error fetching jobs:", err);
    } finally {
      setLoading(false);
    }
  };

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
    return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  if (loading) {
    return <div className="text-slate-500 text-sm py-4">Loading opportunities...</div>;
  }

  return (
    <div className="w-full my-6 font-inter">
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-slate-500 font-medium">Explore and apply for career and placement opportunities</p>
        <button onClick={() => navigate('/student/jobs')} className="text-primary text-sm font-semibold hover:underline flex items-center gap-1 cursor-pointer bg-transparent border-0">
          View all jobs <ArrowRight size={14} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[...jobs]
          .sort((a, b) => {
            const aClosed = a.status === 'Closed' ? 1 : 0;
            const bClosed = b.status === 'Closed' ? 1 : 0;
            if (aClosed !== bClosed) return aClosed - bClosed;
            
            const aApplied = studentId && a.applicants?.some(applicant => String(applicant.studentId) === String(studentId)) ? 1 : 0;
            const bApplied = studentId && b.applicants?.some(applicant => String(applicant.studentId) === String(studentId)) ? 1 : 0;
            return aApplied - bApplied;
          })
          .slice(0, 3)
          .map((job, index) => {
          const isApplied = studentId && job.applicants?.some(a => String(a.studentId) === String(studentId));
          const closing = job.status !== 'Closed' && (job.urgent || isClosingSoon(job.deadline));
          const salaryStr = job.salary
            ? `₹${job.salary} LPA`
            : (job.salaryMin && job.salaryMax
              ? `₹${job.salaryMin}k - ₹${job.salaryMax}k/year`
              : (job.salaryMin ? `₹${job.salaryMin}k/year` : "Not specified"));

          const delayClass = `delay-${(index % 5) * 50}`;

          return (
            <div
              key={job.id}
              onClick={() => navigate(`/student/jobs/${job.id}`)}
              className={`bg-white rounded-[32px] shadow-sm border border-slate-200 p-6 flex flex-col gap-3 hover:shadow-md hover:border-primary/20 hover:bg-slate-50/50 transition-all duration-300 cursor-pointer group h-full bento-animate ${delayClass}`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Briefcase size={18} className="text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-500">{job.company}</p>
                  {closing && (
                    <span className="text-xs text-red-500 font-medium flex items-center gap-1">
                       Closing Soon <Flame size={12} />
                    </span>
                  )}
                </div>
              </div>

              <h3 className="font-semibold text-slate-800 text-base">{job.title}</h3>

              <div className="flex gap-2 flex-wrap">
                <span className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium border ${locationColors[(job.locationType || "remote").toLowerCase()] || locationColors.remote}`}>
                  <MapPin size={11} /> {job.location}
                </span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-medium border border-slate-200/50">
                  {job.experience}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <IndianRupee size={14} className="text-slate-400" />
                {salaryStr}
              </div>

              <div className="flex flex-wrap gap-2">
                {(job.skills || []).map((s) => (
                  <span key={s} className="text-[10px] px-2.5 py-1 bg-primary/5 text-primary border border-primary/10 rounded-full font-semibold">
                    {s}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                <Calendar size={13} /> Deadline: {formatDeadline(job.deadline)}
              </div>

              <div className="flex gap-2 mt-auto pt-2">
                {job.status === 'Closed' ? (
                  <button
                    onClick={(e) => { e.stopPropagation(); navigate(`/student/jobs/${job.id}`); }}
                    className="w-full py-2 rounded-xl bg-red-50 text-red-600 border border-red-200 text-sm font-semibold transition cursor-pointer"
                  >
                    Closed
                  </button>
                ) : isApplied ? (
                  <button
                    onClick={(e) => { e.stopPropagation(); navigate(`/student/jobs/${job.id}`); }}
                    className="w-full py-2 rounded-xl bg-green-50 text-green-600 border border-green-200 text-sm font-semibold transition cursor-pointer"
                  >
                    Already Applied
                  </button>
                ) : (
                  <button
                    onClick={(e) => { e.stopPropagation(); navigate(`/student/jobs/${job.id}`); }}
                    className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold transition cursor-pointer shadow-sm"
                  >
                    View & Apply
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {jobs.length === 0 && (
        <div className="text-center text-slate-500 py-10 bg-white rounded-[32px] border border-slate-200">
          No active placement opportunities right now.
        </div>
      )}
    </div>
  );
}

export default PlacementOppertunities;

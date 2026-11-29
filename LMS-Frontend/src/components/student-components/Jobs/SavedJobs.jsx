import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../common-components/PageHeader";
import { Briefcase, MapPin, IndianRupee, Calendar, Bookmark, BookmarkCheck, Flame, Trash2 } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import * as JobService from "../../../services/JobService";

const locationColors = {
  remote: "bg-blue-100 text-blue-700",
  hybrid: "bg-orange-100 text-orange-700",
  onsite: "bg-green-100 text-green-700",
};

export default function SavedJobs() {
  const navigate = useNavigate();
  const { studentAuth } = useAuth();
  const studentId = studentAuth?.userId;

  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (studentId) {
      fetchSavedJobs();
    }
  }, [studentId]);

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      const res = await JobService.getSavedJobs(studentId);
      const sorted = res.data.sort((a, b) => (a.status === "Closed" ? 1 : 0) - (b.status === "Closed" ? 1 : 0));
      setSavedJobs(sorted);
    } catch (err) {
      console.error("Error fetching saved jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id) => {
    if (!studentId) return;
    try {
      await JobService.unsaveJob(id, studentId);
      setSavedJobs((prev) => prev.filter((j) => j.id !== id));
    } catch (err) {
      console.error("Error removing saved job:", err);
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
        <p className="text-slate-500 animate-pulse text-lg font-medium">Loading saved jobs...</p>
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
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => navigate("/student/jobs")}
            className="px-5 py-2 rounded-lg font-medium text-sm border border-violet-500 text-violet-500 bg-white hover:bg-primary/5 transition"
          >
            Browse Jobs
          </button>
          <button
            onClick={() => navigate("/student/jobs/applied")}
            className="px-5 py-2 rounded-lg font-medium text-sm border border-violet-500 text-violet-500 bg-white hover:bg-primary/5 transition"
          >
            Applied Jobs
          </button>
          <button className="px-5 py-2 rounded-lg font-medium text-sm bg-primary/50 text-white flex items-center gap-2">
            <Bookmark size={14} /> Saved Jobs
            {savedJobs.length > 0 && (
              <span className="bg-white text-violet-500 text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {savedJobs.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {savedJobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="w-16 h-16 bg-violet-100 rounded-full flex items-center justify-center">
            <Bookmark size={28} className="text-violet-400" />
          </div>
          <h2 className="text-lg font-semibold text-gray-700">No saved jobs yet</h2>
          <p className="text-sm text-gray-400">Browse jobs and click the bookmark icon to save them here.</p>
          <button
            onClick={() => navigate("/student/jobs")}
            className="mt-2 px-6 py-2.5 bg-primary/50 hover:bg-primary/90 text-white rounded-lg text-sm font-medium transition"
          >
            Browse Jobs
          </button>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">{savedJobs.length} saved job{savedJobs.length > 1 ? "s" : ""}</p>
          <div className="grid grid-cols-3 gap-5">
            {savedJobs.map((job) => {
              const closing = job.urgent || isClosingSoon(job.deadline);
              const salaryStr = job.salary
                ? `₹${job.salary} LPA`
                : (job.salaryMin && job.salaryMax
                  ? `₹${job.salaryMin}k - ₹${job.salaryMax}k/year`
                  : (job.salaryMin ? `₹${job.salaryMin}k/year` : "Not specified"));

              return (
                <div key={job.id} className="bento-card p-6 flex flex-col gap-3 h-full">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center">
                        <Briefcase size={18} className="text-violet-500" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">{job.company}</p>
                        {closing && (
                          <span className="text-xs text-red-500 font-medium flex items-center gap-1">
                            Closing Soon <Flame size={12} />
                          </span>
                        )}
                      </div>
                    </div>
                    <button onClick={() => handleRemove(job.id)} className="text-gray-400 hover:text-red-400 transition">
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <h3 className="font-bold text-gray-900 text-base">{job.title}</h3>

                  <div className="flex gap-2 flex-wrap">
                    <span className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${locationColors[(job.locationType || "remote").toLowerCase()]}`}>
                      <MapPin size={11} /> {job.location}
                    </span>
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600 font-medium">{job.experience}</span>
                  </div>

                  <div className="flex items-center gap-1 text-sm text-gray-700">
                    <IndianRupee size={14} className="text-gray-400" />{salaryStr}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(job.skills || []).map((s) => (
                      <span key={s} className="text-xs px-2 py-1 bg-primary/5 text-primary rounded-full">{s}</span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar size={13} /> Deadline: {formatDeadline(job.deadline)}
                  </div>

                  <div className="flex gap-2 mt-auto pt-2">
                    <button
                      onClick={() => navigate(`/student/jobs/${job.id}`)}
                      className="flex-1 py-2 rounded-lg bg-primary/50 hover:bg-primary/90 text-white text-sm font-medium transition"
                    >
                      View & Apply
                    </button>
                    <button
                      onClick={() => handleRemove(job.id)}
                      className="w-10 h-9 flex items-center justify-center rounded-lg border border-red-300 hover:bg-red-50 transition"
                    >
                      <BookmarkCheck size={16} className="text-violet-500" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      </div>
    </div>
  );
}
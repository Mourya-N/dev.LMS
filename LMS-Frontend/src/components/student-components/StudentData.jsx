import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getStudentActivityReport } from "../../services/OrgAdminService";
import {
  MdSchool,
  MdTimeline,
  MdEmail,
  MdPhone,
  MdLocationCity,
  MdArrowBack,
  MdGrade,
  MdTimelapse,
  MdLocalActivity,
  MdAssignment,
} from "react-icons/md";

function StudentData() {
  const navigate = useNavigate();
  const { sId } = useParams();

  const [activeTab, setActiveTab] = useState("enrollments");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const res = await getStudentActivityReport(sId);
        setReport(res.data);
      } catch (err) {
        console.error("Error fetching student report:", err);
      } finally {
        setLoading(false);
      }
    };
    if (sId) {
      fetchReport();
    }
  }, [sId]);

  const TabButton = ({ label, value, Icon }) => (
    <button
      onClick={() => setActiveTab(value)}
      className={`flex items-center gap-2 px-5 py-2.5 rounded-full cursor-pointer text-xs font-semibold transition-all duration-300 ${
        activeTab === value
          ? "bg-primary text-white shadow-lg shadow-primary/10"
          : "bg-white text-gray-600 border border-gray-200 hover:border-primary hover:text-primary hover:bg-gray-50"
      }`}
    >
      {Icon && <Icon size={14} />}
      {label}
    </button>
  );

  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-6 w-48 bg-gray-200 rounded" />
        <div className="h-8 w-24 bg-gray-200 rounded" />
        <div className="h-64 bg-gray-100 rounded-2xl border border-gray-200" />
        <div className="flex gap-4 justify-center">
          <div className="h-10 w-28 bg-gray-200 rounded-full" />
          <div className="h-10 w-28 bg-gray-200 rounded-full" />
          <div className="h-10 w-28 bg-gray-200 rounded-full" />
        </div>
        <div className="h-48 bg-gray-100 rounded-xl" />
      </div>
    );
  }

  if (!report) {
    return (
      <div className="p-8 text-center">
        <h3 className="text-lg font-bold text-gray-700">Student not found</h3>
        <button
          onClick={() => navigate("/orgadmin/students")}
          className="mt-4 bg-primary text-white px-4 py-2 rounded-xl text-xs font-semibold"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="py-5 px-4 md:px-8 lg:px-10 w-full min-h-screen flex flex-col font-inter bg-transparent text-[#2D3748] space-y-6">
      
      {/* Back button and title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Student Profile & Learning Analytics</h1>
          <p className="text-[#797979] text-xs mt-1">
            Real-time tracking of course enrollments, module completion progress, and exam metrics.
          </p>
        </div>
        <button
          onClick={() => navigate("/orgadmin/students")}
          className="flex items-center gap-1.5 self-start text-xs font-bold cursor-pointer bg-white border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl hover:border-primary hover:text-primary transition-all duration-300 shadow-sm"
        >
          <MdArrowBack size={15} />
          Go Back
        </button>
      </div>

      {/* Premium Profile Card */}
      <div className="brand-card overflow-hidden relative">
        <div className="h-28 bg-gradient-to-r from-primary via-[#7B3FE4] to-[#6322D2] absolute top-0 left-0 w-full" />
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -mr-12 -mt-12 pointer-events-none" />
        <div className="absolute top-12 left-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl -ml-12 pointer-events-none" />
        
        <div className="relative pt-12 pb-6 px-6 flex flex-col items-center text-center">
          {report.profilePictureUrl ? (
            <img
              src={report.profilePictureUrl}
              alt={report.name}
              className="w-24 h-24 rounded-full border-4 border-white shadow-md object-cover hover:scale-105 transition-transform duration-300 bg-gray-50"
            />
          ) : (
            <div className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-violet-100 text-primary font-bold flex items-center justify-center text-3xl hover:scale-105 transition-transform duration-300">
              {report.name ? report.name.substring(0, 2).toUpperCase() : "ST"}
            </div>
          )}
          
          <h2 className="text-xl font-bold text-gray-900 mt-3">{report.name || "Student"}</h2>
          <p className="text-gray-500 text-xs mt-1 flex items-center gap-1">
            <MdEmail className="text-violet-400" />
            {report.email}
          </p>

          <div className="mt-4 max-w-md text-xs text-gray-600 bg-gray-50 rounded-xl py-2 px-4 italic border border-gray-100">
            "{report.bio || "No bio specified."}"
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mt-6 w-full text-xs max-w-2xl border-t border-gray-100 pt-5">
            <div className="flex items-center gap-2 justify-center bg-gray-50/50 backdrop-blur-md px-3 py-2 rounded-xl border border-gray-100 text-gray-700">
              <MdPhone className="text-violet-500 animate-pulse" />
              <span>{report.mobile || "No phone added"}</span>
            </div>
            <div className="flex items-center gap-2 justify-center bg-gray-50/50 backdrop-blur-md px-3 py-2 rounded-xl border border-gray-100 text-gray-700">
              <MdLocationCity className="text-violet-500" />
              <span>{report.collegeName || "N/A"}</span>
            </div>
            <div className="flex items-center gap-2 justify-center bg-gray-50/50 backdrop-blur-md px-3 py-2 rounded-xl border border-gray-100 text-gray-700">
              <span className="font-semibold text-xxs px-2.5 py-1 rounded-full bg-primary/5 text-primary border border-primary/10">
                Joined: {report.joinedDate}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap mb-6 justify-center border-b border-gray-200/50 pb-3">
        <TabButton label="Enrollments" value="enrollments" Icon={MdSchool} />
        <TabButton label="Activity" value="activity" Icon={MdTimeline} />
        <TabButton label="Exams & Attempts" value="exams" Icon={MdAssignment} />
      </div>

      {/* Tab Content */}
      <div className="mt-4">
        {activeTab === "enrollments" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-purple-100/50 pb-3 mb-4">
              <div className="flex items-center">
                <div className="w-1.5 h-6 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                  Course Enrollments
                  <span className="text-gray-400 text-xs font-normal">
                    ({report.enrollments?.length ?? 0} total)
                  </span>
                </h3>
              </div>
            </div>

            {(!report.enrollments || report.enrollments.length === 0) ? (
              <div className="brand-card text-center text-gray-500 py-16">
                No active course enrollments found.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {report.enrollments.map((course, i) => (
                  <div
                    key={i}
                    className="brand-card brand-card-hover p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-bold text-sm text-gray-800 leading-tight">
                          {course.courseName}
                        </h4>
                        <span className="text-[10px] font-bold text-primary bg-primary/5 px-2 py-0.5 rounded-full shrink-0 border border-primary/10">
                          {course.progressPercentage}% Complete
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 mt-1.5">
                        Enrolled on {new Date(course.enrolledDate).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    </div>

                    <div className="mt-5">
                      <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-primary to-[var(--primary)] h-2 rounded-full transition-all duration-500"
                          style={{ width: `${course.progressPercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "activity" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-purple-100/50 pb-3 mb-4">
              <div className="flex items-center">
                <div className="w-1.5 h-6 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                <h3 className="font-bold text-gray-900 text-base">
                  Learning Activity Overview
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="brand-card p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/5 text-primary flex items-center justify-center shrink-0 border border-primary/10">
                  <MdTimelapse size={24} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Time Spent</p>
                  <span className="text-xl font-bold text-gray-800">{report.activity?.timeSpent || 0} mins</span>
                </div>
              </div>

              <div className="brand-card p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-green-50 text-green-500 flex items-center justify-center shrink-0 border border-green-100">
                  <MdLocalActivity size={24} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">XP Earned</p>
                  <span className="text-xl font-bold text-gray-800">{report.activity?.xpEarned || 0} pts</span>
                </div>
              </div>

              <div className="brand-card p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center shrink-0 border border-blue-100">
                  <MdLocalActivity size={24} />
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Daily Avg Time</p>
                  <span className="text-xl font-bold text-gray-800">{report.activity?.dailyAverageTime || 0} mins</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "exams" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-purple-100/50 pb-3 mb-4">
              <div className="flex items-center">
                <div className="w-1.5 h-6 rounded-full bg-gradient-to-b from-primary to-[var(--primary)] mr-2" />
                <h3 className="font-bold text-gray-900 text-base">
                  Exam Attempts & Outcomes
                </h3>
              </div>
            </div>

            {(!report.exams || report.exams.length === 0) ? (
              <div className="brand-card text-center text-gray-500 py-16">
                No exam attempts found for this user.
              </div>
            ) : (
              <div className="brand-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="brand-table">
                    <thead>
                      <tr className="brand-table-header">
                        <th className="px-6 py-4 text-left font-semibold">Exam Title</th>
                        <th className="px-6 py-4 text-left font-semibold">Exam Type</th>
                        <th className="px-6 py-4 text-left font-semibold">Score</th>
                        <th className="px-6 py-4 text-right font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.exams.map((exam, idx) => (
                        <tr key={idx} className="brand-table-row">
                          <td className="px-6 py-4 font-semibold text-gray-900">{exam.examTitle}</td>
                          <td className="px-6 py-4 text-gray-600">{exam.examType}</td>
                          <td className="px-6 py-4 font-bold text-gray-800">
                            {exam.score !== null ? `${exam.score} pts` : "N/A"}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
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
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentData;

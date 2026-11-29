import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Search, ArrowLeft, Users, Wifi, WifiOff, Filter,
  UserMinus, Loader2, BookOpen, AlertCircle
} from "lucide-react";
import { toast } from "react-toastify";
import { getCourseStudents, unenrollStudent, getCourseById } from "../../services/OrgAdminService";
import SearchableSelect from "../common-components/SearchableSelect";

const ModeTag = ({ mode }) => {
  const isOnline = mode?.toUpperCase() === "ONLINE";
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
      isOnline
        ? "bg-blue-50 text-blue-700 border border-blue-200"
        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
    }`}>
      {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
      {isOnline ? "Online" : "Offline"}
    </span>
  );
};

const StatusBadge = ({ status }) => {
  const colors = {
    APPROVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
    DROPPED: "bg-red-50 text-red-600 border-red-200",
  };
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${colors[status] || "bg-slate-50 text-slate-600 border-slate-200"}`}>
      {status || "Unknown"}
    </span>
  );
};

function CourseStudents() {
  const { cId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unenrollingId, setUnenrollingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [modeFilter, setModeFilter] = useState("ALL");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [courseRes, studentsRes] = await Promise.all([
          getCourseById(cId),
          getCourseStudents(cId),
        ]);
        setCourse(courseRes.data);
        setStudents(studentsRes.data || []);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load course students");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [cId]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesSearch =
        !searchTerm ||
        s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesMode =
        modeFilter === "ALL" ||
        (s.learningMode?.toUpperCase() === modeFilter);
      return matchesSearch && matchesMode;
    });
  }, [students, searchTerm, modeFilter]);

  const handleUnenroll = async (student) => {
    const ok = window.confirm(
      `Are you sure you want to unenroll "${student.name}" from this course?`
    );
    if (!ok) return;
    setUnenrollingId(student.userId);
    try {
      await unenrollStudent(cId, student.userId);
      setStudents((prev) => prev.filter((s) => s.userId !== student.userId));
      toast.success(`${student.name} has been unenrolled.`);
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to unenroll student");
    } finally {
      setUnenrollingId(null);
    }
  };

  const onlineCount = students.filter((s) => s.learningMode?.toUpperCase() === "ONLINE").length;
  const offlineCount = students.filter((s) => s.learningMode?.toUpperCase() === "OFFLINE").length;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-3">
        <Loader2 className="w-10 h-10 text-violet-500 animate-spin" />
        <p className="text-slate-500 text-sm font-semibold">Loading students…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-violet-50/20 to-indigo-50/10 p-6 max-w-[1440px] mx-auto">

      {/* Back */}
      <button
        onClick={() => navigate(`/orgadmin/courses/${cId}`)}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-primary mb-6 transition group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Course
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-200">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Enrolled Students</h1>
              <p className="text-xs text-slate-500 font-medium truncate max-w-sm">
                {course?.title || "Course"}
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-100 rounded-2xl px-4 py-2.5 shadow-sm">
            <Users className="w-4 h-4 text-violet-500" />
            <span className="text-sm font-bold text-slate-800">{students.length}</span>
            <span className="text-xs text-slate-500 font-semibold">Total</span>
          </div>
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-2xl px-4 py-2.5">
            <Wifi className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-bold text-blue-700">{onlineCount}</span>
            <span className="text-xs text-blue-500 font-semibold">Online</span>
          </div>
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-2xl px-4 py-2.5">
            <WifiOff className="w-4 h-4 text-emerald-500" />
            <span className="text-sm font-bold text-emerald-700">{offlineCount}</span>
            <span className="text-xs text-emerald-500 font-semibold">Offline</span>
          </div>
        </div>
      </div>

      {/* Search + Filter bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by name or email…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition shadow-sm"
          />
        </div>

        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <SearchableSelect
            value={modeFilter}
            onChange={setModeFilter}
            placeholder="All Modes"
            options={[
              { value: "ALL", label: "All Modes" },
              { value: "ONLINE", label: "Online Only" },
              { value: "OFFLINE", label: "Offline Only" }
            ]}
          />
        </div>
      </div>

      {/* Table / List */}
      {filteredStudents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <AlertCircle className="w-12 h-12 mb-3 text-slate-300" />
          <p className="font-bold text-slate-500">No students found</p>
          <p className="text-sm mt-1">
            {students.length === 0
              ? "No students are enrolled in this course yet."
              : "Try adjusting your search or filter."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[1fr_1.5fr_1fr_1fr_1fr_auto] gap-4 px-6 py-3.5 bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            <span>Name</span>
            <span>Email</span>
            <span>Mobile</span>
            <span>Mode</span>
            <span>Status / Date</span>
            <span>Action</span>
          </div>

          {/* Rows */}
          <div className="divide-y divide-slate-50">
            {filteredStudents.map((student, idx) => (
              <div
                key={student.userId}
                className="grid grid-cols-[1fr_1.5fr_1fr_1fr_1fr_auto] gap-4 items-center px-6 py-4 hover:bg-slate-50/50 transition group"
              >
                {/* Name + Avatar */}
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center text-sm font-bold text-white shadow-sm"
                    style={{
                      background: `hsl(${(student.userId * 47) % 360}, 60%, 55%)`,
                    }}
                  >
                    {student.name?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                  <span className="text-sm font-bold text-slate-800 truncate">
                    {student.name || "—"}
                  </span>
                </div>

                {/* Email */}
                <span className="text-sm text-slate-600 truncate font-medium">
                  {student.email || "—"}
                </span>

                {/* Mobile */}
                <span className="text-sm text-slate-500 font-medium">
                  {student.mobile || "—"}
                </span>

                {/* Mode */}
                <div>
                  <ModeTag mode={student.learningMode} />
                </div>

                {/* Status + Date */}
                <div className="flex flex-col gap-0.5">
                  <StatusBadge status={student.enrollmentStatus} />
                  {student.enrolledDate && (
                    <span className="text-[10px] text-slate-400 font-medium">
                      {new Date(student.enrolledDate).toLocaleDateString("en-IN", {
                        day: "2-digit", month: "short", year: "numeric",
                      })}
                    </span>
                  )}
                </div>

                {/* Unenroll */}
                <button
                  onClick={() => handleUnenroll(student)}
                  disabled={unenrollingId === student.userId}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed group-hover:shadow-sm"
                  title="Unenroll student"
                >
                  {unenrollingId === student.userId ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UserMinus className="w-3.5 h-3.5" />
                  )}
                  Unenroll
                </button>
              </div>
            ))}
          </div>

          {/* Footer count */}
          <div className="px-6 py-3 border-t border-slate-50 bg-slate-50/50 text-xs text-slate-400 font-semibold">
            Showing {filteredStudents.length} of {students.length} students
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseStudents;

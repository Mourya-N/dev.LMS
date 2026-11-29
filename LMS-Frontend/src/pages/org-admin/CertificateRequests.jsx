import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getAllCourses,
  getAllStudents,
  getPendingCertificates,
  approveCertificate,
} from "../../services/OrgAdminService";
import {
  Award,
  ArrowLeft,
  Loader2,
  Search,
  ChevronDown,
  BookOpen,
  CheckCircle2,
  Clock,
  RefreshCw,
  User,
  Mail,
} from "lucide-react";
import { toast } from "react-toastify";

function CertificateRequests() {
  const navigate = useNavigate();
  const { auth } = useAuth();
  const orgId = auth?.organizationId;

  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [approvingId, setApprovingId] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("all");
  const [courseOptions, setCourseOptions] = useState([]);
  const [isCourseDropOpen, setIsCourseDropOpen] = useState(false);
  const dropRef = useRef(null);

  const loadData = async () => {
    if (!orgId) return;
    try {
      setLoading(true);
      const [coursesRes, pendingRes, studentsRes] = await Promise.all([
        getAllCourses(orgId),
        getPendingCertificates(),
        getAllStudents(),
      ]);

      const allCourses = Array.isArray(coursesRes?.data)
        ? coursesRes.data.filter((c) => !c.isDeleted)
        : [];
      setCourseOptions(allCourses);

      const pendingCerts = Array.isArray(pendingRes?.data) ? pendingRes.data : [];

      const studentsList =
        studentsRes?.data?.data ??
        studentsRes?.data?.content ??
        (Array.isArray(studentsRes?.data) ? studentsRes.data : []);

      const studentMap = studentsList.reduce((acc, s) => {
        acc[s.id] = s;
        return acc;
      }, {});

      const orgCourseIds = new Set(allCourses.map((c) => String(c.id)));
      const matched = pendingCerts
        .filter((cert) => orgCourseIds.has(String(cert.courseId)))
        .map((cert) => {
          const course = allCourses.find((c) => String(c.id) === String(cert.courseId));
          const student = studentMap[cert.userId];
          return {
            certId: cert.id,
            userId: cert.userId,
            courseId: cert.courseId,
            course,
            studentName: student?.name ?? "Student #" + cert.userId,
            studentEmail: student?.email ?? "N/A",
            requestedAt: cert.issueDate ?? cert.createdAt ?? null,
          };
        });

      setRequests(matched);
    } catch (err) {
      console.error("Error loading certificate requests:", err);
      toast.error("Failed to load certificate requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [orgId]);

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setIsCourseDropOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleApprove = async (req) => {
    try {
      setApprovingId(req.certId);
      await approveCertificate(req.certId);
      toast.success("Certificate approved and sent to " + req.studentName + "! 🎓");
      setRequests((prev) => prev.filter((r) => r.certId !== req.certId));
    } catch (err) {
      console.error("Approve error:", err);
      toast.error("Failed to approve certificate");
    } finally {
      setApprovingId(null);
    }
  };

  const filtered = requests.filter((req) => {
    const matchSearch =
      req.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.studentEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.course?.title ?? "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchCourse =
      selectedCourseId === "all" || String(req.courseId) === String(selectedCourseId);
    return matchSearch && matchCourse;
  });

  const selectedCourseLabel =
    selectedCourseId === "all"
      ? "All Courses"
      : courseOptions.find((c) => String(c.id) === String(selectedCourseId))?.title ?? "Filter by course";

  return (
    <div className="py-6 px-4 md:px-8 max-w-[1200px] mx-auto font-inter text-gray-800 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate("/orgadmin/certificates")}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary mb-5 transition group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to Certificates
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-violet-100 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Certificate Requests</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Review and approve pending certificate requests from students
              </p>
            </div>
          </div>
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-primary border border-gray-200 hover:border-violet-300 px-3 py-2 rounded-xl transition self-start sm:self-auto cursor-pointer bg-white shadow-sm"
          >
            <RefreshCw className={"w-3.5 h-3.5 " + (loading ? "animate-spin" : "")} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats bar */}
      {!loading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Total Pending</p>
            <p className="text-3xl font-bold text-primary mt-1">{requests.length}</p>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Courses Involved</p>
            <p className="text-3xl font-bold text-gray-800 mt-1">
              {new Set(requests.map((r) => r.courseId)).size}
            </p>
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm col-span-2 sm:col-span-1">
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Showing</p>
            <p className="text-3xl font-bold text-gray-800 mt-1">{filtered.length}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by student name, email, or course..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-violet-400 focus:ring-1 focus:ring-violet-300 transition bg-white shadow-sm"
          />
        </div>

        <div className="relative" ref={dropRef}>
          <button
            onClick={() => setIsCourseDropOpen((p) => !p)}
            className="flex items-center gap-2 text-sm font-semibold text-gray-600 border border-gray-200 hover:border-violet-300 bg-white px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer min-w-[180px] justify-between"
          >
            <span className="truncate max-w-[160px]">{selectedCourseLabel}</span>
            <ChevronDown className={"w-4 h-4 shrink-0 transition-transform " + (isCourseDropOpen ? "rotate-180" : "")} />
          </button>

          {isCourseDropOpen && (
            <div className="absolute z-30 top-full mt-1.5 left-0 w-72 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
              <div
                onClick={() => { setSelectedCourseId("all"); setIsCourseDropOpen(false); }}
                className={"px-4 py-2.5 text-sm cursor-pointer hover:bg-primary/5 hover:text-primary transition font-semibold " + (selectedCourseId === "all" ? "bg-primary/5 text-primary" : "text-gray-700")}
              >
                All Courses
              </div>
              <div className="max-h-52 overflow-y-auto divide-y divide-gray-50">
                {courseOptions.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => { setSelectedCourseId(String(c.id)); setIsCourseDropOpen(false); }}
                    className={"px-4 py-2.5 text-sm cursor-pointer hover:bg-primary/5 hover:text-primary transition font-medium " + (String(selectedCourseId) === String(c.id) ? "bg-primary/5 text-primary" : "text-gray-600")}
                  >
                    {c.title}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Loader2 className="w-10 h-10 text-violet-500 animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Loading certificate requests...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary/5 flex items-center justify-center">
            <Award className="w-8 h-8 text-violet-300" />
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-700">No pending requests</p>
            <p className="text-sm text-gray-400 mt-1">
              {requests.length === 0
                ? "Students will appear here when they request a certificate."
                : "No results match your current filters."}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((req) => (
            <div
              key={req.certId}
              className="bg-white border border-gray-100 hover:border-primary/20 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col sm:flex-row sm:items-center gap-4"
            >
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-violet-100 to-indigo-100 flex items-center justify-center shrink-0">
                <User className="w-5 h-5 text-violet-500" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <p className="font-bold text-gray-900 text-sm">{req.studentName}</p>
                  <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-100 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    <Clock className="w-2.5 h-2.5" />
                    Pending Approval
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-400 mb-2">
                  <Mail className="w-3 h-3 shrink-0" />
                  <span className="truncate">{req.studentEmail}</span>
                </div>
                <div className="inline-flex items-center gap-1.5 bg-primary/5 text-primary border border-primary/10 text-[11px] font-semibold px-2.5 py-1 rounded-lg">
                  <BookOpen className="w-3 h-3" />
                  {req.course?.title ?? "Unknown Course"}
                </div>
                {req.requestedAt && (
                  <p className="text-[10px] text-gray-400 font-medium mt-2">
                    Requested on {new Date(req.requestedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => navigate("/orgadmin/certificates")}
                  className="text-xs font-semibold text-gray-500 hover:text-primary border border-gray-200 hover:border-violet-300 bg-white px-3 py-2 rounded-xl transition cursor-pointer"
                >
                  View Details
                </button>
                <button
                  onClick={() => handleApprove(req)}
                  disabled={approvingId === req.certId}
                  className="flex items-center gap-1.5 text-xs font-bold text-white bg-primary/90 hover:bg-violet-700 px-4 py-2 rounded-xl shadow-sm transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {approvingId === req.certId ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  Approve & Send
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CertificateRequests;

import React, { useEffect, useMemo, useState } from "react";
import PageHeader from "../common-components/PageHeader";
import SearchableSelect from "../common-components/SearchableSelect";
import { Users } from "lucide-react";
import { Link } from "react-router-dom";
import StudentCard from "./StudentCard";
import {
  deleteStudent,
  getAllStudents,
  registerStudent,
  registerStudentBulk,
  getAllCourses,
} from "../../services/OrgAdminService";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";

function Students() {
  const { auth } = useAuth();
  const orgId = auth?.organizationId;

  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourseFilter, setSelectedCourseFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [isBulk, setIsBulk] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [viewMode, setViewMode] = useState("grid");

  const [csvFile, setCsvFile] = useState(null);
  const [bulkUploading, setBulkUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    mobile: "",
    learningMode: "ONLINE",
  });
  const [bulkLearningMode, setBulkLearningMode] = useState("ONLINE");
  const [registering, setRegistering] = useState(false);

  const [deletingId, setDeletingId] = useState(null);

  // ---- Data ----
  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await getAllStudents();
      // Support both paginated (data.content) and flat (data) shapes
      const list =
        response?.data?.data ??
        response?.data?.content ??
        response?.data ??
        [];
      setStudents(Array.isArray(list) ? list : []);

      // Fetch organization courses
      if (orgId) {
        const coursesRes = await getAllCourses(orgId);
        const coursesList = Array.isArray(coursesRes?.data) ? coursesRes.data : [];
        setCourses(coursesList.filter(c => !c.isDeleted));
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [orgId]);

  // ---- Search debounce ----
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const filteredStudents = useMemo(() => {
    let list = students;

    // Filter by Course/General segregation
    if (selectedCourseFilter === "general") {
      list = list.filter((s) => !s.allowedCourseId);
    } else if (selectedCourseFilter !== "all") {
      list = list.filter((s) => s.allowedCourseId === selectedCourseFilter);
    }

    if (!debouncedSearch) return list;
    const q = debouncedSearch.toLowerCase();
    return list.filter((s) => {
      const name = (s?.name || "").toLowerCase();
      const email = (s?.email || "").toLowerCase();
      return name.includes(q) || email.includes(q);
    });
  }, [students, selectedCourseFilter, debouncedSearch]);

  const courseMap = useMemo(() => {
    return courses.reduce((acc, course) => {
      acc[course.id] = course.title;
      return acc;
    }, {});
  }, [courses]);

  // ---- Form helpers ----
  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      mobile: "",
      learningMode: "ONLINE",
    });
    setBulkLearningMode("ONLINE");
    setCsvFile(null);
    setRegistering(false);
    setBulkUploading(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target || {};
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  // ---- Actions ----
  const handleRegister = async (e) => {
    e.preventDefault();
    if (registering) return;
    try {
      setRegistering(true);
      console.log("Registering student:", formData);
      await registerStudent(formData);
      toast.success("Student registered successfully!");
      closeModal();
      fetchStudents();
    } catch (err) {
      console.error(err);
      const errorMessage = typeof err?.response?.data === 'string'
        ? err.response.data
        : (err?.response?.data?.message || "Error registering student");
      toast.error(errorMessage);
    } finally {
      setRegistering(false);
    }
  };

  const handleBulkRegister = async () => {
    if (!csvFile) {
      toast.info("Please select a CSV file first.");
      return;
    }
    try {
      setBulkUploading(true);
      const response = await registerStudentBulk(csvFile, bulkLearningMode);
      const apiResponse = response?.data;
      const result = apiResponse?.data;

      const successCount = result?.success?.length || 0;
      const failedCount = result?.failed?.length || 0;

      if (failedCount > 0) {
        if (successCount === 0) {
          const sampleReason = result?.failed?.[0]?.reason || "Validation failed";
          toast.error(`All ${failedCount} students failed validation! E.g. ${sampleReason}`);
        } else {
          toast.warn(`Registered ${successCount} students successfully. ${failedCount} failed validation.`);
        }
      } else if (successCount > 0) {
        toast.success(`Successfully registered all ${successCount} students!`);
      } else {
        toast.success("Bulk registration completed successfully!");
      }

      closeModal();
      fetchStudents();
    } catch (error) {
      console.error("Bulk registration failed:", error);
      toast.error(error?.response?.data?.message || "Error during bulk registration");
    } finally {
      setBulkUploading(false);
    }
  };

  const handleDelete = async (sid) => {
    if (!sid) return;
    const ok = window.confirm("Delete this student? This cannot be undone.");
    if (!ok) return;
    try {
      setDeletingId(sid);
      await deleteStudent(sid);
      toast.success("Student deleted successfully");
      fetchStudents();
    } catch (error) {
      console.error("Deletion failed", error);
      toast.error(error?.response?.data?.message || "Error during student deletion");
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCSV = () => {
    if (filteredStudents.length === 0) {
      toast.info("No students to export.");
      return;
    }

    const headers = ["ID", "Name", "Email", "Phone Number", "Course Enrolled", "Status"];
    const rows = filteredStudents.map((s) => [
      s.id,
      s.name || "",
      s.email || "",
      s.phoneNumber || s.mobile || "",
      s.allowedCourseId ? courseMap[s.allowedCourseId] || "Course Enrolled" : "General / Direct",
      s.active ? "Active" : "Inactive",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((r) => r.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `LMS_Students_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV file downloaded successfully!");
  };

  return (
    <div className="py-5 px-4 md:px-8 lg:px-10 w-full min-h-screen flex flex-col font-inter bg-transparent text-[#2D3748]">
      <PageHeader
        title="Students"
        subtitle="Manage all Students in your Organization"
        icon={Users}
        extra={
          <button
            onClick={() => setShowModal(true)}
            className="brand-btn-primary px-5 py-2.5"
          >
            Register Student
          </button>
        }
      />

      {/* ── BENTO STATS STRIP ── */}
      {!loading && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-7">
          <div className="bento-card bento-animate p-4">
            <p className="bento-label mb-2">Total Students</p>
            <p className="bento-stat text-primary">{students.length}</p>
          </div>
          <div className="bento-card bento-animate p-4">
            <p className="bento-label mb-2">Filtered</p>
            <p className="bento-stat">{filteredStudents.length}</p>
          </div>
          <div className="bento-card bento-animate p-4">
            <p className="bento-label mb-2">Online Mode</p>
            <p className="bento-stat text-blue-500">{students.filter(s => s.learningMode !== "OFFLINE").length}</p>
          </div>
          <div className="bento-card bento-animate p-4">
            <p className="bento-label mb-2">Offline Mode</p>
            <p className="bento-stat text-emerald-500">{students.filter(s => s.learningMode === "OFFLINE").length}</p>
          </div>
        </div>
      )}

      {/* ── BENTO FILTER BAR ── */}
      <div className="bento-card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center w-full sm:w-auto">
            <div className="w-full sm:w-72">
              <input
                type="text"
                placeholder="Search by name or email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="brand-input"
              />
            </div>
            
            <div className="w-full sm:w-64">
              <SearchableSelect
                value={selectedCourseFilter}
                onChange={setSelectedCourseFilter}
                placeholder="All Students"
                options={[
                  { value: "all", label: "All Students" },
                  { value: "general", label: "Direct / General Students" },
                  ...courses.map((c) => ({ value: c.id, label: `Enrolled in: ${c.title}` }))
                ]}
              />
            </div>

            <button
              onClick={handleExportCSV}
              className="px-5 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 font-bold border border-emerald-200/50 rounded-xl shadow-sm text-xs cursor-pointer transition-all duration-300 flex items-center gap-1.5 whitespace-nowrap"
            >
              Export List (CSV)
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* View mode toggle */}
            <div className="inline-flex bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white text-primary shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer ${
                  viewMode === "table"
                    ? "bg-white text-primary shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Table
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Loading / Empty states */}
      {loading ? (
        <div className="grid md:grid-cols-12 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={"bento-card animate-pulse bg-gray-50 min-h-[120px] " + (i % 3 === 0 ? "md:col-span-5" : "md:col-span-7")}
            />
          ))}
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="bento-card flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/5 flex items-center justify-center">
            <Users className="w-7 h-7 text-violet-300" />
          </div>
          <div className="text-center">
            <p className="font-bold text-gray-700">No students found{debouncedSearch ? ` for "${debouncedSearch}"` : ""}.</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your filters.</p>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredStudents.map((student) => (
            <div key={student.id} className="bento-animate">
              <StudentCard
                student={student}
                onDelete={handleDelete}
                deleting={deletingId === student.id}
                courseName={student.allowedCourseId ? courseMap[student.allowedCourseId] : null}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="bento-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="brand-table">
              <thead>
                <tr className="brand-table-header">
                  <th className="px-6 py-4 text-left font-semibold">Name</th>
                  <th className="px-6 py-4 text-left font-semibold">Email</th>
                  <th className="px-6 py-4 text-left font-semibold">Phone Number</th>
                  <th className="px-6 py-4 text-left font-semibold">Course Enrolled</th>
                  <th className="px-6 py-4 text-left font-semibold">Mode</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="brand-table-row">
                    <td className="px-6 py-4 font-semibold text-gray-800">{student?.name || "-"}</td>
                    <td className="px-6 py-4 text-gray-600">{student?.email || "-"}</td>
                    <td className="px-6 py-4 text-gray-500">{student?.phoneNumber || student?.mobile || "-"}</td>
                    <td className="px-6 py-4 text-xs font-semibold">
                      {student.allowedCourseId && courseMap[student.allowedCourseId] ? (
                        <span className="text-primary bg-primary/5 px-2.5 py-1 rounded-full border border-primary/10/50">
                          {courseMap[student.allowedCourseId]}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic font-normal">General / Direct</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                        student.learningMode === "OFFLINE"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-blue-50 text-blue-700 border-blue-200"
                      }`}>
                        {student.learningMode === "OFFLINE" ? "🟢 Offline" : "🔵 Online"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <Link to={`/orgadmin/students/${student.id}`}>
                        <button className="text-xs font-bold text-primary hover:text-[var(--primary)] hover:underline">
                          View Activity
                        </button>
                      </Link>
                      <button
                        onClick={() => handleDelete(student.id)}
                        disabled={deletingId === student.id}
                        className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all duration-200 ${deletingId === student.id
                            ? "text-red-400 border-red-100 bg-red-50/20 cursor-not-allowed"
                            : "text-red-600 border-red-200 hover:border-red-300 hover:bg-red-50"
                          }`}
                      >
                        {deletingId === student.id ? "Deleting…" : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={closeModal}
        >
          <div
            className="brand-card p-6 w-[440px] max-w-[92vw] shadow-2xl bg-white relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">
                {isBulk ? "Bulk Student Registration" : "Register New Student"}
              </h3>
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Toggle tabs */}
            <div className="flex bg-primary/5/50 p-1 rounded-xl mb-6">
              <button
                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all duration-300 ${!isBulk ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-gray-700"
                  }`}
                onClick={() => setIsBulk(false)}
                disabled={registering || bulkUploading}
              >
                Single Entry
              </button>
              <button
                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all duration-300 ${isBulk ? "bg-white text-primary shadow-sm" : "text-gray-500 hover:text-gray-700"
                  }`}
                onClick={() => setIsBulk(true)}
                disabled={registering || bulkUploading}
              >
                Bulk Upload (CSV)
              </button>
            </div>

            {!isBulk ? (
              // Single Registration
              <form className="space-y-4" onSubmit={handleRegister}>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    className="brand-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="johndoe@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="brand-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Password</label>
                  <input
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    className="brand-input"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    name="mobile"
                    placeholder="+1 (555) 000-0000"
                    value={formData.mobile}
                    onChange={handleChange}
                    className="brand-input"
                  />
                </div>

                {/* Learning Mode Toggle */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-2">Student Access Mode</label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, learningMode: "ONLINE" }))}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all duration-200 ${
                        formData.learningMode === "ONLINE"
                          ? "border-blue-400 bg-blue-50 text-blue-700 shadow-sm"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                      id="mode-online-btn"
                    >
                      🔵 Online
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, learningMode: "OFFLINE" }))}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all duration-200 ${
                        formData.learningMode === "OFFLINE"
                          ? "border-emerald-400 bg-emerald-50 text-emerald-700 shadow-sm"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                      id="mode-offline-btn"
                    >
                      🟢 Offline
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1.5">
                    <strong>Online:</strong> sequential video unlock, assignment lock &nbsp;|&nbsp; <strong>Offline:</strong> all content open
                  </p>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={registering}
                    className="brand-btn-secondary px-4 py-2 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={registering}
                    className="brand-btn-primary px-5 py-2 text-xs"
                  >
                    {registering ? "Registering…" : "Register Student"}
                  </button>
                </div>
              </form>
            ) : (
              // Bulk Registration
              <div className="space-y-4">
                <div className="border border-dashed border-primary/20 rounded-xl p-6 text-center bg-primary/5/10 hover:bg-primary/5/20 transition-all duration-300">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="csv-file-upload"
                  />
                  <label htmlFor="csv-file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                    <span className="text-sm font-semibold text-primary">Click to upload CSV</span>
                    <span className="text-xs text-gray-400">
                      {csvFile ? csvFile.name : "or drag and drop your file here"}
                    </span>
                  </label>
                </div>

                {/* Default Access Mode Selector for Bulk */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-2">Default Batch Access Mode</label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setBulkLearningMode("ONLINE")}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all duration-200 ${
                        bulkLearningMode === "ONLINE"
                          ? "border-blue-400 bg-blue-50 text-blue-700 shadow-sm"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      🔵 Online
                    </button>
                    <button
                      type="button"
                      onClick={() => setBulkLearningMode("OFFLINE")}
                      className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 text-xs font-semibold transition-all duration-200 ${
                        bulkLearningMode === "OFFLINE"
                          ? "border-emerald-400 bg-emerald-50 text-emerald-700 shadow-sm"
                          : "border-gray-200 text-gray-500 hover:border-gray-300"
                      }`}
                    >
                      🟢 Offline
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1.5">
                    <strong>Online:</strong> sequential video lock, assignment lock &nbsp;|&nbsp; <strong>Offline:</strong> all content open
                  </p>
                </div>

                <p className="text-[11px] text-gray-400 bg-gray-50 p-2.5 rounded-lg border border-gray-100 leading-relaxed">
                  Required CSV columns: <code className="font-semibold text-primary">name</code>, <code className="font-semibold text-primary">email</code>, <code className="font-semibold text-primary">password</code>, <code className="font-semibold text-primary">mobile</code> (or <code className="font-semibold text-primary">phoneNumber</code>)
                  <br />
                  Optional: <code className="font-semibold text-primary">learningMode</code> — <code>ONLINE</code> or <code>OFFLINE</code> (defaults to <strong>ONLINE</strong> if omitted)
                  <br />
                  <span className="text-amber-600 font-semibold block mt-1">
                    * Mobile numbers must start with '+' and include country code (e.g. +919876543210).
                  </span>
                </p>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 mt-6">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={bulkUploading}
                    className="brand-btn-secondary px-4 py-2 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleBulkRegister}
                    disabled={!csvFile || bulkUploading}
                    className={`brand-btn-primary px-5 py-2 text-xs ${!csvFile || bulkUploading ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                  >
                    {bulkUploading ? "Uploading…" : "Upload & Register"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Students;

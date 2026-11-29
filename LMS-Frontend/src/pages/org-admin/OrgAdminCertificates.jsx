import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  getAllCourses,
  getCourseEnrollments,
  getAllStudents,
  getCourseCertificates,
  issueCertificate,
  approveCertificate,
  EditCourse,
  getCertificateEligibility,
  unissueCertificate,
  getPendingCertificates,
} from "../../services/OrgAdminService";
import { getProgressByUserAndCourse } from "../../services/StudentService";
import { Award, Upload, Users, CheckCircle2, AlertCircle, Clock, Loader2, ArrowLeft, RefreshCw, Eye, Search, BookOpen } from "lucide-react";
import { toast } from "react-toastify";
import axiosInstance from "../../utils/axiosInstance";
import PageHeader from "../../components/common-components/PageHeader";

function OrgAdminCertificates() {
  const { auth } = useAuth();
  const orgId = auth?.organizationId;
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Selected course for certificate management
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [courseCerts, setCourseCerts] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [uploadingTemplate, setUploadingTemplate] = useState(false);

  // Search, Selection & View Template States
  const [searchQuery, setSearchQuery] = useState("");
  const [courseSearchQuery, setCourseSearchQuery] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [isViewTemplateOpen, setIsViewTemplateOpen] = useState(false);

  // Requests Modal States
  const [isRequestsModalOpen, setIsRequestsModalOpen] = useState(false);
  const [requestsList, setRequestsList] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  // Load courses in organization
  const fetchCoursesList = async () => {
    if (!orgId) return;
    try {
      setLoading(true);
      const res = await getAllCourses(orgId);
      const list = Array.isArray(res?.data) ? res.data : [];
      setCourses(list.filter(c => !c.isDeleted));
    } catch (err) {
      console.error("Error loading courses:", err);
      toast.error("Failed to load organization courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoursesList();
  }, [orgId]);

  const fetchRequestsData = async () => {
    try {
      setLoadingRequests(true);
      const [pendingRes, studentsRes] = await Promise.all([
        getPendingCertificates(),
        getAllStudents()
      ]);

      const pendingCerts = Array.isArray(pendingRes?.data) ? pendingRes.data : [];
      
      const studentsList =
        studentsRes?.data?.data ??
        studentsRes?.data?.content ??
        (Array.isArray(studentsRes?.data) ? studentsRes.data : []);

      const studentMap = studentsList.reduce((acc, s) => {
        acc[s.id] = s;
        return acc;
      }, {});

      const matchedRequests = pendingCerts.map((cert) => {
        const course = courses.find((c) => String(c.id) === String(cert.courseId));
        if (!course) return null; // Course belongs to a different organization

        const student = studentMap[cert.userId];
        return {
          id: cert.id,
          userId: cert.userId,
          course: course,
          studentName: student ? student.name : `Student ID ${cert.userId}`,
          studentEmail: student ? student.email : "N/A"
        };
      }).filter(Boolean);

      setRequestsList(matchedRequests);
    } catch (err) {
      console.error("Error fetching pending requests:", err);
      toast.error("Failed to load certificate requests");
    } finally {
      setLoadingRequests(false);
    }
  };

  useEffect(() => {
    if (isRequestsModalOpen) {
      fetchRequestsData();
    }
  }, [isRequestsModalOpen, courses]);

  const handleGoToStudentRequest = async (course, studentEmail) => {
    setIsRequestsModalOpen(false);
    await loadCourseStudents(course);
    setSearchQuery(studentEmail);
  };

  // Load student enrollment, progress, and certificates for the selected course
  const loadCourseStudents = async (course) => {
    setSelectedCourse(course);
    setLoadingStudents(true);
    setSearchQuery("");
    setSelectedUserIds([]);
    try {
      // 1. Get enrolled students
      const enrollRes = await getCourseEnrollments(course.id);
      const enrollments = Array.isArray(enrollRes?.data) ? enrollRes.data : [];
      const approvedEnrollments = enrollments.filter(e => (e.status || "").toUpperCase() === "APPROVED");

      // 2. Get all organization students (to resolve names/emails)
      const studentsRes = await getAllStudents();
      const studentsList =
        studentsRes?.data?.data ??
        studentsRes?.data?.content ??
        (Array.isArray(studentsRes?.data) ? studentsRes.data : []);
      
      const studentMap = studentsList.reduce((acc, s) => {
        acc[s.id] = s;
        return acc;
      }, {});

      // 3. Get course certificates
      const certsRes = await getCourseCertificates(course.id);
      const certsList = Array.isArray(certsRes?.data) ? certsRes.data : [];
      const certMap = certsList.reduce((acc, cert) => {
        acc[cert.userId] = cert;
        return acc;
      }, {});

      // 4. Fetch progress and build merged students list
      const mergedList = await Promise.all(
        approvedEnrollments.map(async (e) => {
          const profile = studentMap[e.userId] ?? { name: `User ${e.userId}`, email: "N/A" };
          let progressPercent = 0;
          try {
            const progRes = await getProgressByUserAndCourse(e.userId, course.id);
            const progArr = Array.isArray(progRes?.data) ? progRes.data : [];
            progressPercent = progArr[0]?.percentageCompleted ?? 0;
          } catch (err) {
            console.error("Error loading progress for student:", e.userId, err);
          }

          let eligibility = { eligible: false, videosCompleted: false, assignmentsCompleted: false, examsCompleted: false };
          try {
            const eligRes = await getCertificateEligibility(e.userId, course.id);
            eligibility = eligRes?.data ?? eligibility;
          } catch (err) {
            console.error("Error loading eligibility for student:", e.userId, err);
          }

          const certificate = certMap[e.userId] ?? null;

          return {
            userId: e.userId,
            name: profile.name,
            email: profile.email,
            progress: progressPercent,
            certificate,
            eligibility,
          };
        })
      );

      setStudents(mergedList);
      setCourseCerts(certsList);
    } catch (err) {
      console.error("Error loading course students:", err);
      toast.error("Failed to load enrolled students list");
    } finally {
      setLoadingStudents(false);
    }
  };

  // Upload certificate template flow
  const handleTemplateUpload = async (file, course) => {
    if (!file) return;
    try {
      setUploadingTemplate(true);
      toast.info("Uploading certificate template...");

      // 1. Fetch Cloudinary signature from backend
      const sigRes = await axiosInstance.post(
        `/storage/cloudinary/signature?resourceType=image`
      );
      const signatureData = sigRes.data;

      // 2. Upload directly to Cloudinary
      const formDataUpload = new FormData();
      formDataUpload.append("file", file);
      formDataUpload.append("api_key", signatureData.apiKey);
      formDataUpload.append("timestamp", signatureData.timestamp);
      formDataUpload.append("signature", signatureData.signature);
      formDataUpload.append("folder", signatureData.folder);

      const uploadRes = await fetch(signatureData.uploadUrl, {
        method: "POST",
        body: formDataUpload,
      });

      if (!uploadRes.ok) {
        throw new Error("Cloudinary upload failed");
      }

      const uploadData = await uploadRes.json();
      const secureUrl = uploadData.secure_url;

      // 3. Save metadata in storage service
      await axiosInstance.post("/storage/cloudinary/complete", {
        fileName: file.name,
        publicId: uploadData.public_id,
        secureUrl: secureUrl,
        mediaType: "IMAGE",
        courseId: course.id,
        fileSize: file.size,
      });

      // 4. Update Course in course-service
      const payload = {
        ...course,
        tags: course.tags ?? [],
        certificateSampleUrl: secureUrl,
      };

      await EditCourse(course.id, payload);
      toast.success("Certificate template updated successfully!");

      // Update local state
      setCourses(prev =>
        prev.map(c => (c.id === course.id ? { ...c, certificateSampleUrl: secureUrl } : c))
      );
      if (selectedCourse && selectedCourse.id === course.id) {
        setSelectedCourse(prev => ({ ...prev, certificateSampleUrl: secureUrl }));
      }
    } catch (err) {
      console.error("Upload template error:", err);
      toast.error("Upload failed: " + err.message);
    } finally {
      setUploadingTemplate(false);
    }
  };

  // Approve a pending certificate
  const handleApprove = async (certId) => {
    try {
      await approveCertificate(certId);
      toast.success("Certificate approved and released!");
      if (selectedCourse) {
        await loadCourseStudents(selectedCourse);
      }
    } catch (err) {
      console.error("Approve certificate error:", err);
      toast.error("Failed to approve certificate");
    }
  };

  // Manually issue and approve a certificate
  const handleIssue = async (student) => {
    if (!student.eligibility?.eligible) {
      const confirmBypass = window.confirm(
        `Warning: ${student.name} has not completed the required videos, assignments, or exams for this course.\n\nAre you sure you want to bypass requirements and issue the certificate anyway?`
      );
      if (!confirmBypass) return;
    }
    try {
      toast.info(`Issuing certificate for ${student.name}...`);
      await issueCertificate(student.userId, selectedCourse.id, true);
      toast.success("Certificate issued and sent successfully!");
      if (selectedCourse) {
        await loadCourseStudents(selectedCourse);
      }
    } catch (err) {
      console.error("Issue certificate error:", err);
      toast.error("Failed to issue certificate");
    }
  };

  // Bulk issue certificates to selected students
  const handleBulkIssue = async () => {
    if (selectedUserIds.length === 0) return;

    const selectedStudents = students.filter((s) => selectedUserIds.includes(s.userId));
    const ineligibleStudents = selectedStudents.filter((s) => !s.eligibility?.eligible);

    if (ineligibleStudents.length > 0) {
      const confirmBypass = window.confirm(
        `Warning: ${ineligibleStudents.length} of the selected student(s) have not completed the required videos, assignments, or exams.\n\nAre you sure you want to bypass requirements and issue certificates to all selected students?`
      );
      if (!confirmBypass) return;
    } else {
      const confirmIssue = window.confirm(
        `Are you sure you want to issue certificates to the ${selectedUserIds.length} selected student(s)?`
      );
      if (!confirmIssue) return;
    }

    setLoadingStudents(true);
    try {
      toast.info(`Issuing ${selectedUserIds.length} certificate(s)...`);
      await Promise.all(
        selectedUserIds.map((userId) => issueCertificate(userId, selectedCourse.id, true))
      );
      toast.success(`Successfully issued ${selectedUserIds.length} certificate(s)!`);
      setSelectedUserIds([]);
      if (selectedCourse) {
        await loadCourseStudents(selectedCourse);
      }
    } catch (err) {
      console.error("Bulk issue certificate error:", err);
      toast.error("Failed to issue certificates. Some certificates may not have been issued.");
      if (selectedCourse) {
        await loadCourseStudents(selectedCourse);
      }
    } finally {
      setLoadingStudents(false);
    }
  };

  // Manually unissue a certificate
  const handleUnissue = async (student) => {
    if (!window.confirm(`Are you sure you want to unissue the certificate for ${student.name}? The student will no longer be able to see or access it.`)) {
      return;
    }
    try {
      toast.info(`Unissuing certificate for ${student.name}...`);
      await unissueCertificate(student.userId, selectedCourse.id);
      toast.success("Certificate unissued successfully!");
      if (selectedCourse) {
        await loadCourseStudents(selectedCourse);
      }
    } catch (err) {
      console.error("Unissue certificate error:", err);
      toast.error("Failed to unissue certificate");
    }
  };

  // Search & selection logic helpers
  const filteredStudents = students.filter((student) =>
    (student.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (student.email || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectableStudents = filteredStudents.filter((s) => !s.certificate);
  const isAllSelected =
    selectableStudents.length > 0 &&
    selectableStudents.every((s) => selectedUserIds.includes(s.userId));

  const handleToggleSelect = (userId) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      const selectableIds = selectableStudents.map((s) => s.userId);
      setSelectedUserIds((prev) => prev.filter((id) => !selectableIds.includes(id)));
    } else {
      const selectableIds = selectableStudents.map((s) => s.userId);
      setSelectedUserIds((prev) => Array.from(new Set([...prev, ...selectableIds])));
    }
  };

  return (
    <div className="py-6 px-4 md:px-8 max-w-[1440px] mx-auto font-inter text-gray-800 min-h-screen">
      {/* Page Header */}
      <PageHeader
        title="Certificate Command Center"
        subtitle="Set course certificate templates and issue certificates to enrolled students."
        icon={Award}
        extra={
          !selectedCourse && (
            <button
              onClick={() => navigate("/orgadmin/certificates/requests")}
              className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-sm transition cursor-pointer shadow-sm border-0"
            >
              <Clock size={16} /> Requests
            </button>
          )
        }
      />

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      ) : !selectedCourse ? (
        /* Course List View */
        <>
          <div className="mb-6 max-w-md relative mt-4">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search courses by name..."
              value={courseSearchQuery}
              onChange={(e) => setCourseSearchQuery(e.target.value)}
              className="brand-input pl-10 text-xs"
            />
          </div>

          {courses.filter((c) => (c.title || "").toLowerCase().includes(courseSearchQuery.toLowerCase())).length === 0 ? (
            <div className="rounded-[32px] border border-slate-200 bg-white text-center py-20 flex flex-col items-center justify-center p-6 shadow-sm">
              <BookOpen size={48} className="text-slate-300 mb-3" />
              <h3 className="font-bold text-slate-800 text-lg">No Courses Found</h3>
              <p className="text-slate-400 text-sm mt-1 max-w-sm leading-relaxed">
                No courses match your current search query. Try typing another course name.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses
                .filter((course) => (course.title || "").toLowerCase().includes(courseSearchQuery.toLowerCase()))
                .map((course) => {
                  return (
                    <div
                      key={course.id}
                      className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-350 flex flex-col justify-between group relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
                      <div>
                        <div className="relative aspect-[16/10] bg-slate-50 border border-slate-100 rounded-2xl overflow-hidden mb-4 flex items-center justify-center">
                          {course.thumbnailUrl ? (
                            <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
                          ) : (
                            <Award className="w-10 h-10 text-slate-300" />
                          )}
                          {course.certificateSampleUrl && (
                            <span className="absolute top-2.5 right-2.5 bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">
                              Template Set
                            </span>
                          )}
                        </div>

                        <h3 className="font-bold text-base text-slate-800 line-clamp-1">{course.title}</h3>
                        <p className="text-[11px] text-slate-400 font-bold mt-0.5">{course.subtitle || "LMS Course"}</p>

                        {/* Template status */}
                        <div className="mt-4 p-3 bg-slate-50 border border-slate-100 rounded-2xl flex items-center gap-3">
                          <div className="text-[10px] text-slate-500 flex-1 font-semibold truncate">
                            {course.certificateSampleUrl ? (
                              <span className="truncate block">Template Image Active</span>
                            ) : (
                              <span className="text-amber-600 block">⚠️ No custom template image</span>
                            )}
                          </div>
                          
                          {/* File upload input */}
                          <label className="cursor-pointer bg-white border border-slate-205 hover:border-primary text-[10px] font-bold text-slate-600 hover:text-primary px-2.5 py-1.5 rounded-xl flex items-center gap-1 transition shadow-sm shrink-0">
                            <Upload size={12} /> Upload
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files?.[0]) {
                                  handleTemplateUpload(e.target.files[0], course);
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-slate-100">
                        <button
                          onClick={() => loadCourseStudents(course)}
                          className="w-full py-2.5 bg-primary hover:bg-[#8349E0] text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer border-0 shadow-sm"
                        >
                          <Users size={14} /> Manage Certificates
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </>
      ) : (
        /* Students Certificate Status View */
        <div className="bento-card p-6">
          {/* Back to courses */}
          <button
            onClick={() => {
              setSelectedCourse(null);
              fetchCoursesList();
            }}
            className="mb-6 text-sm font-semibold text-gray-500 hover:text-gray-700 flex items-center gap-1.5 transition cursor-pointer"
          >
            <ArrowLeft size={16} /> Back to Courses
          </button>

          {/* Selected Course Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gray-100 pb-6 mb-6 gap-4">
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Managing Certificates for:</span>
              <h2 className="text-2xl font-bold text-gray-900 mt-1">{selectedCourse.title}</h2>
              <p className="text-xs text-gray-500 mt-0.5">{selectedCourse.subtitle}</p>
            </div>
            
            {/* Quick Upload Template inside page */}
            <div className="flex items-center gap-3">
              {selectedCourse.certificateSampleUrl && (
                <button
                  onClick={() => setIsViewTemplateOpen(true)}
                  className="bg-white border border-gray-200 hover:border-primary hover:text-primary text-xs font-semibold text-gray-600 px-4 py-2 rounded-xl flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                  title="View current certificate template"
                >
                  <Eye size={14} /> View Template
                </button>
              )}
              {uploadingTemplate ? (
                <Loader2 className="w-5 h-5 text-primary animate-spin" />
              ) : (
                <label className="cursor-pointer bg-white border border-gray-200 hover:border-primary hover:text-primary text-xs font-semibold text-gray-600 px-4 py-2 rounded-xl flex items-center gap-1.5 transition shadow-sm">
                  <Upload size={14} /> Update Template Image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        handleTemplateUpload(e.target.files[0], selectedCourse);
                      }
                    }}
                  />
                </label>
              )}
              <button
                onClick={() => loadCourseStudents(selectedCourse)}
                className="p-2 border border-gray-200 hover:border-gray-300 text-gray-500 rounded-xl shadow-sm transition cursor-pointer"
                title="Refresh student status"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          {loadingStudents ? (
            <div className="flex justify-center items-center py-16">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-lg font-semibold text-gray-700">No Students Enrolled</p>
              <p className="text-sm mt-1 text-gray-400">There are no approved student enrollments for this course yet.</p>
            </div>
          ) : (
            <>
              {/* Search Bar & Bulk Actions */}
              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 mb-6">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search students by name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 text-sm border border-gray-250 rounded-xl focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition"
                  />
                </div>
                {selectedUserIds.length > 0 && (
                  <button
                    onClick={handleBulkIssue}
                    className="px-4 py-2.5 bg-primary hover:bg-primary/90 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                  >
                    <Award size={14} />
                    Issue Certificate to Selected ({selectedUserIds.length})
                  </button>
                )}
              </div>

              {filteredStudents.length === 0 ? (
                <div className="text-center py-16 text-gray-500 border border-gray-100 rounded-2xl bg-gray-50/20">
                  <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-base font-semibold text-gray-700">No matching students found</p>
                  <p className="text-xs text-gray-400 mt-1">Try adjusting your search query.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 text-xs text-gray-400 font-bold uppercase tracking-wider">
                        <th className="py-3 px-4 w-12 text-center">
                          <input
                            type="checkbox"
                            checked={isAllSelected}
                            onChange={handleToggleSelectAll}
                            disabled={selectableStudents.length === 0}
                            className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer"
                          />
                        </th>
                        <th className="py-3 px-4">Student</th>
                        <th className="py-3 px-4">Requirements Checklist</th>
                        <th className="py-3 px-4">Certificate Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((student) => {
                        const hasCert = !!student.certificate;
                        const isApproved = hasCert && student.certificate.approvedByAdmin;
                        const isPending = hasCert && !student.certificate.approvedByAdmin;

                        return (
                          <tr key={student.userId} className="border-b border-gray-50 hover:bg-gray-50/50 transition">
                            {/* Checkbox Column */}
                            <td className="py-4 px-4 w-12 text-center">
                              {!hasCert ? (
                                <input
                                  type="checkbox"
                                  checked={selectedUserIds.includes(student.userId)}
                                  onChange={() => handleToggleSelect(student.userId)}
                                  className="w-4 h-4 rounded text-primary focus:ring-primary cursor-pointer"
                                />
                              ) : (
                                <input
                                  type="checkbox"
                                  disabled
                                  className="w-4 h-4 rounded opacity-20 cursor-not-allowed"
                                  title="Certificate already issued"
                                />
                              )}
                            </td>
                            {/* Student Details */}
                            <td className="py-4 px-4">
                              <div className="font-semibold text-gray-900 text-sm">{student.name}</div>
                              <div className="text-xs text-gray-400">{student.email}</div>
                            </td>

                        {/* Progress / Eligibility Checklist */}
                        <td className="py-4 px-4">
                          <div className="flex flex-col gap-2 max-w-[240px]">
                            {/* Videos Progress */}
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-500 font-medium">Videos:</span>
                              <div className="flex items-center gap-2 flex-1 justify-end ml-4">
                                <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full transition-all duration-300 ${
                                      student.progress === 100 ? "bg-emerald-500" : "bg-primary"
                                    }`}
                                    style={{ width: `${student.progress}%` }}
                                  />
                                </div>
                                <span className="font-semibold text-gray-700 min-w-[32px] text-right">
                                  {student.progress}%
                                </span>
                              </div>
                            </div>
                            
                            {/* Assignments Status */}
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-500 font-medium">Assignments:</span>
                              {student.eligibility?.assignmentsCompleted ? (
                                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                  <CheckCircle2 size={10} /> Complete
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-red-500 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                  <AlertCircle size={10} /> Incomplete
                                </span>
                              )}
                            </div>

                            {/* Exams Status */}
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-gray-500 font-medium">Exams:</span>
                              {student.eligibility?.examsCompleted ? (
                                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                  <CheckCircle2 size={10} /> Passed
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-red-500 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                                  <AlertCircle size={10} /> Pending
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Status badge */}
                        <td className="py-4 px-4 text-xs font-medium">
                          {isApproved ? (
                            <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full flex items-center gap-1.5 w-fit">
                              <CheckCircle2 size={12} /> Issued
                            </span>
                          ) : isPending ? (
                            <span className="text-amber-700 bg-amber-50 border border-amber-100 px-3 py-1 rounded-full flex items-center gap-1.5 w-fit animate-pulse">
                              <Clock size={12} /> Pending Release
                            </span>
                          ) : (
                            <span className="text-gray-500 bg-gray-50 border border-gray-150 px-3 py-1 rounded-full flex items-center gap-1.5 w-fit">
                              <AlertCircle size={12} /> Not Issued
                            </span>
                          )}
                        </td>

                        {/* Action buttons */}
                        <td className="py-4 px-4 text-right">
                          {isApproved ? (
                            <div className="flex flex-col items-end gap-1.5">
                              <div className="text-xs text-gray-400 font-medium italic">
                                Sent on {new Date(student.certificate.issueDate).toLocaleDateString()}
                              </div>
                              <button
                                onClick={() => handleUnissue(student)}
                                className="text-[10px] font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 px-2 py-1 rounded transition cursor-pointer"
                              >
                                Unissue Certificate
                              </button>
                            </div>
                          ) : isPending ? (
                            <button
                              onClick={() => handleApprove(student.certificate.id)}
                              className="text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 px-4 py-2 rounded-lg shadow-sm transition cursor-pointer"
                            >
                              Approve & Send
                            </button>
                          ) : (
                            <button
                              onClick={() => handleIssue(student)}
                              className="text-xs font-bold text-white px-4 py-2 rounded-lg shadow-sm transition bg-primary hover:bg-primary/90 cursor-pointer"
                              title="Issue certificate"
                            >
                              Issue Certificate
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* View Certificate Template Modal */}
      {isViewTemplateOpen && selectedCourse?.certificateSampleUrl && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900">Certificate Template Preview</h3>
              <button
                onClick={() => setIsViewTemplateOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-xl leading-none bg-transparent border-0 cursor-pointer focus:outline-none"
              >
                ✕
              </button>
            </div>
            <div className="aspect-[16/10] bg-gray-50 border border-gray-200 rounded-xl overflow-hidden shadow-inner flex items-center justify-center">
              <img
                src={selectedCourse.certificateSampleUrl}
                alt="Certificate Template"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <a
                href={selectedCourse.certificateSampleUrl}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 border border-gray-200 hover:border-gray-300 text-gray-700 rounded-xl font-semibold text-xs transition flex items-center gap-1.5 shadow-sm"
              >
                Open in New Tab
              </a>
              <button
                onClick={() => setIsViewTemplateOpen(false)}
                className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-xs transition cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Certificate Requests Modal */}
      {isRequestsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl relative flex flex-col max-h-[85vh]">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Clock className="text-primary" size={20} /> Pending Release Requests
              </h3>
              <button
                onClick={() => setIsRequestsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-xl leading-none bg-transparent border-0 cursor-pointer focus:outline-none"
              >
                ✕
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-1">
              {loadingRequests ? (
                <div className="flex justify-center items-center py-10">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                </div>
              ) : requestsList.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                  <Award className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="font-semibold text-gray-600">No requests found</p>
                  <p className="text-xs text-gray-400 mt-1">Students will appear here when they request a certificate.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {requestsList.map((req) => (
                    <div
                      key={req.id}
                      onClick={() => handleGoToStudentRequest(req.course, req.studentEmail)}
                      className="p-4 border border-gray-150 hover:border-purple-200 bg-white hover:bg-purple-50/20 rounded-xl cursor-pointer transition flex justify-between items-center group"
                    >
                      <div className="min-w-0 flex-1 pr-3">
                        <p className="font-bold text-sm text-gray-900 group-hover:text-primary transition-colors truncate">
                          {req.studentName}
                        </p>
                        <p className="text-xs text-gray-500 truncate mt-0.5">{req.studentEmail}</p>
                        <span className="inline-flex items-center gap-1.5 mt-2 bg-purple-50 text-primary text-[10px] font-semibold px-2 py-0.5 rounded border border-purple-100/50">
                          <BookOpen size={10} /> {req.course.title}
                        </span>
                      </div>
                      
                      <button className="text-xs font-semibold text-primary group-hover:text-purple-700 bg-purple-50 group-hover:bg-purple-100 border border-purple-100 group-hover:border-purple-200 px-3 py-1.5 rounded-lg shrink-0 transition flex items-center gap-1 cursor-pointer">
                        Go to Details →
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 border-t border-gray-100 pt-4 flex justify-end">
              <button
                onClick={() => setIsRequestsModalOpen(false)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl font-semibold text-xs transition cursor-pointer bg-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
      )}
    </div>
  );
}

export default OrgAdminCertificates;

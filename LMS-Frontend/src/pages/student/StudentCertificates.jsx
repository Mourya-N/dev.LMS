import React, { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import {
  getUserCertificates,
  getCertificateProgress,
  getCertificateFileContent,
  getActiveCoursesById,
  getCourseById,
  getProgressByUserAndCourse,
} from "../../services/StudentService";
import { Award, ShieldAlert, BookOpen, Clock, Download, Eye, X, Loader2, Sparkles, Share2, Copy, Check, Linkedin, Twitter, MessageSquare } from "lucide-react";
import { toast } from "react-toastify";
import PageHeader from "../../components/common-components/PageHeader";
import { toBlob } from "html-to-image";

function StudentCertificates() {
  const { studentAuth } = useAuth();
  const userId = studentAuth?.userId;

  const [activeTab, setActiveTab] = useState("all");
  const [courses, setCourses] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requestingId, setRequestingId] = useState(null);

  // Modal State
  const [selectedCert, setSelectedCert] = useState(null);
  const [certContent, setCertContent] = useState(null);
  const [loadingContent, setLoadingContent] = useState(false);
  const [shareCert, setShareCert] = useState(null);
  const [copied, setCopied] = useState(false);
  const [sharingLoader, setSharingLoader] = useState(false);

  const fetchData = async () => {
    if (!userId) return;
    try {
      setLoading(true);

      // 1. Fetch user certificates
      const certsRes = await getUserCertificates(userId);
      const certsList = Array.isArray(certsRes?.data) ? certsRes.data : [];
      setCertificates(certsList);

      // 2. Fetch active enrollments
      const enrollRes = await getActiveCoursesById(userId);
      const approvedEnrollments = (enrollRes?.data ?? []).filter(
        (e) => (e.status || "").toUpperCase() === "APPROVED"
      );

      // 3. Fetch course details and progress for each enrollment
      const courseDetailsList = await Promise.all(
        approvedEnrollments.map(async (e) => {
          try {
            const courseRes = await getCourseById(e.courseId);
            const courseData = courseRes?.data;
            if (!courseData || courseData.isDeleted) return null;

            const progressRes = await getProgressByUserAndCourse(userId, e.courseId);
            const progressArr = Array.isArray(progressRes?.data) ? progressRes.data : [];
            const progressObj = progressArr[0] ?? { percentageCompleted: 0 };

            return {
              ...courseData,
              progress: progressObj,
            };
          } catch (err) {
            console.error("Error loading course/progress:", e.courseId, err);
            return null;
          }
        })
      );

      setCourses(courseDetailsList.filter(Boolean));
    } catch (err) {
      console.error("Error fetching certificate dashboard data:", err);
      toast.error("Failed to load certificates data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [userId]);

  const handleRequestCertificate = async (courseId) => {
    try {
      setRequestingId(courseId);
      // Calls progress-service which requests certificate-service to generate
      await getCertificateProgress(userId, courseId);
      toast.success("Certificate request submitted successfully!");
      // Reload details
      await fetchData();
    } catch (err) {
      console.error("Request certificate error:", err);
      toast.info("Certificate is being processed. Reload to check status.");
      await fetchData();
    } finally {
      setRequestingId(null);
    }
  };

  const handleViewCertificate = async (cert, certificateSampleUrl) => {
    setSelectedCert({ ...cert, certificateSampleUrl });
    setLoadingContent(true);
    setCertContent(null);
    try {
      const res = await getCertificateFileContent(cert.url);
      const text = typeof res?.data === "string" ? res.data : "";
      
      // Parse content from plain text certificate
      const nameMatch = text.match(/Awarded to:\s*(.*)/i);
      const courseMatch = text.match(/For completing:\s*(.*)/i);
      const collegeMatch = text.match(/from\s*(.*)/i);
      const dateMatch = text.match(/Date:\s*(.*)/i);

      setCertContent({
        studentName: nameMatch ? nameMatch[1].trim() : studentAuth?.name,
        courseName: courseMatch ? courseMatch[1].trim() : "",
        collegeName: collegeMatch ? collegeMatch[1].trim() : "",
        issueDate: dateMatch ? dateMatch[1].trim() : cert.issueDate || "",
      });
    } catch (err) {
      console.error("Failed to load certificate content", err);
      toast.error("Failed to render certificate layout");
    } finally {
      setLoadingContent(false);
    }
  };

  const handleShareClick = async (cert, course) => {
    setShareCert({ cert, course });
    setLoadingContent(true);
    setCertContent(null);
    setCopied(false);
    try {
      const res = await getCertificateFileContent(cert.url);
      const text = typeof res?.data === "string" ? res.data : "";
      
      // Parse content from plain text certificate
      const nameMatch = text.match(/Awarded to:\s*(.*)/i);
      const courseMatch = text.match(/For completing:\s*(.*)/i);
      const collegeMatch = text.match(/from\s*(.*)/i);
      const dateMatch = text.match(/Date:\s*(.*)/i);

      setCertContent({
        studentName: nameMatch ? nameMatch[1].trim() : studentAuth?.name,
        courseName: courseMatch ? courseMatch[1].trim() : course.title,
        collegeName: collegeMatch ? collegeMatch[1].trim() : "",
        issueDate: dateMatch ? dateMatch[1].trim() : cert.issueDate || "",
      });
    } catch (err) {
      console.error("Failed to load certificate content for share", err);
      setCertContent({
        studentName: studentAuth?.name || "Student",
        courseName: course.title,
        collegeName: "",
        issueDate: cert.issueDate || "",
      });
    } finally {
      setLoadingContent(false);
    }
  };

  const handleShareCertificateImage = async () => {
    const node = document.getElementById("share-certificate-target");
    if (!node) {
      toast.error("Could not find certificate preview element.");
      return;
    }
    
    setSharingLoader(true);
    try {
      const blob = await toBlob(node, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      
      const file = new File([blob], `${shareCert.course.title.replace(/\s+/g, "_")}_Certificate.png`, {
        type: "image/png"
      });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${shareCert.course.title} Certificate`,
          text: `I am proud to share that I have completed the course "${shareCert.course.title}" and received my verified certificate of completion!`,
        });
        toast.success("Shared successfully!");
      } else {
        // Fallback: copy to clipboard
        try {
          await navigator.clipboard.write([
            new ClipboardItem({
              [file.type]: blob
            })
          ]);
          toast.success("Certificate image copied to clipboard! You can paste it directly into LinkedIn, WhatsApp, X, or other platforms.");
        } catch (clipErr) {
          console.error("Clipboard image copy failed", clipErr);
          // Fallback to download
          const link = document.createElement("a");
          link.href = URL.createObjectURL(blob);
          link.download = `${shareCert.course.title.replace(/\s+/g, "_")}_Certificate.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          toast.info("Native sharing is not supported by your browser. The certificate image has been downloaded instead.");
        }
      }
    } catch (error) {
      console.error("Error generating certificate image", error);
      toast.error("Failed to generate certificate image.");
    } finally {
      setSharingLoader(false);
    }
  };

  const handleCopyImageToClipboard = async () => {
    const node = document.getElementById("share-certificate-target");
    if (!node) return;
    
    setSharingLoader(true);
    try {
      const blob = await toBlob(node, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob
        })
      ]);
      setCopied(true);
      toast.success("Certificate image copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy image to clipboard", error);
      toast.error("Failed to copy image. Downloading PNG instead...");
      await handleDownloadCertificateImage();
    } finally {
      setSharingLoader(false);
    }
  };

  const handleDownloadCertificateImage = async () => {
    const node = document.getElementById("share-certificate-target");
    if (!node) return;

    setSharingLoader(true);
    try {
      const blob = await toBlob(node, {
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${shareCert.course.title.replace(/\s+/g, "_")}_Certificate.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Certificate image downloaded successfully!");
    } catch (error) {
      console.error("Failed to download image", error);
      toast.error("Failed to download certificate image.");
    } finally {
      setSharingLoader(false);
    }
  };

  const handleDownloadPdf = async (certId, courseTitle) => {
    try {
      toast.info("Downloading certificate...");
      const response = await axiosInstance.get(`/certificates/${certId}/download`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.download = `${courseTitle.replace(/\s+/g, "_")}_Certificate.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(link.href);
      toast.success("Certificate PDF downloaded successfully!");
    } catch (error) {
      console.error("Failed to download PDF", error);
      toast.error("Failed to download certificate PDF.");
    }
  };

  // Organize Courses
  const certMap = certificates.reduce((acc, cert) => {
    acc[cert.courseId] = cert;
    return acc;
  }, {});

  const earnedCerts = courses.filter((c) => {
    const cert = certMap[c.id];
    return cert && cert.approvedByAdmin;
  });

  const pendingCerts = courses.filter((c) => {
    const cert = certMap[c.id];
    return cert && !cert.approvedByAdmin;
  });

  const inProgressCerts = courses.filter((c) => {
    const cert = certMap[c.id];
    return !cert || !cert.approvedByAdmin;
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50/60 font-inter text-gray-800">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        {/* Page Header */}
      <PageHeader
        title="Certificates"
        subtitle="Track, request, and print your course completion certificates."
        icon={Award}
      />

      {/* Tabs */}
      <div className="flex flex-wrap bg-white/85 backdrop-blur-md border border-slate-200 p-1.5 rounded-[20px] mb-8 gap-1.5 max-w-max shadow-sm bento-animate delay-50">
        <button
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-300 cursor-pointer ${
            activeTab === "all"
              ? "bg-primary text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
          onClick={() => setActiveTab("all")}
        >
          All Courses ({courses.length})
        </button>
        <button
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-300 cursor-pointer ${
            activeTab === "earned"
              ? "bg-primary text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
          onClick={() => setActiveTab("earned")}
        >
          Earned ({earnedCerts.length})
        </button>
        <button
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-300 cursor-pointer ${
            activeTab === "pending"
              ? "bg-primary text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
          onClick={() => setActiveTab("pending")}
        >
          Pending Release ({pendingCerts.length})
        </button>
        <button
          className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-300 cursor-pointer ${
            activeTab === "progress"
              ? "bg-primary text-white shadow-sm"
              : "text-slate-500 hover:text-slate-800"
          }`}
          onClick={() => setActiveTab("progress")}
        >
          In Progress ({inProgressCerts.length})
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-16">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      ) : (
        <div>
          {/* Tab 0: All Courses */}
          {activeTab === "all" && (
            courses.length === 0 ? (
              <div className="bg-white border border-gray-150 rounded-2xl p-12 text-center text-gray-500">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-lg font-semibold text-gray-700">No Courses Registered</p>
                <p className="text-sm mt-1 text-gray-400">Enroll in courses to track and request certificates here!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course) => {
                  const cert = certMap[course.id];
                  const hasGenerated = !!cert;
                  const isApproved = cert && cert.approvedByAdmin;
                  const percent = course.progress?.percentageCompleted ?? 0;

                  return (
                    <div
                      key={course.id}
                      className="bento-card bento-animate delay-100 p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-start mb-4">
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                            isApproved 
                              ? "bg-purple-50 text-primary" 
                              : hasGenerated 
                                ? "bg-amber-50 text-amber-500" 
                                : "bg-blue-50 text-blue-500"
                          }`}>
                            {isApproved ? <Award className="w-6 h-6" /> : hasGenerated ? <Clock className="w-6 h-6" /> : <BookOpen className="w-6 h-6" />}
                          </div>
                          
                          {isApproved ? (
                            <span className="bg-emerald-50 text-emerald-600 font-semibold px-2 py-0.5 rounded-full text-[10px] border border-emerald-100">
                              Released
                            </span>
                          ) : hasGenerated ? (
                            <span className="text-amber-600 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full font-semibold text-[10px] animate-pulse">
                              Pending Release
                            </span>
                          ) : (
                            <span className="text-gray-500 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded-full font-medium text-[10px]">
                              Not Requested
                            </span>
                          )}
                        </div>

                        <h3 className="font-bold text-lg text-gray-900 line-clamp-1">
                          {course.title}
                        </h3>
                        <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                          {course.subtitle || "Learn topics step-by-step"}
                        </p>

                        {/* Progress Bar */}
                        <div className="mt-6">
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Progress</span>
                            <span className="font-semibold">{percent}%</span>
                          </div>
                          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-primary to-blue-500 transition-all duration-500"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-6 border-t border-gray-100 pt-4 flex gap-2">
                        {isApproved ? (
                          <>
                            <button
                              onClick={() => handleViewCertificate(cert, course.certificateSampleUrl)}
                              className="flex-1 text-[11px] font-semibold py-2 px-2 bg-primary hover:bg-primary/90 text-white rounded-lg flex items-center justify-center gap-1 transition cursor-pointer animate-all duration-300"
                            >
                              <Eye size={13} /> View
                            </button>
                            <button
                              onClick={() => handleDownloadPdf(cert.id, course.title)}
                              className="flex-1 text-[11px] font-semibold py-2 px-2 border border-gray-200 hover:border-primary text-gray-600 hover:text-primary rounded-lg flex items-center justify-center gap-1 transition cursor-pointer animate-all duration-300"
                            >
                              <Download size={13} /> PDF
                            </button>
                            <button
                              onClick={() => handleShareClick(cert, course)}
                              className="flex-1 text-[11px] font-semibold py-2 px-2 border border-primary/30 hover:border-primary bg-purple-50/50 hover:bg-purple-50 text-primary rounded-lg flex items-center justify-center gap-1 transition cursor-pointer animate-all duration-300"
                            >
                              <Share2 size={13} /> Share
                            </button>
                          </>
                        ) : hasGenerated ? (
                          <div className="w-full bg-amber-50 border border-amber-100 text-amber-600 text-center py-2 rounded-lg text-xs font-semibold">
                            Awaiting admin verification
                          </div>
                        ) : (
                          <button
                            onClick={() => handleRequestCertificate(course.id)}
                            disabled={requestingId === course.id}
                            className="w-full text-xs font-semibold py-2 px-3 bg-primary hover:bg-primary/90 text-white rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            {requestingId === course.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              "Request Certificate"
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {/* Tab 1: Earned */}
          {activeTab === "earned" && (
            earnedCerts.length === 0 ? (
              <div className="bg-white border border-gray-150 rounded-2xl p-12 text-center text-gray-500">
                <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-lg font-semibold text-gray-700">No Certificates Earned Yet</p>
                <p className="text-sm mt-1 text-gray-400">Complete 100% of any course and request approval to see it here!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {earnedCerts.map((course) => {
                  const cert = certMap[course.id];
                  return (
                    <div
                      key={course.id}
                      className="bento-card bento-animate delay-150 p-5 relative overflow-hidden group flex flex-col justify-between"
                    >
                      {/* Ribbon background */}
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-violet-100/40 to-transparent pointer-events-none rounded-bl-full group-hover:scale-110 transition-transform duration-500" />
                      
                      <div>
                        <div className="w-12 h-12 rounded-xl bg-purple-50 text-primary flex items-center justify-center mb-4">
                          <Award className="w-6 h-6" />
                        </div>
                        <h3 className="font-bold text-lg text-gray-900 group-hover:text-primary transition-colors line-clamp-1">
                          {course.title}
                        </h3>
                        <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                          {course.subtitle || "Course Completed Successfully"}
                        </p>
                        
                        <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center text-xs text-gray-400">
                          <span>Issued: {cert ? new Date(cert.issueDate).toLocaleDateString() : ""}</span>
                          <span className="bg-emerald-50 text-emerald-600 font-semibold px-2 py-0.5 rounded-full text-[10px]">
                            Verified
                          </span>
                        </div>
                      </div>

                      <div className="mt-6 flex gap-2 w-full">
                        <button
                          onClick={() => handleViewCertificate(cert, course.certificateSampleUrl)}
                          className="flex-1 text-[11px] font-semibold py-2 px-2 bg-primary hover:bg-primary/90 text-white rounded-lg flex items-center justify-center gap-1 transition cursor-pointer animate-all duration-300"
                        >
                          <Eye size={13} /> View
                        </button>
                        <button
                          onClick={() => handleDownloadPdf(cert.id, course.title)}
                          className="flex-1 text-[11px] font-semibold py-2 px-2 border border-gray-200 hover:border-primary text-gray-600 hover:text-primary rounded-lg flex items-center justify-center gap-1 transition cursor-pointer animate-all duration-300"
                        >
                          <Download size={13} /> Download PDF
                        </button>
                        <button
                          onClick={() => handleShareClick(cert, course)}
                          className="flex-1 text-[11px] font-semibold py-2 px-2 border border-primary/30 hover:border-primary bg-purple-50/50 hover:bg-purple-50 text-primary rounded-lg flex items-center justify-center gap-1 transition cursor-pointer animate-all duration-300"
                        >
                          <Share2 size={13} /> Share
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {/* Tab 2: Pending Approval */}
          {activeTab === "pending" && (
            pendingCerts.length === 0 ? (
              <div className="bg-white border border-gray-150 rounded-2xl p-12 text-center text-gray-500">
                <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-lg font-semibold text-gray-700">No Pending Approvals</p>
                <p className="text-sm mt-1 text-gray-400">When you finish a course, click "Request Certificate" to get approved.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pendingCerts.map((course) => {
                  const cert = certMap[course.id];
                  const hasGenerated = !!cert;

                  return (
                    <div
                      key={course.id}
                      className="bento-card bento-animate delay-150 p-5 relative overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center mb-4">
                          <ShieldAlert className="w-6 h-6" />
                        </div>
                        <h3 className="font-bold text-lg text-gray-900 line-clamp-1">
                          {course.title}
                        </h3>
                        <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                          Completed 100% modules.
                        </p>
                        
                        <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
                          <span className="text-gray-400">Progress: 100%</span>
                          {hasGenerated ? (
                            <span className="text-amber-600 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full font-medium text-[10px] animate-pulse flex items-center gap-1">
                              Pending Admin Release
                            </span>
                          ) : (
                            <span className="text-gray-500 bg-gray-50 px-2 py-0.5 rounded-full font-medium text-[10px]">
                              Certificate Not Requested
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-6">
                        {!hasGenerated ? (
                          <button
                            onClick={() => handleRequestCertificate(course.id)}
                            disabled={requestingId === course.id}
                            className="w-full text-xs font-semibold py-2 px-3 bg-amber-500 hover:bg-amber-600 text-white rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            {requestingId === course.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              "Request Certificate"
                            )}
                          </button>
                        ) : (
                          <div className="w-full bg-gray-50 border border-gray-100 text-gray-500 text-center py-2 rounded-lg text-xs font-medium">
                            Awaiting verification from admin
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}

          {/* Tab 3: In Progress */}
          {activeTab === "progress" && (
            inProgressCerts.length === 0 ? (
              <div className="bg-white border border-gray-150 rounded-2xl p-12 text-center text-gray-500">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-lg font-semibold text-gray-700">No Ongoing Courses</p>
                <p className="text-sm mt-1 text-gray-400">Enrol in courses and check your progress here to earn certificates!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {inProgressCerts.map((course) => {
                  const cert = certMap[course.id];
                  const hasGenerated = !!cert;
                  const percent = course.progress?.percentageCompleted ?? 0;
                  return (
                    <div
                      key={course.id}
                      className="bento-card bento-animate delay-150 p-5 flex flex-col justify-between"
                    >
                      <div>
                        <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center mb-4">
                          <BookOpen className="w-6 h-6" />
                        </div>
                        <h3 className="font-bold text-lg text-gray-900 line-clamp-1">
                          {course.title}
                        </h3>
                        <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                          {course.subtitle || "Learn topics step-by-step"}
                        </p>
 
                        {/* Progress Bar */}
                        <div className="mt-6">
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Progress</span>
                            <span className="font-semibold">{percent}%</span>
                          </div>
                          <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-primary to-blue-500 transition-all duration-500"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      </div>
 
                      <div className="mt-6 border-t border-gray-100 pt-4">
                        {hasGenerated ? (
                          <div className="w-full bg-amber-50 border border-amber-100 text-amber-600 text-center py-2 rounded-lg text-xs font-semibold">
                            Awaiting admin verification
                          </div>
                        ) : (
                          <button
                            onClick={() => handleRequestCertificate(course.id)}
                            disabled={requestingId === course.id}
                            className="w-full text-xs font-semibold py-2 px-3 bg-primary hover:bg-primary/90 text-white rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer"
                          >
                            {requestingId === course.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              "Request Certificate"
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          )}
        </div>
      )}

      {/* Premium Printable Certificate Modal */}
      {selectedCert && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden relative border border-purple-100/50 flex flex-col max-h-[90vh]">
            
            {/* Modal Actions Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-150 no-print bg-gray-50/50">
              <span className="font-bold text-gray-900 flex items-center gap-1.5 text-sm">
                <Award className="text-primary w-5 h-5" /> Certificate Preview
              </span>
              <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleDownloadPdf(selectedCert?.id, certContent?.courseName || "Certificate")}
                    className="px-4 py-1.5 text-xs font-semibold bg-primary hover:bg-primary/90 text-white rounded-lg flex items-center gap-1 transition cursor-pointer"
                  >
                    <Download size={14} /> Download PDF
                  </button>
                <button
                  onClick={() => setSelectedCert(null)}
                  className="p-1 text-gray-400 hover:text-gray-600 transition cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Scrollable Container (Printable Area inside) */}
            <div className="p-6 md:p-10 overflow-y-auto flex-1 flex items-center justify-center bg-gray-100">
              {loadingContent ? (
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              ) : certContent ? (
                /* The Certificate Frame */
                <div 
                  id="printable-certificate"
                  className={`relative w-full aspect-[1.414/1] bg-white text-center flex flex-col justify-between shadow-xl max-w-3xl overflow-hidden ${
                    selectedCert.certificateSampleUrl 
                      ? "has-template border-0 p-0" 
                      : "border-[14px] border-double border-amber-600 p-8 md:p-12"
                  }`}
                  style={{
                    backgroundImage: selectedCert.certificateSampleUrl ? `url(${selectedCert.certificateSampleUrl})` : "none",
                    backgroundSize: "cover",
                    backgroundPosition: "center"
                  }}
                >
                  {/* Subtle vector watermark overlays if no template */}
                  {!selectedCert.certificateSampleUrl && (
                    <div className="absolute inset-0 bg-[radial-gradient(#f3e8ff_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none" />
                  )}

                  {selectedCert.certificateSampleUrl ? (
                    <>
                      {/* Overlay text elements on the custom template */}
                      {/* Student Name */}
                      <div className="absolute top-[44%] left-1/2 -translate-x-1/2 w-full text-center">
                        <span className="font-serif italic font-bold text-2xl md:text-4xl text-[#1e3a8a] drop-shadow-sm">
                          {certContent.studentName}
                        </span>
                      </div>

                      {/* Course Name */}
                      <div className="absolute top-[59%] left-1/2 -translate-x-1/2 w-full text-center px-8">
                        <span className="font-sans font-bold text-lg md:text-2xl text-gray-800 tracking-wide uppercase">
                          {certContent.courseName}
                        </span>
                      </div>

                      {/* Date of Issue (aligned over the DATE line on bottom right) */}
                      <div className="absolute bottom-[18%] left-[78%] -translate-x-1/2 text-center">
                        <span className="text-[10px] md:text-xs font-semibold text-gray-800 font-mono">
                          {certContent.issueDate ? new Date(certContent.issueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : ""}
                        </span>
                      </div>

                      {/* Authorized Signature (aligned over the SIGNATURE line on bottom left) */}
                      <div className="absolute bottom-[18%] left-[22%] -translate-x-1/2 text-center">
                        <span className="font-serif italic text-xs md:text-sm text-gray-700 font-bold tracking-wider select-none pointer-events-none">
                          Skyllx LMS
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Top Badge/Logo */}
                      <div className="flex flex-col items-center select-none">
                        <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-full flex items-center justify-center border-4 border-amber-100 shadow-md">
                          <Award className="w-7 h-7 text-white" />
                        </div>
                        <span className="text-[10px] md:text-xs text-amber-800 tracking-[0.25em] font-bold uppercase mt-2">
                          Official Certification
                        </span>
                      </div>

                      {/* Main Declaration */}
                      <div className="my-2 flex-1 flex flex-col justify-center">
                        <h2 className="font-serif font-bold text-2xl md:text-4xl text-gray-900 tracking-wide mb-1">
                          Certificate of Completion
                        </h2>
                        <p className="text-gray-500 italic text-xs md:text-sm font-medium">
                          This certificate is proudly presented to
                        </p>
                        
                        <h3 className="font-serif italic font-bold text-3xl md:text-5xl text-primary py-2 md:py-4 border-b border-amber-300/40 max-w-md mx-auto w-full">
                          {certContent.studentName}
                        </h3>
                        
                        <p className="text-gray-600 text-xs md:text-sm max-w-xl mx-auto leading-relaxed mt-2 md:mt-4">
                          for successfully meeting all academic requirements and completing the course
                        </p>
                        <h4 className="font-sans font-bold text-lg md:text-2xl text-gray-900 tracking-tight mt-1 md:mt-2">
                          {certContent.courseName}
                        </h4>
                        
                        {certContent.collegeName && (
                          <p className="text-gray-500 text-xs mt-1 md:mt-2">
                            issued from <span className="font-semibold text-gray-700">{certContent.collegeName}</span>
                          </p>
                        )}
                      </div>

                      {/* Footer (Signatures & Verification) */}
                      <div className="flex justify-between items-end border-t border-gray-150 pt-4 text-left px-4">
                        <div className="flex flex-col">
                          <span className="text-[10px] md:text-xs font-semibold text-gray-800 font-mono">
                            {certContent.issueDate ? new Date(certContent.issueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : ""}
                          </span>
                          <span className="text-[8px] md:text-[9px] uppercase font-bold text-gray-400 tracking-wider">Date of Issue</span>
                        </div>

                        <div className="flex flex-col items-center">
                          {/* Fake Premium Signature Graphic */}
                          <span className="font-serif italic text-sm md:text-base text-gray-700 font-bold tracking-widest select-none select-none select-none pointer-events-none mb-1">
                            Skyllx LMS
                          </span>
                          <div className="w-24 md:w-32 h-[1px] bg-gray-400" />
                          <span className="text-[8px] md:text-[9px] uppercase font-bold text-gray-400 tracking-wider mt-1">Authorized Seal</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="text-gray-500 text-sm">Failed to load content.</div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Hidden Certificate Target for Image Sharing */}
      {shareCert && certContent && (
        <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }}>
          <div 
            id="share-certificate-target"
            className={`relative flex flex-col justify-between text-center bg-white shadow-none overflow-hidden ${
              shareCert.course.certificateSampleUrl 
                ? "has-template border-0 p-0" 
                : "border-[14px] border-double border-amber-600 p-12"
            }`}
            style={{
              width: "800px",
              height: "566px",
              backgroundImage: shareCert.course.certificateSampleUrl ? `url(${shareCert.course.certificateSampleUrl})` : "none",
              backgroundSize: "cover",
              backgroundPosition: "center"
            }}
          >
            {/* Subtle vector watermark overlays if no template */}
            {!shareCert.course.certificateSampleUrl && (
              <div className="absolute inset-0 bg-[radial-gradient(#f3e8ff_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none" />
            )}

            {shareCert.course.certificateSampleUrl ? (
              <>
                {/* Student Name */}
                <div className="absolute top-[44%] left-1/2 -translate-x-1/2 w-full text-center">
                  <span className="font-serif italic font-bold text-3xl text-[#1e3a8a] drop-shadow-sm">
                    {certContent.studentName}
                  </span>
                </div>

                {/* Course Name */}
                <div className="absolute top-[59%] left-1/2 -translate-x-1/2 w-full text-center px-8">
                  <span className="font-sans font-bold text-xl text-gray-800 tracking-wide uppercase">
                    {certContent.courseName}
                  </span>
                </div>

                {/* Date of Issue */}
                <div className="absolute bottom-[18%] left-[78%] -translate-x-1/2 text-center">
                  <span className="text-xs font-semibold text-gray-800 font-mono">
                    {certContent.issueDate ? new Date(certContent.issueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : ""}
                  </span>
                </div>

                {/* Authorized Signature */}
                <div className="absolute bottom-[18%] left-[22%] -translate-x-1/2 text-center">
                  <span className="font-serif italic text-sm text-gray-700 font-bold tracking-wider select-none pointer-events-none">
                    Skyllx LMS
                  </span>
                </div>
              </>
            ) : (
              <>
                {/* Top Badge/Logo */}
                <div className="flex flex-col items-center select-none">
                  <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-full flex items-center justify-center border-4 border-amber-100 shadow-md">
                    <Award className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-xs text-amber-800 tracking-[0.25em] font-bold uppercase mt-2">
                    Official Certification
                  </span>
                </div>

                {/* Main Declaration */}
                <div className="my-2 flex-1 flex flex-col justify-center">
                  <h2 className="font-serif font-bold text-3xl text-gray-900 tracking-wide mb-1">
                    Certificate of Completion
                  </h2>
                  <p className="text-gray-500 italic text-sm font-medium">
                    This certificate is proudly presented to
                  </p>
                  
                  <h3 className="font-serif italic font-bold text-4xl text-primary py-2 border-b border-amber-300/40 max-w-md mx-auto w-full">
                    {certContent.studentName}
                  </h3>
                  
                  <p className="text-gray-600 text-sm max-w-xl mx-auto leading-relaxed mt-2">
                    for successfully meeting all academic requirements and completing the course
                  </p>
                  <h4 className="font-sans font-bold text-xl text-gray-900 tracking-tight mt-1">
                    {certContent.courseName}
                  </h4>
                  
                  {certContent.collegeName && (
                    <p className="text-gray-500 text-xs mt-1">
                      issued from <span className="font-semibold text-gray-700">{certContent.collegeName}</span>
                    </p>
                  )}
                </div>

                {/* Footer */}
                <div className="flex justify-between items-end border-t border-gray-150 pt-4 text-left px-4">
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-gray-800 font-mono">
                      {certContent.issueDate ? new Date(certContent.issueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : ""}
                    </span>
                    <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider">Date of Issue</span>
                  </div>

                  <div className="flex flex-col items-center">
                    <span className="font-serif italic text-sm text-gray-700 font-bold tracking-widest select-none pointer-events-none mb-1">
                      Skyllx LMS
                    </span>
                    <div className="w-28 h-[1px] bg-gray-400" />
                    <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider mt-1">Authorized Seal</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Share Modal */}
      {shareCert && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden relative border border-purple-100/50 flex flex-col p-6 space-y-5 animate-all duration-300">
            
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Share2 className="text-primary w-5 h-5" /> Share Certificate Image
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Share your completion certificate directly as an image file.
                </p>
              </div>
              <button
                onClick={() => setShareCert(null)}
                className="p-1 text-gray-400 hover:text-gray-600 transition cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Certificate Preview — exact same layout as View modal, scaled to 50% */}
            <div className="relative rounded-xl overflow-hidden shadow-md border border-gray-200 bg-white" style={{ height: "283px" }}>
              <div className="absolute inset-0 flex items-center justify-center">
                {loadingContent ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    <span className="text-xs text-gray-400">Loading certificate...</span>
                  </div>
                ) : certContent ? (
                  <div style={{ width: "400px", height: "283px", position: "relative", overflow: "hidden", flexShrink: 0 }}>
                    <div
                      style={{
                        width: "800px",
                        height: "566px",
                        transform: "scale(0.5)",
                        transformOrigin: "top left",
                        position: "absolute",
                        top: 0,
                        left: 0,
                        backgroundImage: shareCert.course.certificateSampleUrl
                          ? `url(${shareCert.course.certificateSampleUrl})`
                          : "none",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }}
                      className={`flex flex-col justify-between text-center bg-white overflow-hidden select-none pointer-events-none ${
                        shareCert.course.certificateSampleUrl
                          ? "border-0 p-0"
                          : "border-[14px] border-double border-amber-600 p-12"
                      }`}
                    >
                      {!shareCert.course.certificateSampleUrl && (
                        <div className="absolute inset-0 bg-[radial-gradient(#f3e8ff_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none" />
                      )}

                      {shareCert.course.certificateSampleUrl ? (
                        <>
                          <div className="absolute top-[44%] left-1/2 -translate-x-1/2 w-full text-center">
                            <span className="font-serif italic font-bold text-4xl text-[#1e3a8a] drop-shadow-sm">
                              {certContent.studentName}
                            </span>
                          </div>
                          <div className="absolute top-[59%] left-1/2 -translate-x-1/2 w-full text-center px-8">
                            <span className="font-sans font-bold text-2xl text-gray-800 tracking-wide uppercase">
                              {certContent.courseName}
                            </span>
                          </div>
                          <div className="absolute bottom-[18%] left-[78%] -translate-x-1/2 text-center">
                            <span className="text-xs font-semibold text-gray-800 font-mono">
                              {certContent.issueDate ? new Date(certContent.issueDate).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : ""}
                            </span>
                          </div>
                          <div className="absolute bottom-[18%] left-[22%] -translate-x-1/2 text-center">
                            <span className="font-serif italic text-sm text-gray-700 font-bold tracking-wider pointer-events-none">
                              Skyllx LMS
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex flex-col items-center select-none">
                            <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-full flex items-center justify-center border-4 border-amber-100 shadow-md">
                              <Award className="w-7 h-7 text-white" />
                            </div>
                            <span className="text-xs text-amber-800 tracking-[0.25em] font-bold uppercase mt-2">
                              Official Certification
                            </span>
                          </div>
                          <div className="my-2 flex-1 flex flex-col justify-center">
                            <h2 className="font-serif font-bold text-4xl text-gray-900 tracking-wide mb-1">
                              Certificate of Completion
                            </h2>
                            <p className="text-gray-500 italic text-sm font-medium">
                              This certificate is proudly presented to
                            </p>
                            <h3 className="font-serif italic font-bold text-5xl text-primary py-4 border-b border-amber-300/40 max-w-md mx-auto w-full">
                              {certContent.studentName}
                            </h3>
                            <p className="text-gray-600 text-sm max-w-xl mx-auto leading-relaxed mt-4">
                              for successfully meeting all academic requirements and completing the course
                            </p>
                            <h4 className="font-sans font-bold text-2xl text-gray-900 tracking-tight mt-2">
                              {certContent.courseName}
                            </h4>
                            {certContent.collegeName && (
                              <p className="text-gray-500 text-xs mt-2">
                                issued from <span className="font-semibold text-gray-700">{certContent.collegeName}</span>
                              </p>
                            )}
                          </div>
                          <div className="flex justify-between items-end border-t border-gray-150 pt-4 text-left px-4">
                            <div className="flex flex-col">
                              <span className="text-xs font-semibold text-gray-800 font-mono">
                                {certContent.issueDate ? new Date(certContent.issueDate).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : ""}
                              </span>
                              <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider">Date of Issue</span>
                            </div>
                            <div className="flex flex-col items-center">
                              <span className="font-serif italic text-base text-gray-700 font-bold tracking-widest pointer-events-none mb-1">
                                Skyllx LMS
                              </span>
                              <div className="w-32 h-[1px] bg-gray-400" />
                              <span className="text-[9px] uppercase font-bold text-gray-400 tracking-wider mt-1">Authorized Seal</span>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-gray-400">Failed to load preview.</span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleShareCertificateImage}
                disabled={loadingContent || sharingLoader}
                className="w-full py-3 bg-primary hover:bg-primary/90 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                {sharingLoader ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Generating Image...
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4" /> Share Image File
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleCopyImageToClipboard}
                  disabled={loadingContent || sharingLoader}
                  className="py-2.5 border border-gray-250 hover:border-primary hover:bg-purple-50/10 text-gray-700 hover:text-primary rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copied Image
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Image
                    </>
                  )}
                </button>

                <button
                  onClick={handleDownloadCertificateImage}
                  disabled={loadingContent || sharingLoader}
                  className="py-2.5 border border-gray-250 hover:border-primary hover:bg-purple-50/10 text-gray-700 hover:text-primary rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" /> Download PNG
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Global CSS for Certificate Printing */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-certificate, #printable-certificate * {
            visibility: visible;
          }
          #printable-certificate {
            position: fixed;
            left: 0;
            top: 0;
            width: 100vw;
            height: 100vh;
            border: 15px double #d97706 !important;
            padding: 2.5rem !important;
            box-shadow: none !important;
            z-index: 9999;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          #printable-certificate.has-template {
            border: none !important;
            padding: 0 !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
      </div>
    </div>
  );
}

export default StudentCertificates;

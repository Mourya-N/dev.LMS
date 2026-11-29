import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllCourses,
  getAllStudents,
  getAllPayments,
  updatePaymentStatus,
  deletePayment,
  createManualPayment
} from "../../services/OrgAdminService";
import {
  IndianRupee,
  Search,
  Filter,
  Download,
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Loader2,
  User,
  BookOpen,
  Calendar,
  X,
  Printer
} from "lucide-react";
import { toast } from "react-toastify";
import PageHeader from "../../components/common-components/PageHeader";

function OrgAdminPayments() {
  const { auth } = useAuth();
  const orgId = auth?.organizationId;

  const [payments, setPayments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [studentsList, setStudentsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const handlePrint = (payment) => {
    setSelectedInvoice(payment);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [statusTab, setStatusTab] = useState("all"); // all, successful, failed, pending

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalUserId, setModalUserId] = useState("");
  const [modalCourseId, setModalCourseId] = useState("");
  const [modalAmount, setModalAmount] = useState("");
  const [modalMethod, setModalMethod] = useState("MANUAL");
  const [submittingModal, setSubmittingModal] = useState(false);

  // Searchable dropdown states for manual payment modal
  const [isStudentDropdownOpen, setIsStudentDropdownOpen] = useState(false);
  const [studentSearchQuery, setStudentSearchQuery] = useState("");
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const [courseSearchQuery, setCourseSearchQuery] = useState("");

  const closeManualPaymentModal = () => {
    setIsModalOpen(false);
    setModalUserId("");
    setModalCourseId("");
    setModalAmount("");
    setModalMethod("MANUAL");
    setStudentSearchQuery("");
    setCourseSearchQuery("");
    setIsStudentDropdownOpen(false);
    setIsCourseDropdownOpen(false);
  };

  // Report Modal State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportFromDate, setReportFromDate] = useState("");
  const [reportToDate, setReportToDate] = useState("");
  const [reportCourseId, setReportCourseId] = useState("");

  const closeReportModal = () => {
    setIsReportModalOpen(false);
    setReportFromDate("");
    setReportToDate("");
    setReportCourseId("");
  };

  // Timezone and date parsing formatters (IST, UTC+5:30)
  const parseDateToIST = (dateString) => {
    if (!dateString) return null;
    const dateStr = (dateString.endsWith("Z") || dateString.includes("+")) ? dateString : dateString + "Z";
    return new Date(dateStr);
  };

  const formatToISTDate = (dateString) => {
    const date = parseDateToIST(dateString);
    if (!date) return "N/A";
    return date.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });
  };

  const formatToISTTime = (dateString) => {
    const date = parseDateToIST(dateString);
    if (!date) return "";
    return date.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
  };

  const formatToISTString = (dateString) => {
    const date = parseDateToIST(dateString);
    if (!date) return "N/A";
    return date.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  };

  // Fetch initial data
  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch courses for filtering and manual payments
      let coursesData = [];
      if (orgId) {
        const coursesRes = await getAllCourses(orgId);
        coursesData = Array.isArray(coursesRes?.data) ? coursesRes.data : [];
        setCourses(coursesData.filter(c => !c.isDeleted));
      }

      // Fetch students for manual payments dropdown
      const studentsRes = await getAllStudents();
      const sList =
        studentsRes?.data?.data ??
        studentsRes?.data?.content ??
        (Array.isArray(studentsRes?.data) ? studentsRes.data : []);
      setStudentsList(sList);

      // Fetch payments
      const paymentsRes = await getAllPayments();
      const paymentsData = Array.isArray(paymentsRes?.data) ? paymentsRes.data : [];

      // Map dynamic student and course details to payments
      const mappedPayments = paymentsData.map(p => {
        const student = sList.find(s => String(s.id) === String(p.userId));
        const course = coursesData.find(c => String(c.id) === String(p.courseId));
        return {
          ...p,
          studentName: student ? student.name : "N/A",
          studentEmail: student ? student.email : "N/A",
          studentMobile: student ? student.mobile || student.phone : "",
          courseTitle: course ? course.title : "N/A"
        };
      });

      setPayments(mappedPayments);

    } catch (err) {
      console.error("Error loading payments data:", err);
      toast.error("Failed to load payments details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [orgId]);

  // Handle status update
  const handleStatusChange = async (paymentId, newStatus) => {
    try {
      await updatePaymentStatus(paymentId, newStatus);
      toast.success(`Payment status updated to ${newStatus}`);
      // Refresh list
      fetchData();
    } catch (err) {
      console.error("Failed to update status:", err);
      toast.error("Failed to update payment status");
    }
  };

  // Handle delete
  const handleDeletePayment = async (paymentId) => {
    if (!window.confirm("Are you sure you want to delete this payment record? This cannot be undone.")) {
      return;
    }
    try {
      await deletePayment(paymentId);
      toast.success("Payment record deleted successfully");
      setPayments(prev => prev.filter(p => p.id !== paymentId));
    } catch (err) {
      console.error("Failed to delete payment:", err);
      toast.error("Failed to delete payment record");
    }
  };

  // Handle Manual Payment Submission
  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!modalUserId || !modalCourseId || !modalAmount) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setSubmittingModal(true);
      const payload = {
        userId: parseInt(modalUserId, 10),
        courseId: modalCourseId,
        amount: parseFloat(modalAmount),
        paymentMethod: modalMethod
      };

      await createManualPayment(payload);
      toast.success("Manual offline payment recorded successfully!");
      closeManualPaymentModal();

      // Reload data
      fetchData();
    } catch (err) {
      console.error("Failed to record manual payment:", err);
      toast.error("Failed to record manual payment");
    } finally {
      setSubmittingModal(false);
    }
  };

  // Filters logic
  const filteredPayments = payments.filter(payment => {
    // Search filter (name, email, razorpay ID, order ID)
    const matchesSearch =
      (payment.studentName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (payment.studentEmail || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (payment.razorpayPaymentId || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (payment.razorpayOrderId || "").toLowerCase().includes(searchTerm.toLowerCase());

    // Course filter
    const matchesCourse = selectedCourseId === "" || payment.courseId === selectedCourseId;

    // Status Tab filter
    let matchesStatus = true;
    if (statusTab === "successful") {
      matchesStatus = payment.status === "captured" || payment.status === "PAID";
    } else if (statusTab === "failed") {
      matchesStatus = payment.status === "failed" || payment.status === "FAILED";
    } else if (statusTab === "pending") {
      matchesStatus = payment.status === "CREATED" || payment.status === "created";
    }

    return matchesSearch && matchesCourse && matchesStatus;
  });

  // Calculate stats
  const successfulPayments = payments.filter(p => p.status === "captured" || p.status === "PAID");
  const failedPayments = payments.filter(p => p.status === "failed" || p.status === "FAILED");
  const pendingPayments = payments.filter(p => p.status === "CREATED" || p.status === "created");

  const totalRevenue = successfulPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

  // CSV download function
  const downloadCSV = () => {
    // Filter payments based on report modal settings
    const reportFiltered = payments.filter(p => {
      // 1. Course Filter
      const matchesCourse = !reportCourseId || String(p.courseId) === String(reportCourseId);

      // 2. Date Filter
      if (p.createdAt) {
        const pDate = parseDateToIST(p.createdAt);
        if (reportFromDate) {
          const from = new Date(reportFromDate + "T00:00:00");
          if (pDate < from) matchesDate = false;
        }
        if (reportToDate) {
          const to = new Date(reportToDate + "T23:59:59");
          if (pDate > to) matchesDate = false;
        }
      } else {
        if (reportFromDate || reportToDate) matchesDate = false;
      }

      return matchesCourse && matchesDate;
    });

    if (reportFiltered.length === 0) {
      toast.info("No data matches the selected filters");
      return;
    }

    const headers = [
      "Payment ID",
      "Order ID",
      "Transaction ID",
      "Student Name",
      "Student Email",
      "Course/Exam Title",
      "Amount (INR)",
      "Status",
      "Payment Method",
      "Date & Time"
    ];

    const rows = reportFiltered.map(p => [
      p.id,
      p.razorpayOrderId || "N/A",
      p.razorpayPaymentId || "N/A",
      p.studentName || "N/A",
      p.studentEmail || "N/A",
      p.courseTitle || (p.examId ? `Exam (ID: ${p.examId})` : "N/A"),
      p.amount,
      p.status,
      p.paymentMethod || "N/A",
      formatToISTString(p.createdAt)
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `LMS_Payments_Report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV report downloaded successfully!");
    closeReportModal();
  };

  return (
    <div className="py-6 px-4 md:px-8 max-w-[1440px] mx-auto font-inter text-gray-800 min-h-screen">
      {/* Page Header */}
      <PageHeader
        title="Payments Command Center"
        subtitle="Track student enrollment payments, manage transactions, and record offline manual payments."
        icon={IndianRupee}
        extra={
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-sm flex items-center gap-2 transition duration-300 shadow-lg shadow-primary/10 cursor-pointer"
            >
              <Plus size={16} /> Record Manual Payment
            </button>
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="px-4 py-2.5 bg-white border border-gray-200 hover:border-gray-300 text-gray-700 rounded-xl font-semibold text-sm flex items-center gap-2 transition duration-300 shadow-sm cursor-pointer"
            >
              <Download size={16} /> Download Report
            </button>
          </div>
        }
      />

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      ) : (
        <>
          {/* Stats Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Revenue */}
            <div className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-primary/5 rounded-xl text-primary">
                <IndianRupee size={24} />
              </div>
              <div>
                <span className="text-xs text-gray-400 font-semibold block uppercase">Total Revenue</span>
                <span className="text-2xl font-bold text-gray-900">₹{totalRevenue.toLocaleString()}</span>
              </div>
            </div>

            {/* Total Transactions */}
            <div className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                <BookOpen size={24} />
              </div>
              <div>
                <span className="text-xs text-gray-400 font-semibold block uppercase">Total Payments</span>
                <span className="text-2xl font-bold text-gray-900">{payments.length}</span>
              </div>
            </div>

            {/* Successful */}
            <div className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
                <CheckCircle size={24} />
              </div>
              <div>
                <span className="text-xs text-gray-400 font-semibold block uppercase">Successful</span>
                <span className="text-2xl font-bold text-gray-900">{successfulPayments.length}</span>
              </div>
            </div>

            {/* Failed / Pending */}
            <div className="bg-white border border-gray-150 rounded-2xl p-6 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
                <Clock size={24} />
              </div>
              <div>
                <span className="text-xs text-gray-400 font-semibold block uppercase">Pending / Failed</span>
                <span className="text-2xl font-bold text-gray-900">
                  {pendingPayments.length} / {failedPayments.length}
                </span>
              </div>
            </div>
          </div>

          {/* Filters & Control bar */}
          <div className="bg-white border border-gray-150 rounded-2xl p-4 shadow-sm mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
            {/* Status tabs */}
            <div className="flex bg-gray-100/80 p-1 rounded-xl w-full md:w-auto">
              <button
                onClick={() => setStatusTab("all")}
                className={`flex-1 md:flex-initial px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  statusTab === "all" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setStatusTab("successful")}
                className={`flex-1 md:flex-initial px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  statusTab === "successful" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Successful
              </button>
              <button
                onClick={() => setStatusTab("failed")}
                className={`flex-1 md:flex-initial px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  statusTab === "failed" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Failed
              </button>
              <button
                onClick={() => setStatusTab("pending")}
                className={`flex-1 md:flex-initial px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                  statusTab === "pending" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
                }`}
              >
                Pending
              </button>
            </div>

            {/* Inputs */}
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              {/* Search */}
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search student or transaction..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                />
              </div>

              {/* Course Selector */}
              <div className="relative sm:w-56">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl appearance-none focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none cursor-pointer"
                >
                  <option value="">All Courses</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Table Card */}
          <div className="bg-white border border-gray-150 rounded-2xl shadow-sm overflow-hidden">
            {filteredPayments.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                <IndianRupee className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-lg font-semibold text-gray-700">No Payments Found</p>
                <p className="text-sm mt-1 text-gray-400">Try adjusting your search query or filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50 text-xs text-gray-400 font-bold uppercase tracking-wider">
                      <th className="py-3 px-6">Student</th>
                      <th className="py-3 px-6">Payment Object</th>
                      <th className="py-3 px-6">Amount</th>
                      <th className="py-3 px-6">Method / Gateway Details</th>
                      <th className="py-3 px-6">Date</th>
                      <th className="py-3 px-6">Status</th>
                      <th className="py-3 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPayments.map(payment => {
                      const isSuccess = payment.status === "captured" || payment.status === "PAID";
                      const isFailed = payment.status === "failed" || payment.status === "FAILED";
                      const isPending = payment.status === "CREATED" || payment.status === "created";

                      return (
                        <tr key={payment.id} className="border-b border-gray-50 hover:bg-gray-50/30 transition">
                          {/* Student Details */}
                          <td className="py-4 px-6">
                            <div className="font-semibold text-gray-900 text-sm">{payment.studentName}</div>
                            <div className="text-xs text-gray-400">{payment.studentEmail}</div>
                            {payment.studentMobile && (
                              <div className="text-[10px] text-gray-400 font-medium mt-0.5">{payment.studentMobile}</div>
                            )}
                          </td>

                          {/* Payment Object (Course Title or Exam ID) */}
                          <td className="py-4 px-6">
                            <div className="font-medium text-gray-800 text-sm line-clamp-1">
                              {payment.courseTitle || (payment.examId ? `Exam Enrollment` : "N/A")}
                            </div>
                            <span className="text-[10px] bg-gray-100 text-gray-500 font-bold px-1.5 py-0.5 rounded uppercase mt-1 inline-block">
                              {payment.courseId ? `Course ID: ${payment.courseId}` : `Exam ID: ${payment.examId}`}
                            </span>
                          </td>

                          {/* Amount */}
                          <td className="py-4 px-6">
                            <div className="font-bold text-gray-900 text-sm">₹{payment.amount}</div>
                          </td>

                          {/* Gateway details / Payment Method */}
                          <td className="py-4 px-6 text-xs text-gray-500">
                            <div>Method: <span className="font-semibold uppercase">{payment.paymentMethod || "Razorpay"}</span></div>
                            {payment.razorpayPaymentId && (
                              <div className="text-[10px] text-gray-400 mt-0.5 font-mono">TXN: {payment.razorpayPaymentId}</div>
                            )}
                            {payment.razorpayOrderId && (
                              <div className="text-[10px] text-gray-400 font-mono">ORD: {payment.razorpayOrderId}</div>
                            )}
                          </td>

                          {/* Date */}
                          <td className="py-4 px-6 text-xs text-gray-500">
                            <div className="flex items-center gap-1.5">
                              <Calendar size={12} className="text-gray-400" />
                              {formatToISTDate(payment.createdAt)}
                            </div>
                            <div className="text-[10px] text-gray-400 ml-4.5 mt-0.5">
                              {formatToISTTime(payment.createdAt)}
                            </div>
                          </td>

                          {/* Status */}
                          <td className="py-4 px-6">
                            {isSuccess ? (
                              <span className="text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full flex items-center gap-1 w-fit text-xs font-semibold">
                                <CheckCircle size={12} /> Paid
                              </span>
                            ) : isFailed ? (
                              <span className="text-red-700 bg-red-50 border border-red-100 px-3 py-1 rounded-full flex items-center gap-1 w-fit text-xs font-semibold">
                                <XCircle size={12} /> Failed
                              </span>
                            ) : isPending ? (
                              <span className="text-amber-700 bg-amber-50 border border-amber-100 px-3 py-1 rounded-full flex items-center gap-1 w-fit text-xs font-semibold animate-pulse">
                                <Clock size={12} /> Pending
                              </span>
                            ) : (
                              <span className="text-gray-700 bg-gray-50 border border-gray-150 px-3 py-1 rounded-full flex items-center gap-1 w-fit text-xs font-semibold">
                                <AlertCircle size={12} /> {payment.status}
                              </span>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-6 text-right">
                            <div className="flex items-center justify-end gap-2.5">
                              {/* Status Override Selector */}
                              <select
                                value={payment.status}
                                onChange={(e) => handleStatusChange(payment.id, e.target.value)}
                                className="text-xs bg-white border border-gray-200 hover:border-gray-300 px-2 py-1 rounded-lg outline-none cursor-pointer text-gray-600 font-medium"
                              >
                                <option value="captured">Mark Paid</option>
                                <option value="failed">Mark Failed</option>
                                <option value="CREATED">Mark Pending</option>
                              </select>

                              {/* Print Invoice Button */}
                              <button
                                onClick={() => handlePrint(payment)}
                                className="p-1.5 text-gray-400 hover:text-primary rounded-lg hover:bg-gray-100 transition cursor-pointer"
                                title="Print Invoice"
                              >
                                <Printer size={14} />
                              </button>

                              {/* Delete Button */}
                              <button
                                onClick={() => handleDeletePayment(payment.id)}
                                className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-gray-100 transition cursor-pointer"
                                title="Delete record"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Manual Payment Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-lg text-gray-900">Record Offline Manual Payment</h3>
              <button
                type="button"
                onClick={closeManualPaymentModal}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleManualSubmit}>
              <div className="p-6 flex flex-col gap-4">
                {/* Student Selection */}
                <div className="relative">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Select Student <span className="text-red-500">*</span>
                  </label>
                  
                  {/* Dropdown Trigger Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsStudentDropdownOpen(!isStudentDropdownOpen);
                      setIsCourseDropdownOpen(false); // Close the other dropdown
                    }}
                    className="w-full flex justify-between items-center px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100/50 focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition cursor-pointer text-left"
                  >
                    <span className="truncate">
                      {modalUserId ? (
                        (() => {
                          const student = studentsList.find(s => String(s.id) === String(modalUserId));
                          return student ? `${student.name} (${student.email})` : "-- Choose Student --";
                        })()
                      ) : (
                        "-- Choose Student --"
                      )}
                    </span>
                    <span className="text-gray-400 text-xxs font-normal">▼</span>
                  </button>

                  {/* Dropdown Menu */}
                  {isStudentDropdownOpen && (
                    <>
                      {/* Transparent overlay for click-outside closure */}
                      <div
                        className="fixed inset-0 z-40 cursor-default"
                        onClick={() => {
                          setIsStudentDropdownOpen(false);
                          setStudentSearchQuery("");
                        }}
                      />
                      
                      {/* Dropdown Card */}
                      <div className="absolute left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden flex flex-col max-h-72">
                        {/* Search Input */}
                        <div className="p-2 border-b border-gray-100 relative">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                          <input
                            type="text"
                            placeholder="Type to search student..."
                            value={studentSearchQuery}
                            onChange={(e) => setStudentSearchQuery(e.target.value)}
                            className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                            autoFocus
                          />
                        </div>

                        {/* Options List */}
                        <div className="overflow-y-auto flex-1 max-h-48 py-1">
                          {(() => {
                            const filtered = studentsList.filter(s =>
                              (s.name || "").toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
                              (s.email || "").toLowerCase().includes(studentSearchQuery.toLowerCase())
                            );

                            if (filtered.length === 0) {
                              return (
                                <div className="px-4 py-3 text-xs text-gray-400 text-center">
                                  No students found
                                </div>
                              );
                            }

                            return filtered.map(s => {
                              const isSelected = String(s.id) === String(modalUserId);
                              return (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => {
                                    setModalUserId(String(s.id));
                                    setIsStudentDropdownOpen(false);
                                    setStudentSearchQuery("");
                                  }}
                                  className={`w-full text-left px-4 py-2 text-xs flex flex-col transition-colors ${
                                    isSelected
                                      ? "bg-primary/10 text-primary"
                                      : "text-gray-700 hover:bg-purple-50 hover:text-gray-900"
                                  }`}
                                >
                                  <span className="font-semibold">{s.name}</span>
                                  <span className="text-[10px] text-gray-400">{s.email}</span>
                                </button>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Course Selection */}
                <div className="relative">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Select Course <span className="text-red-500">*</span>
                  </label>

                  {/* Dropdown Trigger Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsCourseDropdownOpen(!isCourseDropdownOpen);
                      setIsStudentDropdownOpen(false); // Close the other dropdown
                    }}
                    className="w-full flex justify-between items-center px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100/50 focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition cursor-pointer text-left"
                  >
                    <span className="truncate">
                      {modalCourseId ? (
                        (() => {
                          const course = courses.find(c => String(c.id) === String(modalCourseId));
                          return course ? `${course.title} (₹${course.price})` : "-- Choose Course --";
                        })()
                      ) : (
                        "-- Choose Course --"
                      )}
                    </span>
                    <span className="text-gray-400 text-xxs font-normal">▼</span>
                  </button>

                  {/* Dropdown Menu */}
                  {isCourseDropdownOpen && (
                    <>
                      {/* Transparent overlay for click-outside closure */}
                      <div
                        className="fixed inset-0 z-40 cursor-default"
                        onClick={() => {
                          setIsCourseDropdownOpen(false);
                          setCourseSearchQuery("");
                        }}
                      />

                      {/* Dropdown Card */}
                      <div className="absolute left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden flex flex-col max-h-72">
                        {/* Search Input */}
                        <div className="p-2 border-b border-gray-100 relative">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                          <input
                            type="text"
                            placeholder="Type to search course..."
                            value={courseSearchQuery}
                            onChange={(e) => setCourseSearchQuery(e.target.value)}
                            className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                            autoFocus
                          />
                        </div>

                        {/* Options List */}
                        <div className="overflow-y-auto flex-1 max-h-48 py-1">
                          {(() => {
                            const filtered = courses.filter(c =>
                              (c.title || "").toLowerCase().includes(courseSearchQuery.toLowerCase())
                            );

                            if (filtered.length === 0) {
                              return (
                                <div className="px-4 py-3 text-xs text-gray-400 text-center">
                                  No courses found
                                </div>
                              );
                            }

                            return filtered.map(c => {
                              const isSelected = String(c.id) === String(modalCourseId);
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() => {
                                    setModalCourseId(String(c.id));
                                    if (c.price) {
                                      setModalAmount(String(c.price));
                                    }
                                    setIsCourseDropdownOpen(false);
                                    setCourseSearchQuery("");
                                  }}
                                  className={`w-full text-left px-4 py-2 text-xs flex justify-between items-center transition-colors ${
                                    isSelected
                                      ? "bg-primary/10 text-primary"
                                      : "text-gray-700 hover:bg-purple-50 hover:text-gray-900"
                                  }`}
                                >
                                  <span className="font-semibold truncate pr-2">{c.title}</span>
                                  <span className="font-bold flex-shrink-0 text-purple-600">₹{c.price}</span>
                                </button>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Amount */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                      Amount Paid (₹) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      placeholder="e.g. 4999"
                      value={modalAmount}
                      onChange={(e) => setModalAmount(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                    />
                  </div>

                  {/* Payment Method */}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                      Payment Method
                    </label>
                    <select
                      value={modalMethod}
                      onChange={(e) => setModalMethod(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition cursor-pointer"
                    >
                      <option value="MANUAL">Manual Record</option>
                      <option value="CASH">Cash</option>
                      <option value="BANK_TRANSFER">Bank Transfer</option>
                      <option value="UPI">UPI</option>
                      <option value="CARD">Card Payment</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeManualPaymentModal}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-100 text-sm font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingModal}
                  className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-semibold transition flex items-center gap-2 cursor-pointer shadow-md"
                >
                  {submittingModal && <Loader2 size={14} className="animate-spin" />}
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Download Report Filter Modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-lg text-gray-900">Download Payments Report</h3>
              <button
                type="button"
                onClick={closeReportModal}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={(e) => { e.preventDefault(); downloadCSV(); }}>
              <div className="p-6 flex flex-col gap-4">
                {/* Course Selection */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Filter by Course
                  </label>
                  <select
                    value={reportCourseId}
                    onChange={(e) => setReportCourseId(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition cursor-pointer"
                  >
                    <option value="">All Courses</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Date Range: From Date */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    From Date
                  </label>
                  <input
                    type="date"
                    value={reportFromDate}
                    onChange={(e) => setReportFromDate(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                  />
                </div>

                {/* Date Range: To Date */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    To Date
                  </label>
                  <input
                    type="date"
                    value={reportToDate}
                    onChange={(e) => setReportToDate(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeReportModal}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-100 text-sm font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-semibold transition flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <Download size={14} /> Download CSV
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Invoice Container (Hidden on Screen, Visible on Print) */}
      {selectedInvoice && (
        <div id="printable-invoice" className="hidden print:block p-8 font-inter max-w-3xl mx-auto bg-white text-gray-800">
          <style>{`
            @media print {
              body * {
                visibility: hidden;
              }
              #printable-invoice, #printable-invoice * {
                visibility: visible;
              }
              #printable-invoice {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
              }
            }
          `}</style>
          
          {/* Invoice Header */}
          <div className="flex justify-between items-start border-b pb-6 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-primary tracking-tight">{auth?.organizationName || "Learning Management System"}</h1>
              <p className="text-xs text-gray-400 mt-1">Official Payment Receipt & Invoice</p>
            </div>
            <div className="text-right">
              <h2 className="text-lg font-bold text-gray-800">INVOICE / RECEIPT</h2>
              <p className="text-xs text-gray-500 mt-1 font-mono">Invoice ID: INV-{selectedInvoice.id}</p>
              <p className="text-xs text-gray-500 font-mono">Date: {formatToISTString(selectedInvoice.createdAt)}</p>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
            <div>
              <h3 className="font-bold text-gray-900 border-b pb-1 mb-2">Billed To (Student)</h3>
              <p className="font-semibold text-gray-800">{selectedInvoice.studentName}</p>
              <p className="text-gray-500">{selectedInvoice.studentEmail}</p>
              {selectedInvoice.studentMobile && <p className="text-gray-500">{selectedInvoice.studentMobile}</p>}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 border-b pb-1 mb-2">Payment Details</h3>
              <p className="text-gray-600">Gateway/Method: <span className="font-semibold uppercase">{selectedInvoice.paymentMethod || "Razorpay"}</span></p>
              {selectedInvoice.razorpayOrderId && <p className="text-gray-600 font-mono text-xs">Order ID: {selectedInvoice.razorpayOrderId}</p>}
              {selectedInvoice.razorpayPaymentId && <p className="text-gray-600 font-mono text-xs">Transaction ID: {selectedInvoice.razorpayPaymentId}</p>}
              <p className="text-gray-600 mt-1">
                Status: <span className={`font-semibold px-2 py-0.5 rounded-full text-xs ${
                  selectedInvoice.status === 'captured' || selectedInvoice.status === 'PAID'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                    : 'bg-amber-50 text-amber-700 border border-amber-100'
                }`}>{selectedInvoice.status === 'captured' || selectedInvoice.status === 'PAID' ? 'Paid' : selectedInvoice.status}</span>
              </p>
            </div>
          </div>

          {/* Table */}
          <table className="w-full text-left border-collapse mb-8 text-sm">
            <thead>
              <tr className="border-b-2 border-gray-200 bg-gray-50 text-gray-700 font-bold">
                <th className="py-2.5 px-3">Item / Course Description</th>
                <th className="py-2.5 px-3 text-right">Price</th>
                <th className="py-2.5 px-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-150">
                <td className="py-3 px-3">
                  <p className="font-semibold text-gray-800">{selectedInvoice.courseTitle || (selectedInvoice.examId ? "Exam Enrollment" : "N/A")}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{selectedInvoice.courseId ? `Course ID: ${selectedInvoice.courseId}` : `Exam ID: ${selectedInvoice.examId}`}</p>
                </td>
                <td className="py-3 px-3 text-right text-gray-600">₹{selectedInvoice.amount}</td>
                <td className="py-3 px-3 text-right font-bold text-gray-900">₹{selectedInvoice.amount}</td>
              </tr>
            </tbody>
          </table>

          {/* Summary / Total */}
          <div className="flex justify-end mb-12">
            <div className="w-64 text-sm space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal:</span>
                <span>₹{selectedInvoice.amount}</span>
              </div>
              <div className="flex justify-between font-bold text-base text-gray-900 border-t pt-2">
                <span>Total Paid:</span>
                <span>₹{selectedInvoice.amount}</span>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="text-center border-t pt-6 text-[10px] text-gray-400">
            <p>Thank you for your enrollment! If you have any questions, please contact support.</p>
            <p className="mt-1 font-mono">This is a computer-generated receipt and does not require a physical signature.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default OrgAdminPayments;

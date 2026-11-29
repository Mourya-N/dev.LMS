


import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Bell, User, Menu, ChevronDown, Search, X, KeyRound, Sun, Moon, LogOut, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useOrg } from "../../context/OrgContext";
import { toast } from "react-toastify";
import axios from "axios";
import axiosInstance from "../../utils/axiosInstance";
import CustomInput from "../../components/common-components/CustomInput";
import CustomButton from "../../components/common-components/CustomButton";
import LogOutButton from "../../components/common-components/LogoutButton";
import profilePic from "../../assets/studentprofile-pic.png";
import dropdown from "../../assets/dropdown.png";
import notification from "../../assets/notification.png";
import profile from "../../assets/roundprofile.png";
import {
  getStudentNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
  subscribeToRealTimeNotifications,
} from "../../services/NotificationService";

const formatTime = (createdAt) => {
  if (!createdAt) return "";
  let date;
  if (Array.isArray(createdAt)) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = createdAt;
    date = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
  } else {
    let normalized = createdAt;
    if (typeof normalized === "string" && !normalized.endsWith("Z") && !normalized.includes("+")) {
      normalized += "Z";
    }
    date = new Date(normalized);
  }
  
  if (isNaN(date.getTime())) return "";

  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

function StudentNavbar({ toggleSidebar }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const { studentAuth, auth } = useAuth();
  const { orgLogo, orgName } = useOrg();

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme_student") === "dark"
  );

  const [profilePicUrl, setProfilePicUrl] = useState(
    localStorage.getItem("studentProfilePictureUrl") || ""
  );

  useEffect(() => {
    const handleProfilePicUpdate = () => {
      setProfilePicUrl(localStorage.getItem("studentProfilePictureUrl") || "");
    };
    window.addEventListener("profilePictureUpdated", handleProfilePicUpdate);
    handleProfilePicUpdate();
    return () => {
      window.removeEventListener("profilePictureUpdated", handleProfilePicUpdate);
    };
  }, []);

  const toggleTheme = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    if (nextMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme_student", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme_student", "light");
    }
  };

  // Reset Password Modal state
  const [showModal, setShowModal] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetStep, setResetStep] = useState(1); // 1 = Input Email, 2 = Verify OTP, 3 = Reset Password
  const [resetOtp, setResetOtp] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showResetConfirmPassword, setShowResetConfirmPassword] = useState(false);

  // Search logic
  const [searchVal, setSearchVal] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const searchRef = useRef(null);

  // Notification logic
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationsRef = useRef(null);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const studentId = studentAuth?.userId;
    if (!studentId) return;

    const fetchNotifications = async () => {
      try {
        const response = await getStudentNotifications(studentId);
        const unread = response.data?.unreadNotifications || [];
        const read = response.data?.readNotifications || [];
        setNotifications([...unread, ...read]);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };

    fetchNotifications();

    const eventSource = subscribeToRealTimeNotifications(studentId, studentAuth.token, {
      onNotification: (notif) => {
        setNotifications((prev) => {
          const notifId = notif.notificationId || notif.id;
          if (prev.some((n) => (n.notificationId || n.id) === notifId)) {
            return prev;
          }
          toast.info(`🔔 ${notif.title || "New Notification"}: ${notif.message}`);
          return [notif, ...prev];
        });
      },
      onError: (err) => {
        console.error("SSE connection error:", err);
      },
    });

    return () => {
      eventSource.close();
    };
  }, [studentAuth?.userId, studentAuth?.token]);

  const STUDENT_PAGES = [
    { name: "Dashboard", path: "/student" },
    { name: "Courses", path: "/student/courses" },
    { name: "Assignments", path: "/student/assignments" },
    { name: "Exams", path: "/student/exams" },
    { name: "AI Mock Interviews", path: "/student/interviews" },
    { name: "Community", path: "/student/community" },
    { name: "Interview Preparation", path: "/student/interview-prep" },
    { name: "Coding Lab", path: "/student/coding-lab" },
    { name: "Resume Builder", path: "/student/resume-builder" },
    { name: "MAANG+MNC Paper Bank", path: "/student/maang" },
    { name: "Certificates", path: "/student/certificates" },
    { name: "Jobs", path: "/student/jobs" },
    { name: "Settings", path: "/student/settings" },
  ];

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchVal(value);
    if (value.trim() === "") {
      setSearchResults([]);
    } else {
      const filtered = STUDENT_PAGES.filter((page) =>
        page.name.toLowerCase().includes(value.toLowerCase())
      );
      setSearchResults(filtered);
    }
  };

  const handleResultClick = (path) => {
    navigate(path);
    setSearchVal("");
    setSearchResults([]);
    setShowMobileSearch(false);
  };

  const dismissNotification = async (id) => {
    try {
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => (n.notificationId || n.id) !== id));
      toast.success("Notification deleted");
    } catch (err) {
      console.error("Error deleting notification:", err);
      toast.error("Failed to delete notification");
    }
  };

  const handleNotificationClick = async (notif) => {
    const notifId = notif.notificationId || notif.id;
    const isReadVal = notif.isRead ?? notif.read;
    if (!isReadVal) {
      try {
        await markNotificationAsRead(notifId);
        setNotifications((prev) =>
          prev.map((n) =>
            (n.notificationId || n.id) === notifId ? { ...n, isRead: true, read: true } : n
          )
        );
      } catch (err) {
        console.error("Error marking notification as read:", err);
      }
    }
    setNotificationsOpen(false);
    const targetUrl = notif.redirectUrl || notif.redirect_url;
    if (targetUrl) {
      navigate(targetUrl);
    }
  };

  const handleClearAll = async () => {
    if (!studentAuth?.userId) return;
    try {
      await deleteAllNotifications(studentAuth.userId);
      setNotifications([]);
      toast.success("All notifications cleared");
    } catch (err) {
      console.error("Error clearing notifications:", err);
      toast.error("Failed to clear notifications");
    }
  };

  const unreadCount = notifications.filter((n) => !(n.isRead ?? n.read)).length;

  // Close dropdowns on outside click or ESC
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchResults([]);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
        setNotificationsOpen(false);
        setSearchResults([]);
        setShowMobileSearch(false);
        setShowModal(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  // Close mobile search on route change
  useEffect(() => {
    setShowMobileSearch(false);
    setSearchVal("");
    setSearchResults([]);
  }, [location.pathname]);

  const role = auth?.role || studentAuth?.role || "USER";

  const getHeaderTitle = () => {
    const p = location.pathname;
    if (p.includes("/student/courses")) return "Courses";
    if (p.includes("my-courses")) return "My Courses";
    if (p.includes("students")) return "Students";
    if (p.includes("assignments")) return "Assignments";
    if (p.includes("exams")) return "Exams";
    if (p.includes("interviews")) return "AI Mock Interview";
    if (p.includes("community")) return "Community";
    if (p.includes("calendar")) return "Calendar";
    if (p.includes("resume-builder")) return "Resume Builder";
    if (p.includes("certificates")) return "Certificates";
    if (p.includes("settings")) return "Settings";
    if (p.includes("assessments")) return "Assessments";
    if (p.includes("video-library")) return "Media Library";
    if (p.includes("grades")) return "Grades";
    if (p.includes("schedule")) return "Schedule";
    if (p.includes("admin-requests")) return "Admin Requests";
    if (p.includes("admin-management")) return "Admin Management";
    if (p.includes("org-admins")) return "Organization Admins";
    if (p.includes("organizations")) return "Organizations";
    if (p.includes("leaderboard")) return "Leaderboard";
    if (p.includes("maang")) return "MAANG+MNC Paper Bank";
    if (p.includes("jobs")) return "Jobs";
    if (p.includes("courses")) return "Courses";
    if (p.includes("support")) return "Support";
    if (p.includes("analytics")) return "Analytics";
    if (
      p === "/student" ||
      p === "/instructor" ||
      p === "/orgadmin" ||
      p === "/superadmin"
    )
      return "Dashboard";
    return "";
  };

  // Send Reset Email OTP
  const handleSendEmailOtp = async () => {
    if (!resetEmail) {
      toast.warning("Please enter your email address");
      return;
    }
    setResetLoading(true);
    try {
      await axiosInstance.post("/users/request-reset-otp-email", {
        email: resetEmail,
      });
      toast.success("Verification OTP sent to your email!");
      setResetStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send OTP.");
    } finally {
      setResetLoading(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    if (!resetOtp) {
      toast.warning("Please enter the verification OTP");
      return;
    }
    setResetLoading(true);
    try {
      await axiosInstance.post("/users/verify-reset-otp-email", {
        email: resetEmail,
        otp: resetOtp,
      });
      toast.success("OTP verified successfully!");
      setResetStep(3);
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired OTP.");
    } finally {
      setResetLoading(false);
    }
  };

  const handleResetPasswordSubmit = async () => {
    if (!resetPassword || !resetConfirmPassword) {
      toast.warning("Please fill in all fields.");
      return;
    }
    if (resetPassword !== resetConfirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    setResetLoading(true);
    try {
      await axiosInstance.post("/users/reset-password-email-otp", {
        email: resetEmail,
        newPassword: resetPassword,
      });
      toast.success("Password has been reset successfully!");
      setShowModal(false);
      setResetEmail("");
      setResetOtp("");
      setResetPassword("");
      setResetConfirmPassword("");
      setResetStep(1);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to reset password.");
    } finally {
      setResetLoading(false);
    }
  };

  const handleViewProfile = () => navigate("/student/profile");

  return (
    <>
      {/* Top bar */}
      {!showModal && (
        <div className="sticky top-0 z-[100] w-full bg-white border-b border-gray-200/50">
        <div className="h-16 sm:h-20 px-3 sm:px-5 md:px-6 lg:px-8 xl:px-10 font-inter flex items-center justify-between gap-3">
          {/* Left: Logo trigger + Title */}
          <div className="min-w-0 flex items-center gap-3 sm:gap-4">
            {/* Organization Logo trigger (mobile & tablet) */}
            <button
              onClick={toggleSidebar}
              className="flex lg:hidden items-center gap-1.5 p-1.5 bg-gray-50 hover:bg-gray-100 active:scale-95 border border-gray-200/50 rounded-xl transition-all duration-300 cursor-pointer shadow-sm"
              aria-label="Toggle navigation sidebar"
            >
              {orgLogo ? (
                <img
                  className="w-6.5 h-6.5 object-contain rounded-md"
                  src={orgLogo}
                  alt="Logo"
                  onError={(e) => { e.target.style.display = "none"; e.target.nextSibling?.classList.remove("hidden"); }}
                />
              ) : null}
              <div
                className={`w-6.5 h-6.5 rounded-md bg-gradient-to-br from-primary to-[var(--primary)] text-white font-bold flex items-center justify-center text-[10px] border border-violet-400/20 shadow-sm ${orgLogo ? "hidden" : ""}`}
              >
                {orgName ? orgName.charAt(0).toUpperCase() : "L"}
              </div>
              <Menu size={15} className="text-gray-500" />
            </button>

          </div>

          {/* Center: Search (desktop and up) */}
          <div className="hidden md:flex flex-1 justify-start relative z-50" ref={searchRef}>
            <div className="w-full max-w-md lg:max-w-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  value={searchVal}
                  onChange={handleSearchChange}
                  placeholder="Search for courses, exams, assignments..."
                  className="w-full pl-9 pr-3 py-2 text-sm text-slate-800 font-semibold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all duration-300 bg-slate-50/50 focus:bg-white focus:border-primary"
                />
                
                {/* Search Results Dropdown */}
                {searchVal && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200/80 z-50 p-2 max-h-60 overflow-y-auto no-scrollbar">
                    {searchResults.length > 0 ? (
                      searchResults.map((result) => (
                        <button
                          key={result.path}
                          onClick={() => handleResultClick(result.path)}
                          className="w-full text-left px-4 py-2 hover:bg-primary/5 hover:text-primary rounded-lg text-xs font-semibold text-gray-700 transition cursor-pointer"
                        >
                          🔍 {result.name}
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-center text-xs text-gray-500 font-medium">
                        No pages matched
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Mobile Search button */}
            <button
              aria-label="Search"
              className="md:hidden inline-flex items-center justify-center rounded-md p-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => setShowMobileSearch((s) => !s)}
            >
              {showMobileSearch ? <X size={20} /> : <Search size={20} />}
            </button>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notificationsRef}>
              <button
                aria-label="Notifications"
                onClick={() => setNotificationsOpen((o) => !o)}
                className="inline-flex items-center justify-center rounded-md p-2 hover:bg-gray-100 relative cursor-pointer"
              >
                <Bell size={22} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4.5 h-4.5 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse border-2 border-white shadow-sm">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-gray-200/80 z-50 p-4 space-y-3">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Notifications</h3>
                    {notifications.length > 0 && (
                      <button
                        onClick={handleClearAll}
                        className="text-[10px] font-semibold text-violet-500 hover:text-primary hover:underline cursor-pointer"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                  
                  <div className="max-h-60 overflow-y-auto space-y-2 no-scrollbar">
                    {notifications.length > 0 ? (
                      notifications.map((notif) => {
                        const notifId = notif.notificationId || notif.id;
                        const isReadVal = notif.isRead ?? notif.read;
                        return (
                          <div
                            key={notifId}
                            onClick={() => handleNotificationClick(notif)}
                            className={`group relative flex items-start gap-2.5 p-2.5 rounded-xl transition-all duration-300 cursor-pointer ${
                              isReadVal ? "hover:bg-primary/5/30" : "bg-primary/5/40 hover:bg-primary/5/70 border-l-2 border-violet-500"
                            }`}
                          >
                            {!isReadVal && (
                              <span className="w-1.5 h-1.5 rounded-full bg-primary/50 shrink-0 mt-1.5 animate-pulse" />
                            )}
                            <div className="flex-1 min-w-0">
                              {notif.title && (
                                <h4 className={`text-xs leading-snug mb-0.5 ${isReadVal ? "font-semibold text-gray-700" : "font-bold text-gray-900"}`}>
                                  {notif.title}
                                </h4>
                              )}
                              <p className={`text-xs leading-tight ${isReadVal ? "text-gray-500" : "text-gray-700 font-medium"}`}>
                                {notif.message}
                              </p>
                              <span className="text-[9px] text-gray-400 font-semibold block mt-1">
                                {formatTime(notif.createdAt)}
                              </span>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                dismissNotification(notifId);
                              }}
                              className="text-[10px] text-gray-400 hover:text-red-500 cursor-pointer p-0.5 opacity-0 group-hover:opacity-100 transition-opacity self-center"
                              aria-label="Dismiss"
                            >
                              ✕
                            </button>
                          </div>
                        );
                      })
                    ) : (
                      <div className="flex flex-col items-center justify-center py-6 text-center text-gray-400">
                        <span className="text-2xl mb-1">🔔</span>
                        <p className="text-xs font-semibold text-gray-500">No notifications</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile & dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((d) => !d)}
                className="flex items-center gap-2 myshadow rounded-lg py-1.5 pl-2 pr-2 sm:pr-3 hover:bg-gray-50 cursor-pointer"
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
              >
                <img
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-primary/10"
                  src={profilePicUrl || profile || profilePic}
                  alt="Profile"
                />
                <div className="hidden sm:flex flex-col leading-tight">
                  <span className="text-sm font-semibold text-gray-900 truncate max-w-[120px]">
                    {studentAuth?.name || "User"}
                  </span>
                  <span className="text-xs font-medium text-gray-500">
                    {role === "USER" ? "STUDENT" : role}
                  </span>
                </div>
                <ChevronDown size={18} className="text-gray-600" />
              </button>

              {/* Dropdown menu */}
              {dropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-3 w-64 sm:w-72 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-primary/10 z-50 overflow-hidden transform origin-top-right transition-all duration-300 ease-out"
                >
                  {/* User Profile Header Card inside dropdown */}
                  <div className="p-4 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border-b border-primary/10 flex items-center gap-3">
                    <img
                      className="w-10 h-10 rounded-full object-cover border-2 border-white shadow"
                      src={profilePicUrl || profile || profilePic}
                      alt="User Avatar"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-gray-900 truncate">
                        {studentAuth?.name || "User"}
                      </h4>
                      <p className="text-[9px] text-primary font-semibold uppercase tracking-wider">
                        {role === "USER" ? "STUDENT" : role}
                      </p>
                      <p className="text-xs text-gray-500 truncate mt-0.5" title={studentAuth?.email || auth?.user}>
                        {studentAuth?.email || auth?.user}
                      </p>
                    </div>
                  </div>

                  <div className="p-2 space-y-1">
                    {role !== "ORG_ADMIN" && (
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          handleViewProfile();
                        }}
                        className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 hover:bg-primary/5 hover:text-primary transition duration-200 cursor-pointer group"
                        role="menuitem"
                      >
                        <User size={15} className="text-gray-400 group-hover:text-violet-500 transition-colors" />
                        <span>View Profile</span>
                      </button>
                    )}

                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        setResetEmail(studentAuth?.email || auth?.user || "");
                        setResetStep(1);
                        setShowModal(true);
                      }}
                      className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 hover:bg-primary/5 hover:text-primary transition duration-200 cursor-pointer group"
                      role="menuitem"
                    >
                      <KeyRound size={15} className="text-gray-400 group-hover:text-violet-500 transition-colors" />
                      <span>Reset Password</span>
                    </button>

                    {/* Theme Switch */}
                    <button
                      onClick={() => {
                        toggleTheme();
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 hover:bg-primary/5 hover:text-primary transition duration-200 cursor-pointer group"
                      role="menuitem"
                    >
                      {darkMode ? (
                        <>
                          <Sun size={15} className="text-gray-400" />
                          <span>Light Mode</span>
                        </>
                      ) : (
                        <>
                          <Moon size={15} className="text-gray-400" />
                          <span>Dark Mode</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="p-2 border-t border-primary/10/50 bg-gray-50/50">
                    <LogOutButton />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Search Drawer */}
        {showMobileSearch && (
          <div className="md:hidden px-3 pb-3 relative" ref={searchRef}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                autoFocus
                type="text"
                value={searchVal}
                onChange={handleSearchChange}
                placeholder="Search page..."
                className="w-full pl-9 pr-3 py-2 text-sm text-slate-800 font-semibold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 bg-slate-50/50 focus:bg-white focus:border-primary"
              />
              
              {/* Search Results Mobile Dropdown */}
              {searchVal && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200/80 z-50 p-2 max-h-48 overflow-y-auto no-scrollbar">
                  {searchResults.length > 0 ? (
                    searchResults.map((result) => (
                      <button
                        key={result.path}
                        onClick={() => handleResultClick(result.path)}
                        className="w-full text-left px-4 py-2.5 hover:bg-primary/5 hover:text-primary rounded-lg text-xs font-semibold text-gray-700 transition cursor-pointer"
                      >
                        🔍 {result.name}
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-center text-xs text-gray-500 font-medium">
                      No matches
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      )}

      {/* Reset Password Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white relative rounded-3xl p-8 w-full max-w-md shadow-2xl border border-gray-100 space-y-6">
            <button
              onClick={() => {
                setShowModal(false);
                setResetStep(1);
                setResetEmail("");
                setResetOtp("");
                setResetPassword("");
                setResetConfirmPassword("");
              }}
              className="absolute top-4 right-4 cursor-pointer text-gray-400 hover:text-red-500 font-bold p-1 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Close Modal"
            >
              ✕
            </button>

            {/* Icon Banner */}
            <div className="mx-auto w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
              <KeyRound className="w-8 h-8" />
            </div>

            {/* Title / Header */}
            <div className="space-y-2 text-center">
              <h2 className="text-2xl font-bold text-gray-800">
                {resetStep === 1 && "Reset Password"}
                {resetStep === 2 && "Enter Verification OTP"}
                {resetStep === 3 && "Create New Password"}
              </h2>
              <p className="text-sm text-gray-500 max-w-xs mx-auto leading-relaxed">
                {resetStep === 1 && "Enter your registered email address to receive a secure verification OTP."}
                {resetStep === 2 && `An OTP has been sent to ${resetEmail}. Enter it below to verify.`}
                {resetStep === 3 && "Please set a strong password to secure your account."}
              </p>
            </div>

            {/* Step 1: Email Reset Field */}
            {resetStep === 1 && (
              <div className="space-y-4">
                <div className="space-y-1.5 text-left">
                  <label className="block text-sm font-semibold text-gray-700">
                    Email Address
                  </label>
                  <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-primary/15 focus-within:border-primary focus-within:bg-white transition-all duration-200">
                    <Mail className="w-5 h-5 text-gray-400 absolute left-4 pointer-events-none" />
                    <input
                      type="email"
                      placeholder="Enter registered email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      className="w-full bg-transparent pl-12 pr-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSendEmailOtp}
                  disabled={resetLoading}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 rounded-xl font-semibold shadow-sm active:scale-95 transition duration-200 transform cursor-pointer text-sm disabled:opacity-50"
                >
                  {resetLoading ? "Sending OTP..." : "Send OTP"}
                </button>
              </div>
            )}

            {/* Step 2: OTP Verification Field */}
            {resetStep === 2 && (
              <div className="space-y-4">
                <div className="space-y-1.5 text-left">
                  <label className="block text-sm font-semibold text-gray-700">
                    Verification OTP
                  </label>
                  <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-primary/15 focus-within:border-primary focus-within:bg-white transition-all duration-200">
                    <Lock className="w-5 h-5 text-gray-400 absolute left-4 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      value={resetOtp}
                      maxLength={6}
                      onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-transparent pl-12 pr-4 py-3 text-gray-800 placeholder-gray-400 focus:outline-none font-semibold tracking-widest text-center text-lg"
                      required
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleVerifyEmailOtp}
                  disabled={resetLoading}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 rounded-xl font-semibold shadow-sm active:scale-95 transition duration-200 transform cursor-pointer text-sm disabled:opacity-50"
                >
                  {resetLoading ? "Verifying..." : "Verify OTP"}
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setResetStep(1)}
                    className="text-xs text-primary hover:text-violet-800 font-semibold underline bg-transparent border-none cursor-pointer"
                  >
                    Change Email Address
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Reset Password Fields */}
            {resetStep === 3 && (
              <div className="space-y-4">
                <div className="space-y-1.5 text-left">
                  <label className="block text-sm font-semibold text-gray-700">
                    New Password
                  </label>
                  <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-primary/15 focus-within:border-primary focus-within:bg-white transition-all duration-200">
                    <input
                      type={showResetPassword ? "text" : "password"}
                      placeholder="••••••••••••"
                      value={resetPassword}
                      onChange={(e) => setResetPassword(e.target.value)}
                      className="w-full bg-transparent px-4 py-3 text-gray-850 placeholder-gray-400 focus:outline-none pr-12 font-medium"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPassword(!showResetPassword)}
                      className="absolute right-4 text-gray-400 hover:text-gray-600 cursor-pointer flex items-center bg-transparent border-none"
                    >
                      {showResetPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="block text-sm font-semibold text-gray-700">
                    Confirm Password
                  </label>
                  <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-primary/15 focus-within:border-primary focus-within:bg-white transition-all duration-200">
                    <input
                      type={showResetConfirmPassword ? "text" : "password"}
                      placeholder="••••••••••••"
                      value={resetConfirmPassword}
                      onChange={(e) => setResetConfirmPassword(e.target.value)}
                      className="w-full bg-transparent px-4 py-3 text-gray-850 placeholder-gray-400 focus:outline-none pr-12 font-medium"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetConfirmPassword(!showResetConfirmPassword)}
                      className="absolute right-4 text-gray-400 hover:text-gray-600 cursor-pointer flex items-center bg-transparent border-none"
                    >
                      {showResetConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleResetPasswordSubmit}
                  disabled={resetLoading}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-3 rounded-xl font-semibold shadow-sm active:scale-95 transition duration-200 transform cursor-pointer text-sm disabled:opacity-50"
                >
                  {resetLoading ? "Resetting Password..." : "Reset Password"}
                </button>
              </div>
            )}

            {/* Helper Text */}
            <p className="text-center text-xs text-gray-400 font-medium">
              Secure password reset via verification OTP.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default StudentNavbar;

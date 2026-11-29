import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import { Bell, User, Menu, KeyRound, ChevronDown, X, Sun, Moon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import axios from "axios";
import LogOutButton from "./LogoutButton";
import { getStudentProfile } from "../../services/StudentService";
import axiosInstance from "../../utils/axiosInstance";
import CustomInput from "./CustomInput";
import CustomButton from "./CustomButton";

function Navbar({ toggleSidebar }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const { studentAuth, auth } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const [profilePicture, setProfilePicture] = useState(localStorage.getItem("studentProfilePictureUrl") || "");
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme_instructor") === "dark"
  );

  const toggleTheme = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    if (nextMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme_instructor", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme_instructor", "light");
    }
  };

  useEffect(() => {
    const fetchStudentProfilePic = async () => {
      if (studentAuth?.userId) {
        try {
          const res = await getStudentProfile(studentAuth.userId);
          const url = res.data?.profilePictureUrl || "";
          setProfilePicture(url);
          localStorage.setItem("studentProfilePictureUrl", url);
        } catch (err) {
          console.error("Failed to fetch student profile pic for navbar:", err);
        }
      }
    };
    fetchStudentProfilePic();

    const handleUpdate = () => {
      setProfilePicture(localStorage.getItem("studentProfilePictureUrl") || "");
    };
    window.addEventListener("profilePictureUpdated", handleUpdate);
    return () => {
      window.removeEventListener("profilePictureUpdated", handleUpdate);
    };
  }, [studentAuth?.userId]);

  const navigate = useNavigate();

  const getHeaderTitle = () => {
    if (location.pathname.includes("/student/courses")) return "Courses";
    if (location.pathname.includes("my-courses")) return "My Courses";
    if (location.pathname.includes("students")) return "Students";
    if (location.pathname.includes("assignments")) return "Assignments";
    if (location.pathname.includes("exams")) return "Exams";
    if (location.pathname.includes("interviews")) return "AI Mock Interview";
    if (location.pathname.includes("calendar")) return "Calendar";
    if (location.pathname.includes("resume-builder")) return "Resume Builder";
    if (location.pathname.includes("certificates")) return "Certificates";
    if (location.pathname.includes("settings")) return "Settings";
    if (location.pathname.includes("assessments")) return "Assessments";
    if (location.pathname.includes("video-library")) return "Media Library";
    if (location.pathname.includes("grades")) return "Grades";
    if (location.pathname.includes("schedule")) return "Schedule";
    if (location.pathname.includes("admin-requests")) return "Admin Requests";
    if (location.pathname.includes("admin-management"))
      return "Admin Management";
    if (location.pathname.includes("org-admins")) return "Organization Admins";
    if (location.pathname.includes("organizations")) return "Organizations";
    if (location.pathname.includes("/leaderboard")) return "Leaderboard";
    if (location.pathname.includes("transactions")) return "Transactions";
    if (location.pathname.includes("courses")) return "Courses";
    if (location.pathname.includes("support")) return "Support";
    if (location.pathname.includes("analytics")) return "Analytics";
    if (
      location.pathname === "/student" ||
      location.pathname === "/instructor" ||
      location.pathname === "/orgadmin" ||
      location.pathname === "/superadmin"
    )
      return "Dashboard";
    return "";
  };

  // Email Password Reset Flow
  const handleEmailResetSend = async () => {
    const email = studentAuth?.email || auth?.user;
    if (!email) {
      toast.error("No registered email found.");
      return;
    }
    setResetLoading(true);
    try {
      await axiosInstance.post("/users/request-reset-password", {
        email: email,
      });
      toast.success("Password reset link sent to your email!");
      setShowModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send reset link.");
    } finally {
      setResetLoading(false);
    }
  };

  const handleViewProfile = () => {
    navigate("/student/profile");
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const role = auth?.role || studentAuth?.role || "USER";
  console.log(role);

  return (
    <>
      {!showModal && (
        <div className="sticky top-0 z-[100] w-full bg-white border-b border-gray-200/50">
          <div className="h-16 sm:h-20 px-4 sm:px-6 md:px-8 lg:px-10 flex items-center justify-between relative">

          {/* Sidebar for mobile and tablet */}
          <Sidebar isOpen={sidebarOpen} />

          {/* Right side icons */}

          <div className="flex items-center gap-4 relative">
            {/* Profile Icon + Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 rounded-full hover:opacity-90 cursor-pointer transition focus:outline-none"
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
              >
                {profilePicture ? (
                  <img
                    src={profilePicture}
                    alt="Profile"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-primary/10 shadow-sm"
                  />
                ) : (
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-violet-100 text-primary font-bold flex items-center justify-center text-sm border border-primary/20 shadow-sm">
                    <User size={18} />
                  </div>
                )}
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden font-inter transition-all duration-300">
                  {/* Header */}
                  <div className="bg-gradient-to-r from-violet-500 to-purple-600 px-5 py-4 text-white">
                    <div className="flex items-center gap-3">
                      {profilePicture ? (
                        <img
                          src={profilePicture}
                          alt="Profile"
                          className="w-11 h-11 rounded-full object-cover border-2 border-white/30 shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center border border-white/30 shrink-0">
                          <User size={20} className="text-white" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate leading-tight">
                          {studentAuth?.name || auth?.name || "User"}
                        </p>
                        <p className="text-violet-100 text-xs truncate mt-0.5 opacity-90" title={studentAuth?.email || auth?.user}>
                          {studentAuth?.email || auth?.user}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="p-2 space-y-1">
                    {role !== "ORG_ADMIN" && (
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          handleViewProfile();
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-primary/5 hover:text-primary rounded-xl text-gray-700 transition text-sm font-semibold cursor-pointer text-left group"
                        role="menuitem"
                      >
                        <User size={16} className="text-gray-400 group-hover:text-violet-500 transition-colors" />
                        View Profile
                      </button>
                    )}
                    {role !== "ORG_ADMIN" && (
                      <button
                        onClick={() => {
                          setDropdownOpen(false);
                          setShowModal(true);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-primary/5 hover:text-primary rounded-xl text-gray-700 transition text-sm font-semibold cursor-pointer text-left group"
                        role="menuitem"
                      >
                        <KeyRound size={16} className="text-gray-400 group-hover:text-violet-500 transition-colors" />
                        Reset Password
                      </button>
                    )}

                    {/* Theme Switch */}
                    <button
                      onClick={() => {
                        toggleTheme();
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left flex items-center gap-3 px-4 py-2.5 hover:bg-primary/5 hover:text-primary rounded-xl text-gray-700 transition text-sm font-semibold cursor-pointer group"
                      role="menuitem"
                    >
                      {darkMode ? (
                        <>
                          <Sun size={16} className="text-gray-400" />
                          <span>Light Mode</span>
                        </>
                      ) : (
                        <>
                          <Moon size={16} className="text-gray-400" />
                          <span>Dark Mode</span>
                        </>
                      )}
                    </button>

                    <div className="border-t border-gray-100 my-1 pt-1">
                      <LogOutButton />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Sidebar Trigger */}
            <button
              className="lg:hidden text-gray-700 focus:outline-none"
              onClick={toggleSidebar}
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white relative rounded-3xl p-8 w-full max-w-md shadow-2xl border border-gray-100 space-y-6">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 cursor-pointer text-gray-400 hover:text-red-500 font-bold p-1 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Icon Banner */}
            <div className="mx-auto w-16 h-16 bg-[#f5efff] rounded-2xl flex items-center justify-center text-primary shadow-inner">
              <KeyRound className="w-8 h-8" />
            </div>

            <div className="space-y-2 text-center">
              <h2 className="text-2xl font-bold text-gray-800">
                Reset Your Password
              </h2>
              <p className="text-sm text-gray-500 max-w-xs mx-auto leading-relaxed">
                We'll send a password reset link to your registered email address:
              </p>
            </div>

            <div className="p-3.5 bg-primary/5/70 text-[#823ff3] rounded-xl font-bold text-center border border-primary/10 text-[15px] truncate">
              {studentAuth?.email || auth?.user}
            </div>

            <button
              onClick={handleEmailResetSend}
              disabled={resetLoading}
              className="w-full bg-gradient-to-r from-[#823ff3] to-[#6c2ee0] hover:from-[#7535e8] hover:to-[#5a1dd0] text-white py-3.5 rounded-xl font-bold shadow-lg shadow-primary/10 active:scale-98 transition duration-200 transform cursor-pointer text-base disabled:opacity-50"
            >
              {resetLoading ? "Sending Link..." : "Send Reset Link"}
            </button>

            <p className="text-center text-xs text-gray-400 font-medium">
              Click the button to receive your secure password reset link.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;

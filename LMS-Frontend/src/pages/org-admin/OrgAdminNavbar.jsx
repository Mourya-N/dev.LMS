import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Bell, User, Menu, ChevronDown, Search, X, KeyRound, Sun, Moon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useOrg } from "../../context/OrgContext";
import { toast } from "react-toastify";
import axios from "axios";
import axiosInstance from "../../utils/axiosInstance";
import LogOutButton from "../../components/common-components/LogoutButton";
import CustomInput from "../../components/common-components/CustomInput";
import CustomButton from "../../components/common-components/CustomButton";
import profile from "../../assets/roundprofile.png";

function OrgAdminNavbar({ toggleSidebar }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const { studentAuth, auth } = useAuth();
  const { orgLogo } = useOrg();
  const [showModal, setShowModal] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme_orgadmin") === "dark"
  );

  const toggleTheme = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    if (nextMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme_orgadmin", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme_orgadmin", "light");
    }
  };

  // Search logic
  const [searchVal, setSearchVal] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const searchRef = useRef(null);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  // Notification logic
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationsRef = useRef(null);
  const [notifications, setNotifications] = useState([]);

  const ADMIN_PAGES = [
    { name: "Admin Dashboard", path: "/orgadmin" },
    { name: "Courses", path: "/orgadmin/courses" },
    { name: "Students", path: "/orgadmin/students" },
    { name: "Leaderboard", path: "/orgadmin/leaderboard" },
    { name: "Exams", path: "/orgadmin/exams" },
    { name: "Question Bank", path: "/orgadmin/question-bank" },
    { name: "Media Library", path: "/orgadmin/video-library" },
    { name: "MAANG+MNC Paper Bank", path: "/orgadmin/maang" },
    { name: "Jobs", path: "/orgadmin/jobs" },
  ];

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchVal(value);
    if (value.trim() === "") {
      setSearchResults([]);
    } else {
      const filtered = ADMIN_PAGES.filter((page) =>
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

  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const getHeaderTitle = () => {
    if (location.pathname.includes("students")) return "Students";
    if (location.pathname.includes("exams")) return "Exams";
    if (location.pathname.includes("question-bank")) return "Question Bank";
    if (location.pathname.includes("video-library")) return "Media Library";
    if (location.pathname.includes("/leaderboard")) return "Leaderboard";
    if (location.pathname.includes("courses")) return "Courses";
    if (location.pathname.includes("maang")) return "MAANG+MNC Paper Bank";
    if (location.pathname.includes("jobs")) return "Jobs";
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

  return (
    <>
      {!showModal && (
        <div className="sticky top-0 z-[100] w-full bg-white border-b border-gray-200/50">
          <div className="h-16 sm:h-20 px-3 sm:px-5 md:px-6 lg:px-8 xl:px-10 flex items-center font-inter justify-between relative z-40">
        
        {/* Left: Logo trigger + Title */}
        <div className="min-w-0 flex items-center gap-3 sm:gap-4">
          {/* Organization initials logo trigger (mobile & tablet) */}
          <button
            onClick={toggleSidebar}
            className="flex lg:hidden items-center gap-1.5 p-1.5 bg-gray-50 hover:bg-gray-100 active:scale-95 border border-gray-200/50 rounded-xl transition-all duration-300 cursor-pointer shadow-sm"
            aria-label="Toggle navigation sidebar"
          >
            {orgLogo ? (
              <img
                src={orgLogo}
                alt="Org Logo"
                className="w-6.5 h-6.5 shrink-0 rounded-lg object-contain border border-primary/10 bg-white"
                onError={(e) => { e.target.style.display = "none"; e.target.nextSibling?.classList.remove("hidden"); }}
              />
            ) : null}
            <div className={`w-6.5 h-6.5 rounded-lg bg-gradient-to-br from-primary to-[var(--primary)] text-white font-bold flex items-center justify-center text-[10px] ${orgLogo ? "hidden" : ""}`}>
              {auth.organizationName ? auth.organizationName.charAt(0).toUpperCase() : "A"}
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
                placeholder="Search admin sections..."
                className="w-full pl-9 pr-3 py-2 text-sm text-[#000] font-semibold border border-[#B8B8B8] rounded-2xl focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all duration-300"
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
                      No matching sections
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right side icons */}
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
              {notifications.length > 0 && (
                <span className="absolute top-1 right-1 w-4.5 h-4.5 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-pulse border-2 border-white shadow-sm">
                  {notifications.length}
                </span>
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-gray-200/80 z-50 p-4 space-y-3">
                <div className="flex items-center justify-between border-b pb-2">
                  <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Notifications</h3>
                  {notifications.length > 0 && (
                    <button
                      onClick={() => setNotifications([])}
                      className="text-[10px] font-semibold text-violet-500 hover:text-primary hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  )}
                </div>
                
                <div className="max-h-60 overflow-y-auto space-y-2 no-scrollbar">
                  {notifications.length > 0 ? (
                    notifications.map((notif) => (
                      <div key={notif.id} className="group relative flex items-start gap-2 p-2 hover:bg-primary/5/50 rounded-xl transition-all duration-300">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-gray-700 leading-tight font-medium">{notif.text}</p>
                          <span className="text-[9px] text-gray-400 font-semibold">{notif.time}</span>
                        </div>
                        <button
                          onClick={() => dismissNotification(notif.id)}
                          className="text-[10px] text-gray-400 hover:text-red-500 cursor-pointer p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                          aria-label="Dismiss"
                        >
                          ✕
                        </button>
                      </div>
                    ))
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

          {/* Profile Icon + Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 myshadow rounded-lg py-1.5 pl-2 pr-2 sm:pr-3 hover:bg-gray-50 cursor-pointer"
              aria-haspopup="menu"
              aria-expanded={dropdownOpen}
            >
              {orgLogo ? (
                <img className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-primary/10 shadow-sm bg-white" src={orgLogo} alt="Org Logo" />
              ) : (
                <img className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover" src={profile} alt="Profile" />
              )}
              <div className="hidden sm:flex flex-col leading-tight">
                <span className="text-sm font-semibold text-gray-900 truncate max-w-[120px]">{auth.name}</span>
                <span className="text-xs font-medium text-gray-500">
                  {auth.role === "ORG_ADMIN" ? "ADMIN" : auth.role}
                </span>
              </div>
              <ChevronDown size={18} className="text-gray-600" />
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-3 w-64 sm:w-72 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-primary/10 z-50 overflow-hidden font-inter transform origin-top-right transition-all duration-300 ease-out"
              >
                {/* User Profile Header Card inside dropdown */}
                <div className="p-4 bg-gradient-to-r from-violet-500/10 to-indigo-500/10 border-b border-primary/10 flex items-center gap-3">
                  <img
                    className="w-10 h-10 rounded-full object-cover border-2 border-white shadow shrink-0"
                    src={profile}
                    alt="User Avatar"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-gray-900 truncate">
                      {auth?.name || "Admin"}
                    </h4>
                    <p className="text-[9px] text-primary font-semibold uppercase tracking-wider">
                      {role === "ORG_ADMIN" ? "ADMIN" : role}
                    </p>
                    <p className="text-xs text-gray-500 truncate mt-0.5" title={studentAuth?.email || auth?.user}>
                      {studentAuth?.email || auth?.user}
                    </p>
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
              placeholder="Search sections..."
              className="w-full pl-9 pr-3 py-2 text-sm text-[#000] font-semibold border border-[#B8B8B8] rounded-2xl focus:outline-none focus:ring-2 focus:ring-violet-500"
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

export default OrgAdminNavbar;

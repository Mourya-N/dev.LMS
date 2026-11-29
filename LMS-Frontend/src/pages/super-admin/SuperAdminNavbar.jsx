import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Bell, Lock, Search, X, ChevronDown, Home, Menu, KeyRound, Sun, Moon } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import axios from "axios";
import axiosInstance from "../../utils/axiosInstance";
import LogOutButton from "../../components/common-components/LogoutButton";
import profile from "../../assets/roundprofile.png";

function SuperAdminNavbar({ toggleMobileSidebar, isMobileSidebarOpen }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const { auth } = useAuth();
  const navigate = useNavigate();

  // Reset Password Modal state
  const [showModal, setShowModal] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme_superadmin") === "dark"
  );

  const toggleTheme = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    if (nextMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme_superadmin", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme_superadmin", "light");
    }
  };

  // Close dropdown on outside click or ESC
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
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
  }, [location.pathname]);

  const getHeaderTitle = () => {
    const p = location.pathname;
    if (p.includes("organizations")) return "Organizations";
    if (p.includes("org-admins")) return "Organization Admins";
    if (p.includes("courses")) return "Courses";
    if (p.includes("settings")) return "Settings";
    if (p === "/superadmin") return "Dashboard";
    return "";
  };

  // Send Reset Email
  const handleEmailResetSend = async () => {
    try {
      setResetLoading(true);
      const emailVal = auth?.user;
      await axiosInstance.post("/admins/request-reset-password", {
        email: emailVal,
      });
      toast.success("Password reset link sent to your email!");
      setShowModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send reset link.");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <>
      {!showModal && (
        <div className="sticky top-0 z-[100] w-full bg-white border-b border-gray-200">
        <div className="h-14 sm:h-16 px-3 sm:px-5 md:px-6 lg:px-8 xl:px-10 flex items-center justify-between gap-3">
          {/* Left: Menu + Home Button + Title */}
          <div className="min-w-0 flex items-center gap-2">
            {/* Mobile Menu Button */}
            <button
              onClick={toggleMobileSidebar}
              className="lg:hidden flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg transition text-gray-600 hover:text-primary"
              aria-label="Toggle menu"
              title="Menu"
            >
              <Menu size={20} />
            </button>

            {/* Home/Dashboard Button - Hide on dashboard */}
            {location.pathname !== "/superadmin" && (
              <button
                onClick={() => navigate("/superadmin")}
                className="flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg transition text-gray-600 hover:text-primary"
                aria-label="Go to Dashboard"
                title="Dashboard"
              >
                <Home size={20} />
              </button>
            )}

          </div>

          {/* Center: Search (desktop and up) */}
          <div className="hidden md:flex flex-1 justify-start max-w-xl">
            <div className="w-full">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search organizations, admins, courses..."
                  className="w-full pl-10 pr-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
                />
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Mobile Search button */}
            <button
              aria-label="Search"
              className="md:hidden inline-flex items-center justify-center rounded-lg p-2 hover:bg-gray-100 transition text-gray-600 hover:text-primary"
              onClick={() => setShowMobileSearch((s) => !s)}
            >
              {showMobileSearch ? <X size={20} /> : <Search size={20} />}
            </button>

            {/* Notifications */}
            <button
              aria-label="Notifications"
              className="inline-flex items-center justify-center rounded-lg p-2 hover:bg-gray-100 transition text-gray-600 hover:text-primary relative"
            >
              <Bell size={20} />
            </button>

            {/* Profile Dropdown */}
            <div className="relative ml-1" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen((d) => !d)}
                className="flex items-center gap-2 px-2 sm:px-3 py-1.5 hover:bg-gray-100 rounded-lg transition"
                aria-haspopup="menu"
                aria-expanded={dropdownOpen}
              >
                <img
                  src={profile}
                  alt="Profile"
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover"
                />
                <div className="hidden sm:flex flex-col gap-0.5 items-start">
                  <span className="text-sm font-semibold text-gray-900 truncate max-w-[100px]">
                    {auth?.name || "Admin"}
                  </span>
                  <span className="text-xs font-medium text-gray-500">Super Admin</span>
                </div>
                <ChevronDown size={18} className="hidden sm:block text-gray-600" />
              </button>

              {/* Dropdown Menu */}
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
                        {auth?.name || "Administrator"}
                      </h4>
                      <p className="text-[9px] text-primary font-semibold uppercase tracking-wider">
                        SUPER ADMIN
                      </p>
                      <p className="text-xs text-gray-500 truncate mt-0.5" title={auth?.user}>
                        {auth?.user}
                      </p>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="p-2 space-y-1">
                    <button
                      onClick={() => {
                        setShowModal(true);
                        setDropdownOpen(false);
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
          <div className="md:hidden px-3 pb-3 border-t border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                autoFocus
                type="text"
                placeholder="Search…"
                className="w-full pl-9 pr-3 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition"
              />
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
              ✕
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
              {auth?.user}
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

export default SuperAdminNavbar;

import React, { useState, useEffect } from "react";
import SuperAdminSidebar from "./SuperAdminSidebar";
import SuperAdminNavbar from "./SuperAdminNavbar";
import { Outlet } from "react-router-dom";

function SuperAdminHome() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme_superadmin") || "light";
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    return () => {
      document.documentElement.classList.remove("dark");
    };
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-[#FAFAFE] font-inter relative">
      {/* ── Dynamic background blobs ── */}
      <div className="blob-purple absolute -z-10 w-[700px] h-[700px] top-[-150px] left-[-80px]" />
      <div className="blob-rose absolute -z-10 w-[500px] h-[500px] top-[35%] right-[-100px]" />
      <div className="blob-amber absolute -z-10 w-[400px] h-[400px] bottom-[-60px] left-[40%]" />

      {/* Sidebar */}
      <div>
        {/* Mobile/Tablet Sidebar (Slide-in) */}
        <div
          className={`fixed top-0 left-0 z-50 h-full w-[280px] bg-white shadow-2xl transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${
            isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <SuperAdminSidebar />
        </div>

        {/* Desktop Sidebar */}
        <div className="w-[240px] h-screen fixed hidden lg:block z-30">
          <SuperAdminSidebar />
        </div>

        {/* Overlay */}
        <div
          className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden transition-all duration-500 ${
            isSidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
          onClick={() => setIsSidebarOpen(false)}
        />
      </div>

      {/* Main Content */}
      <div className="ml-0 lg:ml-[240px] lg:w-[calc(100%-240px)] w-full flex flex-col h-screen overflow-hidden">
        <div className="relative w-full z-20">
          <SuperAdminNavbar toggleMobileSidebar={toggleSidebar} />
        </div>
        <div className="flex-1 w-full overflow-y-auto dashboard-content-workspace">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

export default SuperAdminHome;

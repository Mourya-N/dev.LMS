import React, { useState, useEffect } from "react";
import OrgAdminSidebar from "./OrgAdminSidebar";
import { Outlet } from "react-router-dom";
import OrgAdminNavbar from "./OrgAdminNavbar";

function OrgAdminHome() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(() => {
    const saved = localStorage.getItem("sidebar-pinned-admin");
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme_orgadmin") || "light";
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    return () => {
      document.documentElement.classList.remove("dark");
    };
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const toggleCollapse = () => {
    setIsPinned((prev) => {
      const newVal = !prev;
      localStorage.setItem("sidebar-pinned-admin", JSON.stringify(newVal));
      return newVal;
    });
  };

  const isCollapsed = !(isHovered || isPinned);

  return (
    <div className="flex h-screen overflow-hidden bg-[#FAFAFE] font-inter relative">
      {/* ── Dynamic background blobs ── */}
      <div className="blob-purple absolute -z-10 w-[650px] h-[650px] top-[-120px] right-[-80px]" />
      <div className="blob-rose absolute -z-10 w-[500px] h-[500px] top-[40%] left-[-100px]" />
      <div className="blob-amber absolute -z-10 w-[400px] h-[400px] bottom-[-60px] right-[25%]" />
      {/* Sidebar Containers */}
      <div>
        {/* Mobile/Tablet Sidebar (Slide-in) */}
        <div
          className={`fixed top-0 left-0 z-50 h-full w-[280px] bg-white shadow-2xl transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          <OrgAdminSidebar
            isCollapsed={false}
            onToggleCollapse={() => setIsSidebarOpen(false)}
            onLogoClick={() => setIsSidebarOpen(false)}
          />
        </div>

        {/* Desktop Sidebar (Static only on lg and above) */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={`h-screen fixed hidden lg:block z-30 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${isCollapsed ? "w-[88px]" : "w-[260px]"
            }`}
        >
          <OrgAdminSidebar
            isCollapsed={isCollapsed}
            onToggleCollapse={toggleCollapse}
            onLogoClick={toggleCollapse}
          />
        </div>

        {/* Overlay (Click outside to close) with fade & blur */}
        <div
          className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden transition-all duration-500 ${isSidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            }`}
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      </div>

      {/* Main Content */}
      <div
        className={`ml-0 flex flex-col h-screen overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] w-full
          ${isCollapsed ? "lg:ml-[88px] lg:w-[calc(100%-88px)]" : "lg:ml-[260px] lg:w-[calc(100%-260px)]"}
        `}
      >
        <div className="relative w-full z-20">
          <OrgAdminNavbar toggleSidebar={toggleSidebar} />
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

export default OrgAdminHome;

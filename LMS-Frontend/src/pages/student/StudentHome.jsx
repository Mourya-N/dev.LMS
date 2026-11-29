import React, { useEffect, useState } from "react";
import StudentSidebar from "./StudentSidebar";
import { Outlet, useLocation } from "react-router-dom";
import StudentNavbar from "./StudentNavbar";
import ChatbotButton from "../../components/student-components/ChatbotButton";
import ChatbotModal from "../../components/student-components/ChatbotModal";

function StudentHome() {
  const location = useLocation();
  const isAttemptingAssignment = location.pathname.includes("/assignments/attempt/");

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(() => {
    const saved = localStorage.getItem("sidebar-pinned");
    return saved ? JSON.parse(saved) : false;
  });

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme_student") || "light";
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
      localStorage.setItem("sidebar-pinned", JSON.stringify(newVal));
      return newVal;
    });
  };

  const toggleChat = () => setIsChatOpen(!isChatOpen);

  const isCollapsed = !(isHovered || isPinned);
  return (
    <div className="flex h-screen overflow-hidden bg-[#FAFAFE] font-inter relative">
      {/* ── Dynamic background blobs ── */}
      <div className="blob-purple absolute -z-10 w-[600px] h-[600px] top-[-100px] left-[-100px]" />
      <div className="blob-rose absolute -z-10 w-[500px] h-[500px] top-[30%] right-[-80px]" />
      <div className="blob-amber absolute -z-10 w-[450px] h-[450px] bottom-[-80px] left-[30%]" />
      {/* Sidebar Containers */}
      <div>
        {/* Mobile/Tablet Sidebar (Slide-in) */}
        <div
          className={`fixed top-0 left-0 z-50 h-full w-[280px] bg-white shadow-2xl transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          <StudentSidebar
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
          <StudentSidebar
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
        <div className="relative w-full z-[35]">
          <StudentNavbar toggleSidebar={toggleSidebar} />
        </div>
        <div className="flex-1 w-full overflow-y-auto dashboard-content-workspace">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-8">
            <Outlet />
          </div>
        </div>
      </div>

      {/* Chatbot Container — hidden on assignment attempt page */}
      {!isAttemptingAssignment && (
        <div
          className={`fixed bottom-0 right-0 z-[10000] transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] pointer-events-none left-0
            ${isCollapsed ? "lg:left-[88px]" : "lg:left-[260px]"}
          `}
        >
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 relative h-15">
            <div className="absolute bottom-4 right-4 sm:right-6 lg:right-8 pointer-events-auto flex flex-col items-end gap-2">
              <ChatbotModal isOpen={isChatOpen} onClose={toggleChat} />
              <ChatbotButton onClick={toggleChat} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentHome;

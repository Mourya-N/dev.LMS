import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  MdDashboard,
  MdGroups,
  MdSchool,
  MdAssignment,
  MdCalendarToday,
  MdPayments,
  MdLibraryBooks,
  MdCardMembership,
  MdSupportAgent,
  MdInsights,
  MdSettings,
  MdVideoLibrary,
  MdLogout,
  MdAccountBalance,
  MdPeople,
  MdBusinessCenter,
} from "react-icons/md";
import { ChevronLeft, ChevronDown, Code2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useOrg } from "../../context/OrgContext";
import SideOption from "../../components/common-components/SideOption";

function OrgAdminSidebar({ isCollapsed, onToggleCollapse, onLogoClick }) {
  const location = useLocation();
  const { auth } = useAuth();
  const { orgLogo } = useOrg();

  const getActiveOption = () => {
    if (location.pathname.includes("/payments")) return "Payments";
    if (location.pathname.includes("/reports")) return "Reports";
    if (location.pathname.includes("/leaderboard")) return "Leaderboard";
    if (location.pathname === "/orgadmin") return "Dashboard";
    if (location.pathname.includes("/exams")) return "Exams";
    if (location.pathname.includes("/students")) return "Students";
    if (location.pathname.includes("/video-library")) return "Media Library";
    if (location.pathname.includes("/courses")) return "Courses";
    if (location.pathname.includes("/certificates")) return "Certificates";
    if (location.pathname.includes("/question-bank")) return "Question Bank";
    if (location.pathname.includes("/analytics")) return "Analytics";
    if (location.pathname.includes("/settings")) return "Settings";
    if (location.pathname.includes("/maang")) return "MAANG+MNC Paper Bank";
    if (location.pathname.includes("/jobs")) return "Jobs";
    if (location.pathname.includes("/branding")) return "Branding";
    if (location.pathname.includes("/community")) return "Community";
    if (location.pathname.includes("/coding-lab")) return "Coding Labs";
    return "";
  };

  const activeOption = getActiveOption();
  const [isReportsOpen, setIsReportsOpen] = React.useState(location.pathname.includes("/reports"));
  const [isPaymentsOpen, setIsPaymentsOpen] = React.useState(location.pathname.includes("/payments"));

  React.useEffect(() => {
    if (location.pathname.includes("/reports")) {
      setIsReportsOpen(true);
    }
    if (location.pathname.includes("/payments")) {
      setIsPaymentsOpen(true);
    }
  }, [location.pathname]);

  return (
    <div className="relative h-full w-full font-inter flex flex-col items-center py-6 gap-6 bg-white/85 backdrop-blur-md border-r border-slate-200/80 overflow-y-auto no-scrollbar">


      <button
        onClick={onLogoClick}
        className={`flex items-center w-full overflow-hidden relative text-left cursor-pointer border-0 bg-transparent outline-none focus:outline-none transition-all duration-300 ${isCollapsed ? "justify-center px-0" : "justify-start gap-3 px-4"} min-h-[44px]`}
        aria-label="Pin sidebar"
      >
        {/* Org Logo or Initial */}
        {orgLogo ? (
          <img
            src={orgLogo}
            alt="Org Logo"
            className={`shrink-0 rounded-xl object-contain border border-primary/10 shadow-md shadow-primary/10 bg-white transition-all duration-300 hover:rotate-12 ${isCollapsed ? "w-14 h-14" : "w-10 h-10"}`}
            onError={(e) => { e.target.style.display = "none"; e.target.nextSibling?.classList.remove("hidden"); }}
          />
        ) : null}
        <div
          className={`shrink-0 rounded-xl bg-primary text-white font-bold flex items-center justify-center border border-primary/20 shadow-sm transition-all duration-300 ${orgLogo ? "hidden" : ""} ${isCollapsed ? "w-14 h-14 text-2xl" : "w-10 h-10 text-lg"}`}
        >
          {auth.organizationName ? auth.organizationName.charAt(0).toUpperCase() : "A"}
        </div>
        <div className={`transition-all duration-300 ease-in-out overflow-hidden flex flex-col ${isCollapsed ? "hidden" : "w-auto opacity-100"}`}>
          <h3 className="font-bold text-[17px] text-black truncate whitespace-nowrap leading-tight">
            {auth.organizationName || "Admin Portal"}
          </h3>
          <span className="text-[9px] text-gray-400 uppercase tracking-wider font-semibold truncate whitespace-nowrap mt-0.5">{auth.name}</span>
        </div>
      </button>

      {/* Sidebar Options */}
      <div className="options w-full px-3 flex flex-col gap-0.5">
        <Link to="/orgadmin">
          <SideOption
            text="Admin Dashboard"
            Icon={MdDashboard}
            isActive={activeOption === "Dashboard"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/orgadmin/courses">
          <SideOption
            text="Courses"
            Icon={MdLibraryBooks}
            isActive={activeOption === "Courses"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/orgadmin/students">
          <SideOption
            text="Students"
            Icon={MdSchool}
            isActive={activeOption === "Students"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/orgadmin/leaderboard">
          <SideOption
            text="Leaderboard"
            Icon={MdGroups}
            isActive={activeOption === "Leaderboard"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/orgadmin/exams">
          <SideOption
            text="Exams"
            Icon={MdAssignment}
            isActive={activeOption === "Exams"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/orgadmin/coding-lab">
          <SideOption
            text="Coding Labs"
            Icon={Code2}
            isActive={activeOption === "Coding Labs"}
            isCollapsed={isCollapsed}
          />
        </Link>

        {/* Reports Section with Sub-Sidebar */}
        {isCollapsed ? (
          <Link to="/orgadmin/reports/exams">
            <SideOption
              text="Reports"
              Icon={MdInsights}
              isActive={activeOption === "Reports"}
              isCollapsed={isCollapsed}
            />
          </Link>
        ) : (
          <div className="w-full flex flex-col">
            <button
              onClick={() => setIsReportsOpen(!isReportsOpen)}
              className={`w-full text-left focus:outline-none transition-all duration-300 ${
                activeOption === "Reports" ? "bg-primary/5/50" : ""
               }`}
            >
              <SideOption
                text="Reports"
                Icon={MdInsights}
                isActive={activeOption === "Reports"}
                isCollapsed={isCollapsed}
              />
            </button>

            {isReportsOpen && (
              <div className="pl-4 flex flex-col gap-1 mt-1 border-l border-gray-200 ml-6 mb-2">
                <Link to="/orgadmin/reports/assignments" className="w-full">
                  <div className={`flex items-center px-3 py-2 rounded-xl text-[14px] font-medium transition-all duration-300 ${
                    location.pathname.includes("/reports/assignments")
                      ? "text-primary bg-primary/5"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}>
                    <span>Assignment Reports</span>
                  </div>
                </Link>
                <Link to="/orgadmin/reports/exams" className="w-full">
                  <div className={`flex items-center px-3 py-2 rounded-xl text-[14px] font-medium transition-all duration-300 ${
                    location.pathname.includes("/reports/exams")
                      ? "text-primary bg-primary/5"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}>
                    <span>Exam Reports</span>
                  </div>
                </Link>
              </div>
            )}
          </div>
        )}

        <Link to="/orgadmin/question-bank">
          <SideOption
            text="Question Bank"
            Icon={MdAccountBalance}
            isActive={activeOption === "Question Bank"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/orgadmin/video-library">
          <SideOption
            text="Media Library"
            Icon={MdVideoLibrary}
            isActive={activeOption === "Media Library"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/orgadmin/maang">
          <SideOption
            text="MAANG+MNC Paper Bank"
            Icon={MdVideoLibrary}
            isActive={activeOption === "MAANG+MNC Paper Bank"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/orgadmin/jobs">
          <SideOption
            text="Jobs"
            Icon={MdBusinessCenter}
            isActive={activeOption === "Jobs"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/orgadmin/community">
          <SideOption
            text="Community"
            Icon={MdPeople}
            isActive={activeOption === "Community"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/orgadmin/branding">
          <SideOption
            text="Branding & Logo"
            Icon={MdSettings}
            isActive={activeOption === "Branding"}
            isCollapsed={isCollapsed}
          />
        </Link>

        {/* Payments Section with Sub-Sidebar */}
        {isCollapsed ? (
          <Link to="/orgadmin/payments/reports">
            <SideOption
              text="Payments"
              Icon={MdPayments}
              isActive={activeOption === "Payments"}
              isCollapsed={isCollapsed}
            />
          </Link>
        ) : (
          <div className="w-full flex flex-col">
            <button
              onClick={() => setIsPaymentsOpen(!isPaymentsOpen)}
              className={`w-full text-left focus:outline-none transition-all duration-300 ${
                activeOption === "Payments" ? "bg-primary/5/50" : ""
               }`}
            >
              <SideOption
                text="Payments"
                Icon={MdPayments}
                isActive={activeOption === "Payments"}
                isCollapsed={isCollapsed}
              />
            </button>

            {isPaymentsOpen && (
              <div className="pl-4 flex flex-col gap-1 mt-1 border-l border-gray-200 ml-6 mb-2">
                <Link to="/orgadmin/payments/reports" className="w-full">
                  <div className={`flex items-center px-3 py-2 rounded-xl text-[14px] font-medium transition-all duration-300 ${
                    location.pathname.includes("/payments/reports") || location.pathname === "/orgadmin/payments"
                      ? "text-primary bg-primary/5"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}>
                    <span>Reports</span>
                  </div>
                </Link>
                <Link to="/orgadmin/payments/configuration" className="w-full">
                  <div className={`flex items-center px-3 py-2 rounded-xl text-[14px] font-medium transition-all duration-300 ${
                    location.pathname.includes("/payments/configuration")
                      ? "text-primary bg-primary/5"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  }`}>
                    <span>Configuration</span>
                  </div>
                </Link>
              </div>
            )}
          </div>
        )}

        <Link to="/orgadmin/certificates">
          <SideOption
            text="Certificates"
            Icon={MdCardMembership}
            isActive={activeOption === "Certificates"}
            isCollapsed={isCollapsed}
          />
        </Link>
      </div>

    </div>
  );
}

export default OrgAdminSidebar;

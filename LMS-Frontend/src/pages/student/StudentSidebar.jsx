import React from "react";
import { Link, useLocation } from "react-router-dom";
import SideOption from "../../components/common-components/SideOption";
import profile from "../../assets/roundprofile.png";
import { useAuth } from "../../context/AuthContext";
import { useOrg } from "../../context/OrgContext";

import {
  LayoutDashboard,
  BookOpen,
  Compass,
  FileText,
  FileSignature,
  CalendarDays,
  BadgeCheck,
  Settings,
  Mic,
  Users,
  Code,
  FilePlus2,
  Archive,
  Briefcase,
  ChevronLeft,
} from "lucide-react";

function StudentSidebar({ isCollapsed, onToggleCollapse, onLogoClick }) {
  const location = useLocation();
  const { studentAuth, auth } = useAuth();
  const { orgLogo, orgName } = useOrg();
  const role = auth?.role || studentAuth?.role || "USER";

  const getActiveOption = () => {
    if (location.pathname === "/student") return "Dashboard";
    if (location.pathname.includes("active-courses")) return "Active Courses";
    if (location.pathname.includes("courses")) return "Courses";
    if (location.pathname.includes("assignments")) return "Assignments";
    if (location.pathname.includes("exams")) return "Exams";
    if (location.pathname.includes("interviews")) return "AI Mock Interviews";
    if (location.pathname.includes("community")) return "Community";
    if (location.pathname.includes("coding-lab")) return "Coding Lab";
    if (location.pathname.includes("resume-builder")) return "Resume Builder";
    if (location.pathname.includes("maang")) return "MAANG+MNC Paper Bank";
    if (location.pathname.includes("certificates")) return "Certificates";
    if (location.pathname.includes("jobs")) return "Jobs";
    if (location.pathname.includes("settings")) return "Settings";
    return "";
  };

  const activeOption = getActiveOption();

  return (
    <div className="relative h-full w-full font-inter flex flex-col items-center py-6 gap-6 bg-white/85 backdrop-blur-md border-r border-slate-200/80 overflow-y-auto no-scrollbar">
      


      <button
        onClick={onLogoClick}
        className={`flex items-center w-full overflow-hidden relative text-left cursor-pointer border-0 bg-transparent outline-none focus:outline-none transition-all duration-300 ${isCollapsed ? "justify-center px-0" : "justify-start gap-3 px-4"} min-h-[44px]`}
        aria-label="Pin sidebar"
      >
        {orgLogo ? (
          <img
            className={`shrink-0 rounded-xl object-contain border border-primary/10 shadow-md shadow-primary/10 bg-white transition-all duration-300 hover:rotate-12 ${isCollapsed ? "w-14 h-14" : "w-10 h-10"}`}
            src={orgLogo}
            alt="Logo"
            onError={(e) => { e.target.style.display = "none"; e.target.nextSibling?.classList.remove("hidden"); }}
          />
        ) : null}
        <div
          className={`shrink-0 rounded-xl bg-primary text-white font-bold flex items-center justify-center border border-primary/20 shadow-sm transition-all duration-300 ${orgLogo ? "hidden" : ""} ${isCollapsed ? "w-14 h-14 text-2xl" : "w-10 h-10 text-lg"}`}
        >
          {orgName ? orgName.charAt(0).toUpperCase() : "L"}
        </div>
        <div className={`transition-all duration-300 ease-in-out overflow-hidden flex flex-col ${isCollapsed ? "hidden" : "w-auto opacity-100"}`}>
          <h3 className="font-bold text-[17px] text-black truncate whitespace-nowrap leading-tight">
            {orgName || "LMS Portal"}
          </h3>
          <span className="text-[9px] text-gray-400 uppercase tracking-wider font-semibold whitespace-nowrap mt-0.5">Student Hub</span>
        </div>
      </button>

      {/* Sidebar Options */}
      <div className="options w-full px-3 flex flex-col gap-0.5">
        <Link to="/student">
          <SideOption
            text="Dashboard"
            Icon={LayoutDashboard}
            isActive={activeOption === "Dashboard"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/student/active-courses">
          <SideOption
            text="Active Courses"
            Icon={BookOpen}
            isActive={activeOption === "Active Courses"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/student/courses">
          <SideOption
            text="Courses"
            Icon={Compass}
            isActive={activeOption === "Courses"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/student/assignments">
          <SideOption
            text="Assignments"
            Icon={FileText}
            isActive={activeOption === "Assignments"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/student/exams">
          <SideOption
            text="Exams"
            Icon={FileSignature}
            isActive={activeOption === "Exams"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/student/interviews">
          <SideOption
            text="AI Mock Interviews"
            Icon={Mic}
            isActive={activeOption === "AI Mock Interviews"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/student/community">
          <SideOption
            text="Community"
            Icon={Users}
            isActive={activeOption === "Community"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/student/coding-lab">
          <SideOption
            text="Coding Lab"
            Icon={Code}
            isActive={activeOption === "Coding Lab"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/student/resume-builder">
          <SideOption
            text="Resume Builder"
            Icon={FilePlus2}
            isActive={activeOption === "Resume Builder"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/student/maang">
          <SideOption
            text="MAANG+MNC Paper Bank"
            Icon={Archive}
            isActive={activeOption === "MAANG+MNC Paper Bank"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/student/certificates">
          <SideOption
            text="Certificates"
            Icon={BadgeCheck}
            isActive={activeOption === "Certificates"}
            isCollapsed={isCollapsed}
          />
        </Link>

        <Link to="/student/jobs">
          <SideOption
            text="Jobs"
            Icon={Briefcase}
            isActive={activeOption === "Jobs"}
            isCollapsed={isCollapsed}
          />
        </Link>
      </div>


    </div>
  );
}

export default StudentSidebar;

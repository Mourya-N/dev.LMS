import React from "react";
import { Link, useLocation } from "react-router-dom";
import SideOption from "../../components/common-components/SideOption";
import {
  LayoutDashboard,
  Building,
  Users,
  BookOpen,
  Settings,
  HardDrive,
  Shield,
} from "lucide-react";

function SuperAdminSidebar() {
  const location = useLocation();

  const getActiveOption = () => {
    if (location.pathname.includes("admin-requests")) return "Admin Requests";
    if (location.pathname === "/superadmin") return "Dashboard";
    if (location.pathname.includes("admin-management")) return "Admin Management";
    if (location.pathname.includes("org-admins")) return "Org Admins";
    if (location.pathname.includes("organizations")) return "Organizations";
    if (location.pathname.includes("courses")) return "Courses";
    if (location.pathname.includes("storage")) return "Storage";
    if (location.pathname.includes("settings")) return "Settings";
    return "";
  };

  const activeOption = getActiveOption();

  return (
    <div className="relative h-full w-full font-inter flex flex-col items-center py-6 gap-6 bg-white/85 backdrop-blur-md border-r border-slate-200/80 overflow-y-auto no-scrollbar">

      {/* Logo / Brand */}
      <div className="flex items-center gap-3 px-4 w-full">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
          style={{ background: "linear-gradient(135deg, var(--primary) 0%, #7B3FE4 100%)" }}
        >
          <Shield size={18} className="text-white" />
        </div>
        <div>
          <h3 className="font-bold text-[15px] text-slate-800 leading-tight">Super Admin</h3>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Control Panel</span>
        </div>
      </div>

      {/* Divider */}
      <div className="w-full px-4">
        <div className="h-px bg-slate-100 w-full" />
      </div>

      {/* Sidebar Options */}
      <div className="options w-full px-3 flex flex-col gap-0.5">
        <Link to="/superadmin">
          <SideOption
            text="Dashboard"
            Icon={LayoutDashboard}
            isActive={activeOption === "Dashboard"}
          />
        </Link>

        <Link to="/superadmin/organizations">
          <SideOption
            text="Organizations"
            Icon={Building}
            isActive={activeOption === "Organizations"}
          />
        </Link>

        <Link to="/superadmin/org-admins">
          <SideOption
            text="Org Admins"
            Icon={Users}
            isActive={activeOption === "Org Admins"}
          />
        </Link>

        <Link to="/superadmin/courses">
          <SideOption
            text="Courses"
            Icon={BookOpen}
            isActive={activeOption === "Courses"}
          />
        </Link>

        <Link to="/superadmin/storage">
          <SideOption
            text="Storage"
            Icon={HardDrive}
            isActive={activeOption === "Storage"}
          />
        </Link>

        <Link to="/superadmin/settings">
          <SideOption
            text="Settings"
            Icon={Settings}
            isActive={activeOption === "Settings"}
          />
        </Link>
      </div>
    </div>
  );
}

export default SuperAdminSidebar;

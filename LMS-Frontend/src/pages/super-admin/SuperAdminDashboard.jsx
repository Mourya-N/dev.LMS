import React, { useEffect, useState } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, LineChart, Line,
  Cell, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  getRecentActivities,
  getTotalOrganizations,
  pendingCount,
} from "../../services/AdminService";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/common-components/PageHeader";
import {
  LayoutDashboard, Building2, Users, BookOpen,
  Clock, TrendingUp, ArrowUpRight, ChevronRight,
  Activity, AlertCircle, CheckCircle2, Loader2,
} from "lucide-react";

const PIE_COLORS = ["#9D5CFF", "#F59E0B", "#10B981", "#EC4899", "#6366F1", "#F43F5E"];

function SuperAdminDashboard() {
  const navigate = useNavigate();

  const [activities, setActivities] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [orgCount, setOrgCount] = useState(0);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const pageSize = 5;

  const getActivities = async (pageNum = 0) => {
    try {
      const response = await getRecentActivities(pageNum, pageSize);
      setActivities(response.data.content || []);
      setTotalPages(response.data.totalPages);
      setPage(pageNum);
    } catch (error) {
      setActivities([]);
    }
  };

  const OrganizationCount = async () => {
    try {
      const response = await getTotalOrganizations();
      setOrgCount(response.data.totalOrganizations);
    } catch (error) {
      setOrgCount(0);
    }
  };

  const getPendingRequests = async () => {
    try {
      const response = await pendingCount();
      setPendingRequestsCount(response.data.pendingOrgAdminRequests);
    } catch (error) {
      setPendingRequestsCount(0);
    }
  };

  const getVisiblePages = (totalPages, currentPage, maxVisible = 7) => {
    let start = 0, end = totalPages;
    if (totalPages > maxVisible) {
      if (currentPage <= Math.floor(maxVisible / 2)) { start = 0; end = maxVisible; }
      else if (currentPage >= totalPages - Math.ceil(maxVisible / 2)) { start = totalPages - maxVisible; end = totalPages; }
      else { start = currentPage - Math.floor(maxVisible / 2); end = start + maxVisible; }
    }
    return Array.from({ length: end - start }, (_, i) => i + start);
  };

  useEffect(() => {
    Promise.all([getActivities(0), OrganizationCount(), getPendingRequests()])
      .finally(() => setLoading(false));
  }, []);

  const courseData = [
    { name: "Java", students: 300 }, { name: "React", students: 420 },
    { name: "Spring", students: 280 }, { name: "Python", students: 500 },
    { name: "DevOps", students: 220 },
  ];

  const userGrowthData = [
    { month: "Jan", users: 200 }, { month: "Feb", users: 250 },
    { month: "Mar", users: 310 }, { month: "Apr", users: 400 },
    { month: "May", users: 520 }, { month: "Jun", users: 610 },
    { month: "Jul", users: 720 },
  ];

  const categoryData = [
    { name: "Development", value: 50 },
    { name: "Design", value: 30 },
    { name: "Marketing", value: 20 },
  ];

  const issues = [
    { title: "Login bug", status: "Open", reportedBy: "Student A" },
    { title: "Exam timer glitch", status: "In Progress", reportedBy: "Instructor B" },
    { title: "Certificate not generated", status: "Resolved", reportedBy: "Org Admin" },
  ];

  const statusIcon = (status) => {
    if (status === "Resolved") return <CheckCircle2 className="w-3 h-3" />;
    if (status === "In Progress") return <Loader2 className="w-3 h-3 animate-spin" />;
    return <AlertCircle className="w-3 h-3" />;
  };

  const StatSkeleton = () => (
    <div className="h-9 w-24 skeleton mb-2" />
  );

  return (
    <div className="w-full py-6 min-h-screen font-inter">
      {/* Page Header */}
      <PageHeader
        title="Super Admin Dashboard"
        subtitle="System-wide oversight, organization manager, and analytics."
        icon={LayoutDashboard}
      />

      {/* ── Stats Row — Bento 12-col grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 mb-5">

        {/* Total Organizations — accent purple */}
        <div className="bento-card bento-card-accent bento-animate delay-100 lg:col-span-4 p-6 flex flex-col justify-between min-h-[160px]">
          <div className="absolute -top-6 -right-6 w-28 h-28 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center mb-3">
              <Building2 className="w-4.5 h-4.5 text-white" />
            </div>
            <p className="bento-label text-violet-200">Total Organizations</p>
            {loading ? <StatSkeleton /> : (
              <p className="bento-stat text-white bento-stat-num delay-200">{orgCount}</p>
            )}
          </div>
          <button
            onClick={() => navigate("/superadmin/organizations")}
            className="relative flex items-center gap-1 text-xs font-semibold text-violet-200 hover:text-white transition-colors self-start group mt-3"
          >
            View All <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

        {/* Pending Requests — amber */}
        <div className="bento-card bento-card-amber bento-animate delay-150 lg:col-span-4 p-6 flex flex-col justify-between min-h-[160px]">
          <div>
            <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center mb-3">
              <Clock className="w-4.5 h-4.5 text-amber-600" />
            </div>
            <p className="bento-label text-amber-600/80">Pending Requests</p>
            {loading ? <StatSkeleton /> : (
              <p className="bento-stat text-amber-700 bento-stat-num delay-250">{pendingRequestsCount}</p>
            )}
          </div>
          <button
            onClick={() => navigate("/superadmin/org-admins")}
            className="flex items-center gap-1 text-xs font-semibold text-amber-600 hover:text-amber-800 transition-colors self-start group mt-3"
          >
            View requests <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* User Growth — blue */}
        <div className="bento-card bento-card-blue bento-animate delay-200 lg:col-span-4 p-6 flex flex-col justify-between min-h-[160px]">
          <div>
            <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center mb-3">
              <Users className="w-4.5 h-4.5 text-blue-600" />
            </div>
            <p className="bento-label text-blue-600/80">Registered Users</p>
            {loading ? <StatSkeleton /> : (
              <p className="bento-stat text-blue-700 bento-stat-num delay-300">783</p>
            )}
          </div>
          <div className="flex items-center gap-1 mt-3">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[11px] font-semibold text-emerald-600">+12% this month</span>
          </div>
        </div>
      </div>

      {/* ── Main Bento Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

        {/* User Growth Line Chart — 7 cols */}
        <div className="bento-card bento-animate delay-200 lg:col-span-7 p-6">
          <h2 className="bento-section-title">
            <TrendingUp className="w-4.5 h-4.5 text-primary" />
            Monthly User Growth
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={userGrowthData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9D5CFF" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#9D5CFF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" stroke="#CBD5E1" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#CBD5E1" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: "16px", border: "1px solid #E2E8F0", fontSize: "12px", boxShadow: "0 4px 16px rgba(0,0,0,0.08)" }}
              />
              <Area type="monotone" dataKey="users" stroke="#9D5CFF" strokeWidth={2.5} fill="url(#userGrad)" dot={{ r: 4, fill: "#9D5CFF", strokeWidth: 0 }} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activities — 5 cols */}
        <div className="bento-card bento-animate delay-250 lg:col-span-5 p-6 flex flex-col">
          <h2 className="bento-section-title">
            <Activity className="w-4.5 h-4.5 text-primary" />
            Recent Activities
          </h2>

          <ul className="space-y-2.5 flex-grow min-h-[180px]">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <li key={i} className="h-8 skeleton" />
              ))
            ) : activities.length === 0 ? (
              <li className="text-xs text-slate-400 italic py-4 text-center">No recent activities</li>
            ) : (
              activities.map((activity, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 text-xs leading-tight py-2.5 border-b border-slate-50 last:border-0"
                  style={{ animation: `fadeUp 0.4s ease both`, animationDelay: `${index * 60}ms` }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <span className="flex-grow">
                    <span className="font-medium text-slate-700">{activity.action}</span>
                    <span className="block text-[10px] text-slate-400 mt-0.5">
                      {new Date(activity.timestamp).toLocaleString()}
                    </span>
                  </span>
                </li>
              ))
            )}
          </ul>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-3 flex items-center justify-center gap-1 pt-3 border-t border-slate-100">
              <button
                onClick={() => getActivities(Math.max(page - 1, 0))}
                disabled={page === 0}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all ${page === 0 ? "bg-slate-50 text-slate-300 cursor-not-allowed border-slate-100" : "bg-white text-slate-600 hover:bg-slate-50 border-slate-200 cursor-pointer"}`}
              >«</button>
              {getVisiblePages(totalPages, page, 5).map((i) => (
                <button
                  key={i}
                  onClick={() => getActivities(i)}
                  className={`w-7 h-7 text-xs font-semibold rounded-xl transition-all ${i === page ? "bg-primary text-white shadow-sm" : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"}`}
                >{i + 1}</button>
              ))}
              <button
                onClick={() => getActivities(Math.min(page + 1, totalPages - 1))}
                disabled={page === totalPages - 1}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all ${page === totalPages - 1 ? "bg-slate-50 text-slate-300 cursor-not-allowed border-slate-100" : "bg-white text-slate-600 hover:bg-slate-50 border-slate-200 cursor-pointer"}`}
              >»</button>
            </div>
          )}
        </div>

        {/* Course Enrollments Bar Chart — 7 cols */}
        <div className="bento-card bento-animate delay-300 lg:col-span-7 p-6">
          <h2 className="bento-section-title">
            <BookOpen className="w-4.5 h-4.5 text-primary" />
            Course Enrollments
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={courseData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#9D5CFF" stopOpacity={1} />
                  <stop offset="100%" stopColor="#7B3FE4" stopOpacity={0.8} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#CBD5E1" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="#CBD5E1" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: "16px", border: "1px solid #E2E8F0", fontSize: "12px", boxShadow: "0 4px 16px rgba(0,0,0,0.08)" }}
              />
              <Bar dataKey="students" fill="url(#barGrad)" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Reported Issues — 5 cols */}
        <div className="bento-card bento-animate delay-350 lg:col-span-5 p-6">
          <h2 className="bento-section-title">
            <AlertCircle className="w-4.5 h-4.5 text-primary" />
            Reported Issues
          </h2>
          <ul className="space-y-3">
            {issues.map((issue, index) => (
              <li
                key={index}
                className="flex justify-between items-start rounded-2xl p-3.5 bg-slate-50/80 border border-slate-100/80 hover:bg-slate-50 transition-colors"
                style={{ animation: `fadeUp 0.4s ease both`, animationDelay: `${400 + index * 80}ms` }}
              >
                <div className="flex items-start gap-2.5">
                  <div className={`mt-0.5 shrink-0 ${issue.status === "Resolved" ? "text-emerald-500" : issue.status === "In Progress" ? "text-amber-500" : "text-red-400"}`}>
                    {statusIcon(issue.status)}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 text-sm">{issue.title}</div>
                    <div className="text-[10px] text-slate-400 font-medium mt-0.5">By: {issue.reportedBy}</div>
                  </div>
                </div>
                <span className={`text-[10px] px-2.5 py-1 rounded-full font-semibold shrink-0 ml-2 ${
                  issue.status === "Resolved"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                    : issue.status === "In Progress"
                    ? "bg-amber-50 text-amber-700 border border-amber-100"
                    : "bg-red-50 text-red-700 border border-red-100"
                }`}>{issue.status}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Category Pie — 5 cols */}
        <div className="bento-card bento-animate delay-400 lg:col-span-5 p-6">
          <h2 className="bento-section-title">
            <Activity className="w-4.5 h-4.5 text-primary" />
            Course Categories
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {categoryData.map((_, index) => (
                  <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: "16px", border: "1px solid #E2E8F0", fontSize: "12px" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-x-4 gap-y-2 justify-center mt-2">
            {categoryData.map((entry, index) => (
              <div key={index} className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: PIE_COLORS[index % PIE_COLORS.length] }} />
                {entry.name}
              </div>
            ))}
          </div>
        </div>

        {/* Total Courses Stat — 7 cols */}
        <div className="bento-card bento-card-emerald bento-animate delay-450 lg:col-span-7 p-6 flex items-center gap-6">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6 text-emerald-600" />
          </div>
          <div>
            <p className="bento-label text-emerald-600/80">Total Published Courses</p>
            <p className="bento-stat text-emerald-700 bento-stat-num">56</p>
            <p className="text-xs text-emerald-600/70 mt-1">Across all organizations</p>
          </div>
          <button
            onClick={() => navigate("/superadmin/courses")}
            className="ml-auto flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-800 transition-colors group"
          >
            Manage <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default SuperAdminDashboard;

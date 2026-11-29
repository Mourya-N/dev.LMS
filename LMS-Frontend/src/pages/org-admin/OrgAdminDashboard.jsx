import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, LineChart, Line, AreaChart, Area,
} from "recharts";
import {
  LayoutDashboard, BookOpen, Users, IndianRupee, HardDrive,
  Video, Image as ImageIcon, MessageSquare, TrendingUp,
  ArrowUpRight, ShieldCheck, ChevronRight, Zap, Award, Hash,
} from "lucide-react";
import { getAllStudents, getDashboardStats } from "../../services/OrgAdminService";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";

function OrgAdminDashboard() {
  const navigate = useNavigate();
  const { auth } = useAuth();
  const { organizationId } = auth;

  const [storageStats, setStorageStats] = useState(null);
  const [stats, setStats] = useState({
    publishedProductsCount: 0,
    registeredAccountsCount: 0,
    totalRevenue: 0.0,
    studentEnrollmentTrend: [],
    revenueTrend: [],
  });
  const [loading, setLoading] = useState(true);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await getDashboardStats();
      if (response.data) setStats(response.data);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStorageStats = async () => {
    try {
      const response = await axiosInstance.get(`/storage/org/${organizationId}/stats`);
      setStorageStats(response.data);
    } catch (error) {
      console.error("Error fetching storage stats:", error);
    }
  };

  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0 || !bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  useEffect(() => {
    fetchDashboardStats();
    if (organizationId) fetchStorageStats();
  }, [organizationId]);

  const storagePercent = storageStats && storageStats.allocatedSize > 0
    ? ((storageStats.consumedSize / storageStats.allocatedSize) * 100).toFixed(1)
    : 0;

  const Skeleton = () => (
    <div className="animate-pulse">
      <div className="h-9 w-24 bg-gray-100 rounded-xl mb-2" />
      <div className="h-3 w-32 bg-gray-50 rounded" />
    </div>
  );

  return (
    <div className="w-full py-8 min-h-screen bg-transparent font-inter">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 mb-8">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <LayoutDashboard className="w-4.5 h-4.5 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Organization Dashboard</h1>
          </div>
          <p className="text-sm text-gray-400 font-medium ml-11.5">
            Glance at operations, storage, enrollments & revenue
          </p>
        </div>
        {organizationId && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-primary/5 text-primary border border-primary/10 self-start">
            <ShieldCheck className="w-3.5 h-3.5" />
            Org ID: {organizationId}
          </span>
        )}
      </div>

      {/* ── BENTO GRID LAYOUT ── */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">

        {/* ① Revenue — accent wide card (md: 7 cols) */}
        <div className="bento-card bento-animate delay-100 md:col-span-7 bento-card-accent p-6 flex flex-col justify-between min-h-[180px]">
          {/* Decorative blobs */}
          <div className="absolute -top-8 -right-8 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-12 w-24 h-24 bg-white/5 rounded-full blur-xl pointer-events-none" />

          <div className="relative">
            <p className="text-violet-200 text-xs font-bold uppercase tracking-widest mb-3">
              Revenue — Last 28 days
            </p>
            {loading ? (
              <div className="animate-pulse h-10 w-36 bg-white/20 rounded-xl" />
            ) : (
              <p className="text-4xl font-bold text-white tracking-tight">
                ₹{stats.totalRevenue.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            )}
          </div>

          <div className="relative h-20 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.revenueTrend} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ffffff" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="revenue" stroke="rgba(255,255,255,0.7)" strokeWidth={2} fill="url(#revGrad)" dot={false} />
                <Tooltip
                  contentStyle={{ background: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: "10px", color: "#fff", fontSize: "11px" }}
                  labelStyle={{ fontWeight: "bold", color: "#fff" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ② Published Products — stat card (md: 5 cols) */}
        <div className="bento-card bento-animate delay-150 bento-card-pink md:col-span-5 p-6 flex flex-col justify-between min-h-[180px]">
          <div className="flex justify-between items-start">
            <div>
              <p className="bento-label mb-3 text-pink-600">Published Products</p>
              {loading ? <Skeleton /> : (
                <p className="bento-stat text-pink-600">{stats.publishedProductsCount}</p>
              )}
            </div>
            <div className="w-11 h-11 rounded-2xl bg-pink-100/60 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-pink-500" />
            </div>
          </div>
          <button
            onClick={() => navigate("/orgadmin/courses")}
            className="flex items-center gap-1.5 text-xs font-bold text-pink-600 hover:text-pink-850 cursor-pointer group self-start mt-4"
          >
            Manage Courses
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* ③ Registered Accounts — stat card (md: 4 cols) */}
        <div className="bento-card bento-animate delay-200 bento-card-blue md:col-span-4 p-6 flex flex-col justify-between min-h-[160px]">
          <div className="flex justify-between items-start">
            <div>
              <p className="bento-label mb-3 text-blue-600">Registered Accounts</p>
              {loading ? <Skeleton /> : (
                <p className="bento-stat text-blue-600">{stats.registeredAccountsCount}</p>
              )}
            </div>
            <div className="w-11 h-11 rounded-2xl bg-blue-100/60 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-blue-500" />
            </div>
          </div>
          <button
            onClick={() => navigate("/orgadmin/students")}
            className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-850 cursor-pointer group self-start mt-4"
          >
            Manage Students
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* ④ Storage Widget (md: 8 cols) */}
        <div className="bento-card bento-animate delay-250 md:col-span-8 p-6 min-h-[160px]">
          <div className="flex justify-between items-center mb-5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center">
                <HardDrive className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="bento-label">Storage Allocation & Usage</p>
            </div>
            <button
              onClick={() => navigate("/orgadmin/video-library")}
              className="flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-800 cursor-pointer group"
            >
              Media Library
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          </div>

          {storageStats ? (
            <>
              <div className="flex justify-between items-baseline mb-2">
                <span className="text-3xl font-bold text-gray-900">{storagePercent}%</span>
                <span className="text-xs text-gray-400 font-semibold">
                  {formatBytes(storageStats.consumedSize)} / {formatBytes(storageStats.allocatedSize)}
                </span>
              </div>
              {/* Progress bar */}
              <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden mb-5">
                <div
                  className="h-2.5 rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.min(storagePercent, 100)}%`,
                    background: storagePercent > 85
                      ? "linear-gradient(90deg, #f59e0b, #ef4444)"
                      : "linear-gradient(90deg, var(--primary), #7B3FE4)",
                  }}
                />
              </div>
              {/* Media mini-widgets */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2.5 bg-primary/5/60 rounded-xl p-3 border border-primary/10/40">
                  <Video className="w-4 h-4 text-violet-500 shrink-0" />
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Videos</span>
                    <span className="font-bold text-gray-800 text-sm">{storageStats.videoCount || 0}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 bg-emerald-50/60 rounded-xl p-3 border border-emerald-100/40">
                  <ImageIcon className="w-4 h-4 text-emerald-500 shrink-0" />
                  <div>
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Images</span>
                    <span className="font-bold text-gray-800 text-sm">{storageStats.imageCount || 0}</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-violet-400" />
            </div>
          )}
        </div>

        {/* ⑤ Enrollment Trend — wide chart (md: 7 cols) */}
        <div className="bento-card bento-animate delay-300 md:col-span-7 p-6">
          <div className="flex justify-between items-center mb-5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-primary/5 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-violet-500" />
              </div>
              <p className="bento-label">Student Enrollment Trend</p>
            </div>
            <span className="text-[10px] font-bold text-gray-400 bg-gray-50 px-2 py-1 rounded-lg">Monthly</span>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.studentEnrollmentTrend} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} fontWeight={600} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} fontWeight={600} />
                <Tooltip
                  contentStyle={{ background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.08)", fontSize: "11px" }}
                  labelStyle={{ fontWeight: "bold", color: "#1e293b" }}
                  cursor={{ fill: "rgba(157,92,255,0.04)" }}
                />
                <Bar dataKey="students" radius={[8, 8, 0, 0]} maxBarSize={36}>
                  <defs>
                    <linearGradient id="enrollGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#9D5CFF" />
                      <stop offset="100%" stopColor="#7B3FE4" />
                    </linearGradient>
                  </defs>
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ⑥ Community Channels widget (md: 5 cols) */}
        <div className="bento-card bento-animate delay-350 md:col-span-5 p-6 flex flex-col">
          <div className="flex justify-between items-center mb-5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-pink-50 flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-pink-500" />
              </div>
              <p className="bento-label">Community Channels</p>
            </div>
            <button
              onClick={() => navigate("/orgadmin/community")}
              className="text-xs font-bold text-pink-500 hover:text-pink-700 cursor-pointer"
            >
              Open →
            </button>
          </div>

          <div className="space-y-2 flex-1">
            {[
              { name: "#general", new: true, color: "bg-primary/50" },
              { name: "#springboot-dev", new: true, color: "bg-blue-500" },
              { name: "#placements", new: false, color: "bg-emerald-500" },
              { name: "#java-feb-24", new: false, color: "bg-orange-400" },
            ].map((chan, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-xl border border-transparent hover:bg-primary/5/40 hover:border-primary/10 transition-all cursor-pointer group"
              >
                <span className="font-bold text-gray-700 text-xs flex items-center gap-2 group-hover:text-primary transition-colors">
                  <span className={"w-2 h-2 rounded-full shrink-0 " + chan.color} />
                  {chan.name}
                </span>
                {chan.new && (
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-pink-100 text-pink-600 uppercase tracking-wider">
                    New
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Quick action strip */}
          <div className="grid grid-cols-2 gap-2 pt-4 mt-4 border-t border-gray-50">
            <button
              onClick={() => navigate("/orgadmin/certificates")}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-primary/5/60 hover:bg-primary/10/60 border border-primary/10/50 transition cursor-pointer"
            >
              <Award className="w-4 h-4 text-primary" />
              <span className="text-[10px] font-bold text-primary uppercase tracking-wide">Certs</span>
            </button>
            <button
              onClick={() => navigate("/orgadmin/students")}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-blue-50/60 hover:bg-blue-100/60 border border-blue-100/50 transition cursor-pointer"
            >
              <Users className="w-4 h-4 text-blue-500" />
              <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wide">Students</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default OrgAdminDashboard;

import { useState, useEffect } from "react";
import { Code2, Send, Layers, BarChart2, TrendingUp, Activity } from "lucide-react";
import { StatCard } from "./StatCard";
import { RecentSubmissions } from "./RecentSubmissions";
import { PassRateChart } from "./PassRateChart";
import { AdminSecondaryNav } from "./AdminSecondaryNav";
import { getDashboardSummary } from "../../../services/CodingLabService";

const STAT_CONFIG = [
  {
    key: "totalProblems",
    icon: Code2,
    label: "Total Problems",
    trendValue: "Published problems",
    gradient: "from-violet-500 to-purple-600",
    bgGlow: "rgba(139,92,246,0.15)",
  },
  {
    key: "submissionsToday",
    icon: Send,
    label: "Submissions Today",
    trendValue: "Submitted today",
    gradient: "from-blue-500 to-indigo-600",
    bgGlow: "rgba(99,102,241,0.15)",
  },
  {
    key: "activeLabs",
    icon: Layers,
    label: "Active Labs",
    trendValue: "Labs running",
    gradient: "from-emerald-500 to-teal-600",
    bgGlow: "rgba(16,185,129,0.15)",
  },
  {
    key: "averagePassRate",
    icon: BarChart2,
    label: "Avg. Pass Rate",
    trendValue: "All-time average",
    isPercent: true,
    gradient: "from-amber-500 to-orange-500",
    bgGlow: "rgba(245,158,11,0.15)",
  },
];

function BentoStatCard({ icon: Icon, label, value, trendValue, gradient, bgGlow }) {
  return (
    <div
      className="rounded-[32px] border border-slate-200 bg-white relative overflow-hidden flex flex-col gap-3 p-5 shadow-sm hover:shadow-md transition-all duration-300 group"
    >
      {/* Glow blob */}
      <div
        className={`absolute -top-6 -right-6 w-28 h-28 rounded-full opacity-10 blur-2xl bg-gradient-to-br ${gradient} pointer-events-none`}
      />

      <div className="flex items-start justify-between">
        <div
          className={`w-11 h-11 rounded-2xl flex items-center justify-center bg-gradient-to-br ${gradient} shadow-sm`}
        >
          <Icon className="w-5 h-5 text-white" />
        </div>
        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-600 bg-emerald-50 border border-emerald-100/50 px-2.5 py-0.5 rounded-full">
          <TrendingUp className="w-3 h-3" /> Live
        </span>
      </div>

      <div>
        <p className="text-3xl font-bold text-slate-800 tabular-nums leading-none">{value}</p>
        <p className="text-sm font-semibold text-slate-700 mt-2">{label}</p>
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">{trendValue}</p>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-[32px] border border-slate-200 bg-slate-100/60 h-36" />
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="rounded-[32px] border border-slate-200 bg-slate-100/60 h-80" />
        <div className="rounded-[32px] border border-slate-200 bg-slate-100/60 h-80" />
      </div>
    </div>
  );
}

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const res = await getDashboardSummary(30);
        setData(res.data?.data);
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const stats = data?.stats || {};

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <AdminSecondaryNav />

        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Coding Lab</h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-primary" />
                Live overview · Last 30 days
              </p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/5 border border-primary/20 text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>System Active</span>
            </div>
          </div>

          {loading && !data ? (
            <LoadingSkeleton />
          ) : (
            <>
              {/* ── Bento Stat Cards ── */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {STAT_CONFIG.map((cfg) => {
                  let value = stats[cfg.key] ?? 0;
                  if (cfg.isPercent) value = `${value}%`;
                  return (
                    <BentoStatCard
                      key={cfg.key}
                      icon={cfg.icon}
                      label={cfg.label}
                      value={value}
                      trendValue={cfg.trendValue}
                      gradient={cfg.gradient}
                      bgGlow={cfg.bgGlow}
                    />
                  );
                })}
              </div>

              {/* ── Main Bento Grid ── */}
              <div className="grid grid-cols-12 gap-5">
                {/* Recent Submissions — wider */}
                <div className="col-span-12 xl:col-span-7 rounded-[32px] border border-slate-200 bg-white shadow-sm overflow-hidden p-0">
                  <RecentSubmissions />
                </div>

                {/* Pass Rate Chart — narrower */}
                <div className="col-span-12 xl:col-span-5 rounded-[32px] border border-slate-200 bg-white shadow-sm overflow-hidden p-0">
                  <PassRateChart problems={data?.passRates} />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
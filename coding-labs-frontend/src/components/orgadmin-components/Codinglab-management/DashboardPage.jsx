import { useState, useEffect } from "react";
import { Code2, Send, Layers, BarChart2 } from "lucide-react";
import { StatCard } from "./StatCard";
import { RecentSubmissions } from "./RecentSubmissions";
import { PassRateChart } from "./PassRateChart";
import { AdminSecondaryNav } from "./AdminSecondaryNav";
import { getDashboardSummary } from "../../../services/coding-labs/analytics";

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

  const STAT_CARDS = [
    {
      icon: Code2,
      label: "Total Problems",
      value: data?.stats?.totalProblems || 0,
      trend: "up",
      trendValue: "Published problems",
    },
    {
      icon: Send,
      label: "Submissions Today",
      value: data?.stats?.submissionsToday || 0,
      trend: "up",
      trendValue: "Submitted today",
    },
    {
      icon: Layers,
      label: "Active Labs",
      value: data?.stats?.activeLabs || 0,
      trend: "up",
      trendValue: "Labs running",
    },
    {
      icon: BarChart2,
      label: "Average Pass Rate",
      value: `${data?.stats?.averagePassRate || 0}%`,
      trend: "up",
      trendValue: "All-time average",
    },
  ];

  return (
    <div className="flex flex-col h-full bg-[#F9FAFB]">
      <AdminSecondaryNav />
      <div className="flex-1 overflow-y-auto p-6">
        <h1 className="text-xl font-bold text-gray-900 mb-6">
          Coding Lab — Admin
        </h1>

        {loading && !data ? (
          <div className="flex justify-center items-center py-40">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8B5CF6]"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {STAT_CARDS.map((card) => (
                <StatCard key={card.label} {...card} />
              ))}
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6" style={{ minHeight: 420 }}>
              <RecentSubmissions />
              <PassRateChart problems={data?.passRates} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
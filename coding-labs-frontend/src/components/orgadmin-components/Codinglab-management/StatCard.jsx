import { TrendingUp, TrendingDown } from "lucide-react";

export function StatCard({ icon: Icon, label, value, trend, trendValue }) {
  const isUp = trend === "up";
  return (
    <div
      className="bg-white rounded-xl flex-1 p-5"
      style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ background: "#F3EEFF" }}
        >
          <Icon size={20} style={{ color: "#8B5CF6" }} />
        </div>
        <div
          className="flex items-center gap-1 text-xs font-medium"
          style={{ color: isUp ? "#16A34A" : "#DC2626" }}
        >
          {isUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {trendValue}
        </div>
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}

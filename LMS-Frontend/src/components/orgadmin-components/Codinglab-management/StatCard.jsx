import { TrendingUp, TrendingDown } from "lucide-react";

export function StatCard({ icon: Icon, label, value, trend, trendValue }) {
  const isUp = trend === "up";
  return (
    <div
      className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden flex flex-col justify-between"
      style={{ minHeight: '140px' }}
    >
      <div className="flex items-start justify-between">
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center bg-primary/5 border border-primary/10 text-primary"
        >
          <Icon size={20} />
        </div>
        <div
          className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
            isUp 
              ? "text-emerald-600 bg-emerald-50 border border-emerald-100/50" 
              : "text-rose-600 bg-rose-50 border border-rose-100/50"
          }`}
        >
          {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {trendValue}
        </div>
      </div>
      <div className="mt-4">
        <div className="text-2xl font-bold text-slate-800 tracking-tight font-mono">{value}</div>
        <div className="text-xs font-semibold text-slate-450 mt-0.5">{label}</div>
      </div>
    </div>
  );
}

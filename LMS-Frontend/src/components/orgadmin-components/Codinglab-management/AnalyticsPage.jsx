import { useState, useEffect } from "react";
import {
  BarChart2,
  Users,
  Target,
  Clock,
  ChevronDown,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Activity
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import { StatCard } from "./StatCard";
import { AdminSecondaryNav } from "./AdminSecondaryNav";
import { getDashboardSummary, getVerdictDistribution } from "../../../services/CodingLabService";
import { getAllLabs, getAdminLab } from "../../../services/CodingLabService";

const BATCHES = [
  { id: "all", name: "All Batches" },
  { id: "batch-001", name: "CS101 — Fall 2024 (batch-001)" },
  { id: "batch-002", name: "CS201 — Fall 2024 (batch-002)" },
  { id: "batch-003", name: "CS301 — Spring 2025 (batch-003)" },
];

const diffStyleMap = {
  Easy: 'bg-emerald-50 text-emerald-600 border border-emerald-100/50',
  Medium: 'bg-amber-50 text-amber-600 border border-amber-100/50',
  Hard: 'bg-rose-50 text-rose-600 border border-rose-100/50',
};

function Select({ options, value, onChange, valueKey = "id", labelKey = "name" }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-slate-700 outline-none pr-9 focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer"
      >
        {options.map((o) => (
          <option key={o[valueKey]} value={o[valueKey]}>
            {o[labelKey]}
          </option>
        ))}
      </select>
      <ChevronDown
        size={13}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
      />
    </div>
  );
}

const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs shadow-md font-sans">
      <div className="font-semibold text-slate-800 mb-1">{label}</div>
      <div className="text-primary font-bold">Pass Rate: {payload[0].value}%</div>
    </div>
  );
};

export function AnalyticsPage() {
  const [batch, setBatch] = useState("all");
  const [labs, setLabs] = useState([]);
  const [selectedLab, setSelectedLab] = useState("all");
  const [selectedLabDetails, setSelectedLabDetails] = useState(null);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortField, setSortField] = useState("passRate");
  const [sortDir, setSortDir] = useState("desc");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch labs list for dropdown
  useEffect(() => {
    const fetchLabs = async () => {
      try {
        const res = await getAllLabs({ size: 1000 });
        setLabs(res.data?.data?.content || []);
      } catch (err) {
        console.error("Failed to load labs list:", err);
      }
    };
    fetchLabs();
  }, []);

  // Fetch dashboard summary when batch changes
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const batchParam = batch === "all" ? undefined : batch;
      const res = await getDashboardSummary(30, batchParam);
      setData(res.data?.data);
    } catch (err) {
      console.error("Failed to fetch dashboard summary:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, [batch]);

  // Fetch filtered verdict distribution when date range changes
  useEffect(() => {
    if (dateFrom && dateTo) {
      const fetchFilteredVerdicts = async () => {
        try {
          const res = await getVerdictDistribution(dateFrom, dateTo);
          if (res.data?.data) {
            setData((prev) => {
              if (!prev) return null;
              return {
                ...prev,
                verdictDistribution: res.data.data,
              };
            });
          }
        } catch (err) {
          console.error("Failed to fetch filtered verdicts:", err);
        }
      };
      fetchFilteredVerdicts();
    }
  }, [dateFrom, dateTo]);

  // Fetch selected lab details to retrieve problem ids in the lab
  useEffect(() => {
    if (selectedLab && selectedLab !== "all") {
      const fetchLabDetails = async () => {
        try {
          const res = await getAdminLab(selectedLab);
          setSelectedLabDetails(res.data?.data);
        } catch (err) {
          console.error("Failed to fetch lab details:", err);
        }
      };
      fetchLabDetails();
    } else {
      setSelectedLabDetails(null);
    }
  }, [selectedLab]);

  // Get active statistics
  const stats = data?.stats || {};
  const activeStudents = stats.activeStudents ?? 0;
  const submissionsToday = stats.submissionsToday ?? 0;
  const totalSubmissions = stats.totalSubmissions ?? 0;
  const averagePassRate = stats.averagePassRate ?? 0;

  const STATS = [
    {
      icon: Users,
      label: "Active Users Today",
      value: activeStudents.toLocaleString(),
      trend: "up",
      trendValue: "Live data",
    },
    {
      icon: BarChart2,
      label: "Submissions Today",
      value: submissionsToday.toLocaleString(),
      trend: "up",
      trendValue: "Last 24 hrs",
    },
    {
      icon: Target,
      label: "Total Submissions",
      value: totalSubmissions.toLocaleString(),
      trend: "up",
      trendValue: "All-time total",
    },
    {
      icon: Clock,
      label: "Average Pass Rate",
      value: `${averagePassRate}%`,
      trend: averagePassRate >= 60 ? "up" : "down",
      trendValue: `${averagePassRate}% pass rate`,
    },
  ];

  // Verdict list with standard label and color
  const VERDICT_DETAILS = {
    ACCEPTED: { name: "Accepted", color: "#10B981" },
    WRONG_ANSWER: { name: "Wrong Answer", color: "#EF4444" },
    TIME_LIMIT_EXCEEDED: { name: "TLE", color: "#F59E0B" },
    MEMORY_LIMIT_EXCEEDED: { name: "MLE", color: "#F59E0B" },
    COMPILE_ERROR: { name: "Compile Error", color: "#6B7280" },
    RUNTIME_ERROR: { name: "Runtime Error", color: "#EF4444" },
  };

  const rawVerdictDist = data?.verdictDistribution || {};
  const chart2Data = Object.entries(rawVerdictDist)
    .map(([key, val]) => {
      const details = VERDICT_DETAILS[key] || { name: key, color: "#9CA3AF" };
      return {
        name: details.name,
        value: val,
        color: details.color,
      };
    })
    .filter((d) => d.value > 0);

  const totalVerdicts = chart2Data.reduce((acc, curr) => acc + curr.value, 0);

  // Submissions over time (Daily activity area chart)
  const rawSubTime = data?.submissionsOverTime || {};
  const chart3Data = Object.entries(rawSubTime)
    .map(([key, val]) => ({
      date: new Date(key).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      count: val,
    }))
    .reverse();

  // Problem pass rate bar chart data
  const rawPassRates = data?.passRates || [];
  const chart1Data = rawPassRates
    .map((p) => {
      const sub = p.submissions || 0;
      const rate = sub > 0 ? Math.round((p.accepted / sub) * 100) : 0;
      return {
        name: p.title,
        rate,
        problemId: p.problemId,
      };
    })
    .slice(0, 5); // display top 5 problems

  // Core Problems breakdown list (for detailed sorting table)
  const difficultyProblems = rawPassRates
    .map((p) => {
      const sub = p.submissions || 0;
      const rate = sub > 0 ? Math.round((p.accepted / sub) * 100) : 0;
      return {
        problemId: p.problemId,
        name: p.title,
        difficulty: p.difficulty === "EASY" ? "Easy" : p.difficulty === "MEDIUM" ? "Medium" : "Hard",
        submissions: sub,
        passRate: rate,
        avgTime: p.avgRuntime !== null ? `${p.avgRuntime.toFixed(1)} ms` : "—",
        avgTimeVal: p.avgRuntime || 0,
      };
    })
    // Apply dropdown filter constraints
    .filter((p) => {
      if (selectedLabDetails) {
        const problemIds = selectedLabDetails.problems?.map((pr) => pr.problemId) || [];
        return problemIds.includes(p.problemId);
      }
      return true;
    });

  // Handle manual sorting of details table
  const toggleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const sorted = [...difficultyProblems].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    if (sortField === "avgTime") {
      aVal = a.avgTimeVal;
      bVal = b.avgTimeVal;
    }
    if (aVal === bVal) return 0;
    if (sortDir === "asc") return aVal > bVal ? 1 : -1;
    return aVal < bVal ? 1 : -1;
  });

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ArrowUpDown size={12} className="text-slate-400" />;
    return sortDir === "asc" ? (
      <ArrowUp size={12} className="text-primary" />
    ) : (
      <ArrowDown size={12} className="text-primary" />
    );
  };

  const labDropdownOptions = [
    { id: "all", name: "All Labs" },
    ...labs.map((l) => ({ id: l.id, name: l.name })),
  ];

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <AdminSecondaryNav />
        
        {/* Page Header widget */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
          
          <div className="relative z-10">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight leading-none">Analytics</h1>
            <p className="text-slate-500 text-xs font-semibold mt-1.5 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-primary" />
              Monitor coding activity trends, submission metrics and student stats
            </p>
          </div>
        </div>

        {/* Filter bar card */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex flex-wrap items-center gap-4">
          <Select
            options={BATCHES}
            value={batch}
            onChange={setBatch}
            valueKey="id"
            labelKey="name"
          />
          <Select
            options={labDropdownOptions}
            value={selectedLab}
            onChange={setSelectedLab}
            valueKey="id"
            labelKey="name"
          />
          <div className="flex items-center gap-2 text-xs text-slate-500 font-bold uppercase tracking-wider">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-3.5 py-2 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer text-slate-700"
            />
            <span>–</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-3.5 py-2 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer text-slate-700"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-40 gap-3">
            <div className="w-8 h-8 border-2 border-primary/20 border-b-primary rounded-full animate-spin"></div>
            <p className="text-xs font-semibold text-slate-400">Loading analytics summary…</p>
          </div>
        ) : (
          <>
            {/* Stat cards grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {STATS.map((s) => (
                <StatCard key={s.label} {...s} />
              ))}
            </div>

            {/* Charts row bento grid */}
            <div className="grid grid-cols-12 gap-5">
              
              {/* Chart 1: Pass Rate per Problem */}
              <div className="col-span-12 xl:col-span-4 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-6">
                  Problem Pass Rate
                </h3>
                {chart1Data.length === 0 ? (
                  <div className="flex h-[280px] flex-col items-center justify-center gap-2 text-center bg-slate-50 border border-slate-100 rounded-2xl p-4">
                    <span className="text-sm font-semibold text-slate-500">No submission data available.</span>
                    <span className="text-xs text-slate-400">Analytics will appear once students begin submitting solutions.</span>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      layout="vertical"
                      data={chart1Data}
                      margin={{ top: 0, right: 40, left: 0, bottom: 0 }}
                    >
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tick={{ fontSize: 10, fill: "#9CA3AF" }}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `${v}%`}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={{ fontSize: 10, fill: "#6B7280" }}
                        tickLine={false}
                        axisLine={false}
                        width={110}
                      />
                      <CartesianGrid horizontal={false} stroke="#F3F4F6" />
                      <Tooltip content={<CustomBarTooltip />} />
                      <Bar dataKey="rate" fill="#9D5CFF" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Chart 2: Verdict Distribution */}
              <div className="col-span-12 md:col-span-6 xl:col-span-4 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-6">
                    Submission Verdicts
                  </h3>
                  {chart2Data.length === 0 ? (
                    <div className="flex h-[200px] flex-col items-center justify-center gap-2 text-center bg-slate-50 border border-slate-100 rounded-2xl p-4">
                      <span className="text-sm font-semibold text-slate-500">No submission data available.</span>
                      <span className="text-xs text-slate-400">Analytics will appear once students begin submitting solutions.</span>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={chart2Data}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={85}
                          dataKey="value"
                          paddingAngle={2}
                        >
                          {chart2Data.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(v) => [
                            `${v} (${((v / totalVerdicts) * 100).toFixed(1)}%)`,
                            "",
                          ]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
                {chart2Data.length > 0 && (
                  <div className="space-y-1.5 mt-4">
                    {chart2Data.map((v) => (
                      <div
                        key={v.name}
                        className="flex items-center justify-between text-xs font-semibold"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ background: v.color }}
                          />
                          <span className="text-slate-550">{v.name}</span>
                        </div>
                        <span className="font-bold text-slate-800 font-mono">
                          {v.value.toLocaleString()}{" "}
                          <span className="text-slate-400 font-normal">
                            ({((v.value / totalVerdicts) * 100).toFixed(1)}%)
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Chart 3: Submissions over time */}
              <div className="col-span-12 md:col-span-6 xl:col-span-4 rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-6">
                  Submissions Over Time
                </h3>
                {chart3Data.length === 0 ? (
                  <div className="flex h-[280px] flex-col items-center justify-center gap-2 text-center bg-slate-50 border border-slate-100 rounded-2xl p-4">
                    <span className="text-sm font-semibold text-slate-500">No submission data available.</span>
                    <span className="text-xs text-slate-400">Analytics will appear once students begin submitting solutions.</span>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart
                      data={chart3Data}
                      margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#9D5CFF" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#9D5CFF" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        stroke="#F1F5F9"
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 10, fill: "#94A3B8" }}
                        tickLine={false}
                        axisLine={false}
                        interval={Math.ceil(chart3Data.length / 6)}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: "#94A3B8" }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          fontSize: 12,
                          border: "1px solid #E2E8F0",
                          borderRadius: 12,
                          boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
                        }}
                        labelStyle={{ color: "#334155", fontWeight: 600 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke="currentColor" className="text-primary"
                        strokeWidth={2}
                        fill="url(#areaFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>

            </div>

            {/* Difficulty Analysis Table */}
            <div className="rounded-[32px] border border-slate-200 bg-white overflow-hidden shadow-sm p-0 mb-6">
              <div className="px-6 py-5 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                  Problem Difficulty & Runtime Analysis
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]">
                        Problem
                      </th>
                      <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]">
                        Difficulty
                      </th>
                      <th
                        className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] cursor-pointer select-none"
                        onClick={() => toggleSort("submissions")}
                      >
                        <span className="flex items-center gap-1">
                          Total Submissions <SortIcon field="submissions" />
                        </span>
                      </th>
                      <th
                        className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] cursor-pointer select-none"
                        onClick={() => toggleSort("passRate")}
                      >
                        <span className="flex items-center gap-1">
                          Pass Rate <SortIcon field="passRate" />
                        </span>
                      </th>
                      <th className="text-left py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]">
                        Avg Runtime (ms)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sorted.map((row) => {
                      const diffStyle = diffStyleMap[row.difficulty] || 'bg-slate-100 text-slate-500 border border-slate-200';
                      return (
                        <tr
                          key={row.problemId || row.name}
                          className="hover:bg-slate-50/50 transition-all duration-300"
                        >
                          <td className="py-4 px-6 font-semibold text-slate-800">
                            {row.name}
                          </td>
                          <td className="py-4 px-6">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${diffStyle}`}>
                              {row.difficulty}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-slate-500 font-semibold font-mono text-xs">
                            {row.submissions.toLocaleString()}
                          </td>
                          <td className="py-4 px-6">
                            <span
                              className="font-bold font-mono text-xs"
                              style={{
                                color:
                                  row.passRate >= 70
                                    ? "#10B981"
                                    : row.passRate >= 50
                                      ? "#F59E0B"
                                      : "#EF4444",
                              }}
                            >
                              {row.passRate}%
                            </span>
                          </td>
                          <td className="py-4 px-6 text-slate-550 font-semibold font-mono text-xs">
                            {row.avgTime}
                          </td>
                        </tr>
                      );
                    })}
                    {sorted.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-16 text-center"
                        >
                          <div className="flex flex-col items-center gap-1 font-semibold">
                            <span className="text-sm font-semibold text-slate-450">No submission data available.</span>
                            <span className="text-xs text-slate-400">Analytics will appear once students begin submitting solutions.</span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

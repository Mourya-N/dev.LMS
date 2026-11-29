import { useState, useEffect } from "react";
import {
  BarChart2,
  Users,
  Target,
  Clock,
  ChevronDown,
  ArrowUp,
  ArrowDown,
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
import { getDashboardSummary, getVerdictDistribution } from "../../../services/coding-labs/analytics";
import { getAllLabs, getAdminLab } from "../../../services/coding-labs/labs";

const BATCHES = [
  { id: "all", name: "All Batches" },
  { id: "batch-001", name: "CS101 — Fall 2024 (batch-001)" },
  { id: "batch-002", name: "CS201 — Fall 2024 (batch-002)" },
  { id: "batch-003", name: "CS301 — Spring 2025 (batch-003)" },
];

const DIFF_STYLE = {
  Easy: { color: "#16A34A", bg: "#DCFCE7" },
  Medium: { color: "#D97706", bg: "#FEF9C3" },
  Hard: { color: "#DC2626", bg: "#FEE2E2" },
};

function Select({ options, value, onChange, valueKey = "id", labelKey = "name" }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none pr-8 focus:border-[#8B5CF6] transition-colors cursor-pointer"
        style={{ borderRadius: 8 }}
      >
        {options.map((o) => (
          <option key={o[valueKey]} value={o[valueKey]}>
            {o[labelKey]}
          </option>
        ))}
      </select>
      <ChevronDown
        size={13}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      />
    </div>
  );
}

const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-xs shadow-lg">
      <div className="font-medium text-gray-900 mb-1">{label}</div>
      <div style={{ color: "#8B5CF6" }}>Pass Rate: {payload[0].value}%</div>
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
          console.error("Failed to fetch lab details for analytics:", err);
        }
      };
      fetchLabDetails();
    } else {
      setSelectedLabDetails(null);
    }
  }, [selectedLab]);

  // Filter analytics by lab selection
  const labProblemIds = selectedLabDetails?.problems?.map((p) => p.problemId) || [];

  const filteredProblemAnalytics = data?.problemAnalytics
    ? data.problemAnalytics.filter((p) => {
        if (selectedLab && selectedLab !== "all") {
          return labProblemIds.includes(p.problemId);
        }
        return true;
      })
    : [];

  const filteredPassRates = data?.passRates
    ? data.passRates.filter((p) => {
        if (selectedLab && selectedLab !== "all") {
          return labProblemIds.includes(p.problemId);
        }
        return true;
      })
    : [];

  // Map stats to display list
  const STATS = data
    ? [
        {
          icon: Target,
          label: "Total Submissions",
          value: data.stats?.totalSubmissions?.toLocaleString() || "0",
          trend: "up",
          trendValue: `${data.stats?.submissionsToday || 0} today`,
        },
        {
          icon: Users,
          label: "Unique Students",
          value: data.stats?.totalStudents?.toLocaleString() || "0",
          trend: "up",
          trendValue: "Enrolled in labs",
        },
        {
          icon: BarChart2,
          label: "Average Pass Rate",
          value: `${data.stats?.averagePassRate || 0}%`,
          trend: "up",
          trendValue: "Published problems avg",
        },
        {
          icon: Clock,
          label: "Active Labs",
          value: data.stats?.activeLabs?.toLocaleString() || "0",
          trend: "up",
          trendValue: "Currently running",
        },
      ]
    : [];

  // Map charts data
  const chart1Data = filteredPassRates.slice(0, 8).map((p) => ({
    name: p.title,
    rate: Math.round(p.passRate),
  }));

  const vd = data?.verdictDistribution || {};
  const totalVerdicts =
    (vd.accepted || 0) +
    (vd.wrongAnswer || 0) +
    (vd.timeLimitExceeded || 0) +
    (vd.runtimeError || 0) +
    (vd.compilationError || 0);

  const chart2Data = [
    { name: "Accepted", value: vd.accepted || 0, color: "#16A34A" },
    { name: "Wrong Answer", value: vd.wrongAnswer || 0, color: "#D97706" },
    { name: "TLE", value: vd.timeLimitExceeded || 0, color: "#DC2626" },
    { name: "Runtime Error", value: vd.runtimeError || 0, color: "#6B7280" },
    { name: "Compilation Error", value: vd.compilationError || 0, color: "#EF4444" },
  ].filter((v) => v.value > 0);

  const chart3Data = (data?.submissionTrend || []).map((t) => {
    const dateObj = new Date(t.date);
    const formattedDate = dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    return {
      date: formattedDate,
      count: t.count || 0,
      accepted: t.accepted || 0,
    };
  });

  const tableData = filteredProblemAnalytics.map((p) => ({
    problemId: p.problemId,
    name: p.title,
    difficulty: p.difficulty.charAt(0) + p.difficulty.slice(1).toLowerCase(),
    submissions: p.totalSubmissions || 0,
    passRate: Math.round(p.passRate || 0),
    avgTime: p.avgRuntimeMs ? `${Math.round(p.avgRuntimeMs)} ms` : "0 ms",
  }));

  const toggleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const sorted = [...tableData].sort((a, b) => {
    const mult = sortDir === "asc" ? 1 : -1;
    if (sortField === "passRate")     return (a.passRate - b.passRate) * mult;
    if (sortField === "submissions")  return (a.submissions - b.submissions) * mult;
    return 0;
  });

  const SortIcon = ({ field }) => {
    if (sortField !== field)
      return <ArrowUp size={12} className="text-gray-300" />;
    return sortDir === "asc" ? (
      <ArrowUp size={12} style={{ color: "#8B5CF6" }} />
    ) : (
      <ArrowDown size={12} style={{ color: "#8B5CF6" }} />
    );
  };

  const labDropdownOptions = [
    { id: "all", name: "All Labs" },
    ...labs.map((l) => ({ id: l.id, name: l.name })),
  ];

  return (
    <div className="flex flex-col h-full bg-[#F9FAFB]">
      <AdminSecondaryNav />
      <div className="flex-1 overflow-y-auto p-6">
        <h1 className="text-xl font-bold text-gray-900 mb-6">Analytics</h1>

        {/* Filter bar */}
        <div className="flex items-center gap-3 flex-wrap mb-6">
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
          <div className="flex items-center gap-2 text-sm text-gray-500 font-medium">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#8B5CF6] transition-colors cursor-pointer"
              style={{ borderRadius: 8 }}
            />
            <span>–</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#8B5CF6] transition-colors cursor-pointer"
              style={{ borderRadius: 8 }}
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-40">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8B5CF6]"></div>
          </div>
        ) : (
          <>
            {/* Stat cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {STATS.map((s) => (
                <StatCard key={s.label} {...s} />
              ))}
            </div>

            {/* Charts row */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
              {/* Chart 1: Pass Rate per Problem */}
              <div
                className="bg-white rounded-xl p-5 border border-gray-100"
                style={{
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  borderRadius: 12,
                }}
              >
                <h3 className="text-sm font-semibold text-gray-900 mb-4">
                  Problem Pass Rate
                </h3>
                {chart1Data.length === 0 ? (
                  <div className="flex h-[280px] flex-col items-center justify-center gap-2 text-center">
                    <span className="text-sm font-medium text-gray-500">No submission data available.</span>
                    <span className="text-xs text-gray-400">Analytics will appear once students begin submitting solutions.</span>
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
                      <Bar dataKey="rate" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* Chart 2: Verdict Distribution */}
              <div
                className="bg-white rounded-xl p-5 border border-gray-100"
                style={{
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  borderRadius: 12,
                }}
              >
                <h3 className="text-sm font-semibold text-gray-900 mb-4">
                  Submission Verdicts
                </h3>
                {chart2Data.length === 0 ? (
                  <div className="flex h-[200px] flex-col items-center justify-center gap-2 text-center">
                    <span className="text-sm font-medium text-gray-500">No submission data available.</span>
                    <span className="text-xs text-gray-400">Analytics will appear once students begin submitting solutions.</span>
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
                {chart2Data.length > 0 && (
                  <div className="space-y-1.5 mt-2">
                    {chart2Data.map((v) => (
                      <div
                        key={v.name}
                        className="flex items-center justify-between text-xs font-medium"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ background: v.color }}
                          />
                          <span className="text-gray-600">{v.name}</span>
                        </div>
                        <span className="font-semibold text-gray-900">
                          {v.value.toLocaleString()}{" "}
                          <span className="text-gray-400 font-normal">
                            ({((v.value / totalVerdicts) * 100).toFixed(1)}%)
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Chart 3: Submissions over time */}
              <div
                className="bg-white rounded-xl p-5 border border-gray-100"
                style={{
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  borderRadius: 12,
                }}
              >
                <h3 className="text-sm font-semibold text-gray-900 mb-4">
                  Submissions Over Time
                </h3>
                {chart3Data.length === 0 ? (
                  <div className="flex h-[280px] flex-col items-center justify-center gap-2 text-center">
                    <span className="text-sm font-medium text-gray-500">No submission data available.</span>
                    <span className="text-xs text-gray-400">Analytics will appear once students begin submitting solutions.</span>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart
                      data={chart3Data}
                      margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#EDE9FE" stopOpacity={1} />
                          <stop offset="95%" stopColor="#EDE9FE" stopOpacity={0.2} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        stroke="#F3F4F6"
                        strokeDasharray="3 3"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 10, fill: "#9CA3AF" }}
                        tickLine={false}
                        axisLine={false}
                        interval={Math.ceil(chart3Data.length / 6)}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: "#9CA3AF" }}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          fontSize: 12,
                          border: "1px solid #E5E7EB",
                          borderRadius: 8,
                        }}
                        labelStyle={{ color: "#374151", fontWeight: 500 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke="#8B5CF6"
                        strokeWidth={2}
                        fill="url(#areaFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Difficulty Analysis Table */}
            <div
              className="bg-white rounded-xl overflow-hidden border border-gray-100 mb-6"
              style={{
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                borderRadius: 12,
              }}
            >
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-900">
                  Problem Difficulty & Runtime Analysis
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: "1px solid #F3F4F6" }}>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Problem
                      </th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider font-semibold">
                        Difficulty
                      </th>
                      <th
                        className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer select-none"
                        onClick={() => toggleSort("submissions")}
                      >
                        <span className="flex items-center gap-1 font-semibold">
                          Total Submissions <SortIcon field="submissions" />
                        </span>
                      </th>
                      <th
                        className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer select-none font-semibold"
                        onClick={() => toggleSort("passRate")}
                      >
                        <span className="flex items-center gap-1 font-semibold">
                          Pass Rate <SortIcon field="passRate" />
                        </span>
                      </th>

                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider font-semibold">
                        Avg Runtime (ms)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sorted.map((row) => {
                      const ds = DIFF_STYLE[row.difficulty] || { color: "#6B7280", bg: "#F3F4F6" };
                      return (
                        <tr
                          key={row.problemId || row.name}
                          className="border-b border-gray-50 transition-colors"
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.background = "#F9FAFB")
                          }
                          onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                        >
                          <td className="py-3 px-4 font-semibold text-gray-900">
                            {row.name}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className="px-2 py-0.5 rounded-full text-xs font-semibold"
                              style={{ background: ds.bg, color: ds.color }}
                            >
                              {row.difficulty}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-600 font-medium">
                            {row.submissions.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 font-semibold">
                            <span
                              style={{
                                color:
                                  row.passRate >= 70
                                    ? "#16A34A"
                                    : row.passRate >= 50
                                      ? "#D97706"
                                      : "#DC2626",
                              }}
                            >
                              {row.passRate}%
                            </span>
                          </td>

                          <td className="py-3 px-4 text-gray-600 font-medium">
                            {row.avgTime}
                          </td>
                        </tr>
                      );
                    })}
                    {sorted.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-12 text-center"
                        >
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-sm font-medium text-gray-500">No submission data available.</span>
                            <span className="text-xs text-gray-400">Analytics will appear once students begin submitting solutions.</span>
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

export function PassRateChart({ problems = [] }) {
  // Sort and slice top 8 problems
  const displayedProblems = problems.slice(0, 8).map((p, i) => ({
    id: p.problemId || i,
    name: p.title,
    rate: Math.round(p.passRate || 0),
  }));

  return (
    <div
      className="bg-white rounded-xl p-5 flex flex-col h-full border border-gray-100"
      style={{ boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}
    >
      <h3 className="text-sm font-semibold text-gray-900 mb-4">
        Problem Pass Rate
      </h3>
      <div className="flex flex-col gap-3 flex-1 overflow-y-auto">
        {displayedProblems.map((p) => (
          <div key={p.id} className="flex items-center gap-3">
            <div className="w-28 text-xs font-semibold text-gray-600 truncate shrink-0">
              {p.name}
            </div>
            <div
              className="flex-1 relative h-6 rounded-md overflow-hidden"
              style={{ background: "#F3F4F6" }}
            >
              <div
                className="h-full rounded-md transition-all duration-500"
                style={{ width: `${p.rate}%`, background: "#8B5CF6" }}
              />

              <span
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold"
                style={{ color: p.rate > 60 ? "#fff" : "#6B7280" }}
              >
                {p.rate}%
              </span>
            </div>
          </div>
        ))}
        {displayedProblems.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center gap-1 text-center py-10">
            <span className="text-sm font-medium text-gray-500">No submission data available.</span>
            <span className="text-xs text-gray-400">Analytics will appear once students begin submitting.</span>
          </div>
        )}
      </div>
    </div>
  );
}

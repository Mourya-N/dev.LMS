export function PassRateChart({ problems = [] }) {
  // Sort and slice top 8 problems
  const displayedProblems = problems.slice(0, 8).map((p, i) => ({
    id: p.problemId || i,
    name: p.title,
    rate: Math.round(p.passRate || 0),
  }));

  return (
    <div
      className="bg-white p-6 flex flex-col h-full"
    >
      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-5">
        Problem Pass Rate
      </h3>
      <div className="flex flex-col gap-3.5 flex-1 overflow-y-auto">
        {displayedProblems.map((p) => (
          <div key={p.id} className="flex items-center gap-3">
            <div className="w-28 text-xs font-semibold text-slate-600 truncate shrink-0">
              {p.name}
            </div>
            <div
              className="flex-1 relative h-6 bg-slate-100 rounded-lg overflow-hidden border border-slate-200/50"
            >
              <div
                className="h-full bg-primary rounded-lg transition-all duration-500"
                style={{ width: `${p.rate}%` }}
              />

              <span
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold font-mono"
                style={{ color: p.rate > 60 ? "#fff" : "var(--primary)" }}
              >
                {p.rate}%
              </span>
            </div>
          </div>
        ))}
        {displayedProblems.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center gap-1.5 text-center py-10 font-semibold">
            <span className="text-sm text-slate-450">No submission data available.</span>
            <span className="text-xs text-slate-400">Analytics will appear once students begin submitting.</span>
          </div>
        )}
      </div>
    </div>
  );
}

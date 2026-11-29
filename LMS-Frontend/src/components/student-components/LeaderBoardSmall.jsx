import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { getLeaderboard } from "../../services/StudentService";

function LeaderBoardSmall() {
  const { studentAuth } = useAuth();
  const [performers, setPerformers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        const orgId = studentAuth?.organizationId || localStorage.getItem("organizationId");
        const res = await getLeaderboard(orgId);
        const data = res.data || [];
        // Sort descending by xp
        const sorted = data.sort((a, b) => (b.xp || 0) - (a.xp || 0));
        // Slice top 3
        const top3 = sorted.slice(0, 3).map((user, idx) => {
          let badge = "Gold Badge";
          let color = "bg-amber-100 text-amber-700 border border-amber-200/50";
          if (idx === 1) {
            badge = "Silver Badge";
            color = "bg-slate-100 text-slate-600 border border-slate-200";
          } else if (idx === 2) {
            badge = "Bronze Badge";
            color = "bg-orange-50 text-orange-700 border border-orange-200/40";
          }
          return {
            rank: idx + 1,
            name: user.name,
            xp: user.xp || 0,
            badge,
            color
          };
        });
        setPerformers(top3);
      } catch (err) {
        console.error("Failed to fetch small leaderboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [studentAuth]);

  return (
    <div className="font-inter my-4 bento-card px-4 sm:px-6 py-5 lg:h-[280px] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
        <h2 className="font-semibold text-base sm:text-lg flex items-center gap-2">
          Top Performers This Week <span>🏆</span>
        </h2>
        <a href="/student/leaderboard" className="text-primary text-sm font-semibold hover:underline w-max">
          View All
        </a>
      </div>

      <div className="space-y-4 overflow-y-auto pr-1 flex-1 no-scrollbar">
        {loading ? (
          <div className="text-sm text-slate-500 text-center py-4">Loading leaderboard...</div>
        ) : performers.length === 0 ? (
          <div className="text-sm text-slate-500 text-center py-4">No performers yet</div>
        ) : (
          performers.map((p, i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b border-slate-200/60 last:border-none pb-3 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-7 h-7 flex items-center justify-center rounded-full font-bold text-xs ${p.color}`}
                >
                  {p.rank}
                </div>
                <div>
                  <div className="font-semibold text-slate-800 text-sm">{p.name}</div>
                  <div className="text-xs text-slate-500">
                    {p.xp} XP
                  </div>
                </div>
              </div>
              <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${p.color}`}>
                {p.badge}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default LeaderBoardSmall;

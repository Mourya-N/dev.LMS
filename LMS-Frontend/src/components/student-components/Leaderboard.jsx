import React, { useState, useEffect } from "react";
import PageHeader from "../common-components/PageHeader";
import { Trophy } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getLeaderboard } from "../../services/StudentService";

const tabs = ["All Time", "This Month", "This Week", "Today"];

const formatDate = (dateString) => {
  if (!dateString) return "June 2026";
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch (e) {
    return "June 2026";
  }
};

function Leaderboard() {
  const { studentAuth } = useAuth();
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All Time");

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        const orgId = studentAuth?.organizationId || localStorage.getItem("organizationId");
        const res = await getLeaderboard(orgId);
        setLeaderboardData(res.data || []);
      } catch (err) {
        console.error("Failed to fetch leaderboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [studentAuth]);

  const getFilteredData = () => {
    const now = new Date();
    return leaderboardData.filter((user) => {
      if (activeTab === "All Time") return true;
      if (!user.createdAt) return false;
      const createdDate = new Date(user.createdAt);
      if (isNaN(createdDate.getTime())) return false;

      if (activeTab === "Today") {
        return (
          createdDate.getDate() === now.getDate() &&
          createdDate.getMonth() === now.getMonth() &&
          createdDate.getFullYear() === now.getFullYear()
        );
      }
      if (activeTab === "This Week") {
        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return createdDate >= oneWeekAgo;
      }
      if (activeTab === "This Month") {
        return (
          createdDate.getMonth() === now.getMonth() &&
          createdDate.getFullYear() === now.getFullYear()
        );
      }
      return true;
    });
  };

  const filteredData = getFilteredData();
  const sortedData = [...filteredData].sort((a, b) => (b.xp || 0) - (a.xp || 0));

  return (
    <div className="py-5 px-4 md:px-8 lg:px-10 w-full min-h-screen flex flex-col font-inter">
      <PageHeader
        title="Leaderboard"
        subtitle="See how you rank against other students in your courses."
        icon={Trophy}
      />

      {/* Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all duration-200 ${
              activeTab === tab
                ? "bg-gradient-to-r from-primary to-[var(--primary)] text-white shadow-md shadow-primary/15"
                : "bg-white/60 hover:bg-white text-gray-600 border border-gray-100"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Table container */}
      <div className="brand-card overflow-hidden flex flex-col flex-grow">
        {/* Table wrapper for horizontal scroll */}
        <div className="overflow-x-auto w-full">
          <table className="brand-table">
            <thead>
              <tr className="brand-table-header">
                <th className="px-6 py-4 text-left font-semibold">Rank</th>
                <th className="px-6 py-4 text-left font-semibold">User</th>
                <th className="px-6 py-4 text-left font-semibold">Member Since</th>
                <th className="px-6 py-4 text-left font-semibold">Score</th>
              </tr>
            </thead>
            <tbody>
              {sortedData.map((user, index) => {
                const username = user.email ? user.email.split("@")[0] : "student";
                return (
                  <tr key={user.id} className="brand-table-row">
                    <td className="px-6 py-4 font-bold text-gray-700">
                      {index === 0 ? (
                        <span className="text-xl" title="First Place">🥇</span>
                      ) : index === 1 ? (
                        <span className="text-xl" title="Second Place">🥈</span>
                      ) : index === 2 ? (
                        <span className="text-xl" title="Third Place">🥉</span>
                      ) : (
                        <span className="pl-1 text-sm text-gray-500">{index + 1}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <span className="text-gray-800 font-semibold">{user.name}</span>
                        <div className="text-xs text-gray-400 font-normal">@{username}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500 font-medium">{formatDate(user.createdAt)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full ${
                        index === 0 
                          ? "bg-purple-100 text-[var(--primary)]" 
                          : index === 1 
                            ? "bg-purple-50 text-primary" 
                            : index === 2 
                              ? "bg-blue-50 text-blue-600" 
                              : "bg-gray-100 text-gray-600"
                      }`}>
                        {user.xp || 0} pts
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Leaderboard;

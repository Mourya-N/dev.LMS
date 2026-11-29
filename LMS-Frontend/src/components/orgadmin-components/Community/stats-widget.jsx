import { Card } from "./ui/card";
import { TrendingUp, Users, MessageSquare, Award } from "lucide-react";

export function StatsWidget({ stats = null }) {
  const displayStats = [
    {
      label: "Total Posts",
      value: stats ? stats.totalPosts : "0",
      icon: MessageSquare
    },
    {
      label: "Active Members",
      value: stats ? stats.activeMembers : "0",
      icon: Users
    },
    {
      label: "Posts Today",
      value: stats ? stats.postsToday : "0",
      icon: TrendingUp
    }
  ];

  const topContributors = stats && stats.topContributors ? stats.topContributors : [];

  return (
    <Card className="p-5 shadow-[0_8px_30px_rgb(157,92,255,0.02)] border-[#EBE8F4] bg-white gap-0">
      <h3 className="font-medium mb-4">Community Stats</h3>
      <div className="space-y-3 mb-6">
        {displayStats.map((stat) =>
        <div key={stat.label} className="flex items-center justify-between p-2 bg-accent/30 rounded">
            <div className="flex items-center gap-2">
              <stat.icon className="w-4 h-4 text-primary" />
              <span className="text-sm">{stat.label}</span>
            </div>
            <span className="font-medium">{stat.value}</span>
          </div>
        )}
      </div>

      <div className="border-t border-border pt-4">
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-5 h-5 text-primary" />
          <h4 className="font-medium text-sm">Top Contributors</h4>
        </div>
        <div className="space-y-2">
          {topContributors.map((contributor, index) =>
          <div key={contributor.id} className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground w-4">{index + 1}</span>
              {contributor.avatar ? (
                <img
                  src={contributor.avatar}
                  alt={contributor.name}
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-[9px]">
                  {contributor.name ? contributor.name.charAt(0).toUpperCase() : "U"}
                </div>
              )}
            
              <span className="text-sm flex-1 truncate">{contributor.name || "Anonymous"}</span>
              <span className="text-xs text-muted-foreground">{contributor.posts}</span>
            </div>
          )}
          {topContributors.length === 0 && (
            <p className="text-xs text-muted-foreground italic">No contributors yet.</p>
          )}
        </div>
      </div>
    </Card>);

}
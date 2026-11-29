import { Card } from "./ui/card";
import { Megaphone } from "lucide-react";
import { useNavigate } from "react-router";

function formatTimeAgo(dateStr) {
  if (!dateStr) return "Just now";
  let normalizedDateStr = dateStr;
  if (typeof normalizedDateStr === "string" && !normalizedDateStr.endsWith("Z") && !normalizedDateStr.includes("+")) {
    normalizedDateStr += "Z";
  }
  const date = new Date(normalizedDateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hr ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day ago`;
}

export function AnnouncementsWidget({ announcements = [] }) {
  const navigate = useNavigate();

  return (
    <Card className="p-5 shadow-[0_8px_30px_rgb(157,92,255,0.02)] border-[#EBE8F4] bg-white gap-0">
      <div className="flex items-center gap-2 mb-4">
        <Megaphone className="w-5 h-5 text-primary" />
        <h3 className="font-medium">Recent Announcements</h3>
      </div>
      <div className="space-y-3">
        {announcements.map((announcement) =>
        <div 
          key={announcement.id} 
          className="flex justify-between items-start hover:bg-accent/30 p-2 rounded transition-colors cursor-pointer"
          onClick={() => navigate('/orgadmin/community/announcements')}
        >
            <h4 className="text-sm">{announcement.title}</h4>
            <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
              {formatTimeAgo(announcement.createdAt)}
            </span>
          </div>
        )}
        {announcements.length === 0 && (
          <p className="text-xs text-muted-foreground italic">No recent announcements.</p>
        )}
      </div>
    </Card>);

}
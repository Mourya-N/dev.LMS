import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { useNavigate } from "react-router";
import { Pin, Edit, Trash2, PinOff, Eye, Star } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel } from
"./ui/dropdown-menu";
import { togglePinAnnouncement, deleteAnnouncement } from "../../../services/CommunityService";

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

export function PinnedAnnouncements({ announcements = [], onRefresh }) {
  const navigate = useNavigate();

  const handleUnpin = async (id) => {
    try {
      await togglePinAnnouncement(id);
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this announcement?")) {
      try {
        await deleteAnnouncement(id);
        if (onRefresh) onRefresh();
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Only filter pinned announcements
  const pinnedList = announcements.filter(a => a.isPinned);

  if (pinnedList.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer hover:text-primary transition-colors"
          onClick={() => navigate('/orgadmin/community/announcements')}
        >
          <Pin className="w-5 h-5 text-primary" />
          <h3 className="font-medium">Pinned Announcements</h3>
        </div>
        <Badge variant="outline" className="text-xs border-primary text-primary">
          Admin View
        </Badge>
      </div>
      {pinnedList.map((announcement) =>
        <div key={announcement.id} className="p-5 shadow-[0_8px_30px_rgb(157,92,255,0.02)] bg-[#F4F1FE]/80 hover:shadow-md transition-all group border border-[#EBE8F4] border-l-4 border-l-primary rounded-2xl flex flex-col gap-2 relative">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold text-gray-900">{announcement.title}</h4>
                <Badge className="bg-primary text-primary-foreground text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
                  📌 Pinned
                </Badge>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed">{announcement.description}</p>
              <div className="flex items-center gap-3 text-[10px] text-gray-400 mt-2 font-medium">
                <span className="bg-white border border-[#EBE8F4] px-2 py-0.5 rounded-md text-primary">
                  Posted by {announcement.postedBy || "Admin"}
                </span>
                <span>{formatTimeAgo(announcement.createdAt)}</span>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Edit className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-white border border-gray-100 shadow-md">
                <DropdownMenuLabel>Announcement Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleUnpin(announcement.id)}>
                  <PinOff className="h-4 w-4 mr-2" />
                  Unpin
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(announcement.id)}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      )}
    </div>);

}
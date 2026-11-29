import { Button } from "./ui/button";
import { Plus, Calendar, FolderKanban } from "lucide-react";
import { useNavigate } from "react-router";

export function AdminControls() {
  const navigate = useNavigate();

  return (
    <div className="flex gap-3 flex-wrap">
      <Button
        className="bg-primary hover:bg-primary/90 text-primary-foreground"
        onClick={() => navigate('/orgadmin/community/announcements')}
      >
        <Plus className="w-4 h-4 mr-2" />
        New Announcement
      </Button>
    </div>);

}
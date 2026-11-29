import { Card } from "./ui/card";
import { Calendar, Edit, Trash2 } from "lucide-react";
import { Button } from "./ui/button";
import { deleteEvent } from "../../../services/CommunityService";

export function EventsWidget({ events = [], onRefresh }) {
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      try {
        await deleteEvent(id);
        if (onRefresh) onRefresh();
      } catch (e) {
        console.error("Failed to delete event", e);
      }
    }
  };

  return (
    <Card className="p-4 shadow-sm bg-white">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="w-5 h-5 text-primary" />
        <h3 className="font-medium">Upcoming Events</h3>
      </div>
      <div className="space-y-3">
        {events.map((event) =>
        <div key={event.id} className="border-l-4 border-primary pl-3 py-2 group hover:bg-accent/30 transition-colors rounded-r">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h4 className="text-sm font-medium">{event.name}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">{event.date}</p>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  onClick={() => handleDelete(event.id)}
                  variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive hover:text-destructive">
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        )}
        {events.length === 0 && (
          <p className="text-xs text-muted-foreground italic">No upcoming events.</p>
        )}
      </div>
    </Card>);

}
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import { Shield, Users, BarChart3 } from "lucide-react";

export function AdminModeBanner() {
  return (
    <Card className="p-4 shadow-sm bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-l-4 border-l-primary">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Shield className="w-5 h-5 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-semibold">Admin Dashboard Mode</h2>
              <Badge className="bg-primary text-primary-foreground">Active</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Enhanced moderation controls and analytics enabled
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-card rounded-lg border border-border">
            <Users className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground">892 Active</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-card rounded-lg border border-border">
            <BarChart3 className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground">34 Posts Today</span>
          </div>
        </div>
      </div>
    </Card>);

}
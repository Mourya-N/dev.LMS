import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Flag, Eye, CheckCircle2, AlertTriangle, Trash2, UserX } from "lucide-react";

export function ReportCard({ 
  id, 
  title, 
  category, 
  timeAgo, 
  status, 
  severity, 
  authorInitial, 
  authorName, 
  content, 
  reporterName, 
  reporterAvatar, 
  reportsCount,
  actionRequired,
  onAction
}) {
  const getSeverityColors = (sev) => {
    switch (sev) {
      case "High Severity": return "bg-red-50 text-red-600 border-red-200";
      case "Medium Severity": return "bg-orange-50 text-orange-600 border-orange-200";
      case "Low Severity": return "bg-green-50 text-green-600 border-green-200";
      default: return "bg-gray-50 text-gray-600 border-gray-200";
    }
  };

  const getStatusColors = (stat) => {
    switch (stat) {
      case "Pending": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Reviewed": return "bg-blue-100 text-blue-800 border-blue-200";
      case "Dismissed": return "bg-gray-100 text-gray-800 border-gray-200";
      case "Resolved": return "bg-green-100 text-green-800 border-green-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const isRedTitle = title && (title.includes("Misinformation") || title.includes("Spam") || title.includes("Inappropriate") || title.includes("Academic"));
  const isPending = status === "Pending";

  return (
    <Card className={`border ${isPending ? 'border-red-200' : 'border-border'} shadow-sm overflow-hidden flex flex-col bg-white`}>
      <div className="flex flex-1 p-5 gap-4">
        {/* Flag Icon & Count */}
        <div className="flex flex-col items-center gap-1 w-12 pt-1">
          <div className={`p-2 rounded-lg ${isPending ? 'bg-red-50 text-red-500' : 'bg-gray-50 text-gray-400'}`}>
            <Flag className="w-5 h-5" />
          </div>
          <span className={`font-bold text-sm ${isPending ? 'text-red-500' : 'text-gray-500'}`}>{reportsCount}</span>
        </div>

        {/* Main Content */}
        <div className="flex-1 space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <Badge variant="outline" className={getStatusColors(status)}>{status}</Badge>
              <Badge variant="outline" className={getSeverityColors(severity)}>{severity}</Badge>
              <span className="text-muted-foreground text-sm">{category} &middot; {timeAgo}</span>
            </div>
            <h3 className={`text-lg font-semibold ${isRedTitle ? 'text-red-600' : 'text-foreground'}`}>
              {title}
            </h3>
          </div>

          {/* Reported Message Box */}
          <div className="bg-accent/40 rounded-xl p-4 border border-border">
            <div className="flex items-center gap-2 mb-3">
              <Avatar className="w-6 h-6">
                <AvatarFallback className="bg-gray-200 text-xs text-gray-600">{authorInitial || "U"}</AvatarFallback>
              </Avatar>
              <span className="font-medium text-sm text-gray-700">{authorName}</span>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed">
              {content}
            </p>
          </div>

          {/* Reporter Info */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Avatar className="w-6 h-6">
              <AvatarImage src={reporterAvatar} />
              <AvatarFallback>{reporterName ? reporterName.charAt(0) : "R"}</AvatarFallback>
            </Avatar>
            <span>Reported by <span className="font-medium text-foreground">{reporterName}</span> &middot; {reportsCount} reports</span>
          </div>
        </div>

        {/* Actions Sidebar */}
        <div className="flex flex-col gap-2 w-36 ml-4">
          <Button
            onClick={() => onAction?.(id, 'dismiss')}
            className="w-full justify-start bg-green-600 hover:bg-green-700 text-white text-xs h-9">
            <CheckCircle2 className="w-4 h-4 mr-2" /> Dismiss
          </Button>
          <Button
            onClick={() => onAction?.(id, 'warn')}
            className="w-full justify-start bg-orange-500 hover:bg-orange-600 text-white text-xs h-9">
            <AlertTriangle className="w-4 h-4 mr-2" /> Warn User
          </Button>
          <Button
            onClick={() => onAction?.(id, 'remove')}
            className="w-full justify-start bg-red-600 hover:bg-red-700 text-white text-xs h-9">
            <Trash2 className="w-4 h-4 mr-2" /> Remove Post
          </Button>
          <Button
            onClick={() => onAction?.(id, 'suspend')}
            className="w-full justify-start bg-slate-900 hover:bg-slate-800 text-white text-xs h-9">
            <UserX className="w-4 h-4 mr-2" /> Suspend
          </Button>
        </div>
      </div>

      {/* Footer Banner */}
      {actionRequired && (
        <div className="bg-red-50 px-5 py-3 border-t border-red-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-red-600 text-sm font-medium">
            <AlertTriangle className="w-4 h-4" />
            Action required &middot; {reportsCount} users have flagged this content
          </div>
        </div>
      )}
    </Card>
  );
}

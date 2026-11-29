import { useState, useEffect } from "react";
import { TopNavigation } from "../top-navigation";
import { Badge } from "../ui/badge";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Search, AlertTriangle, Eye, CheckCircle2, Flag, HelpCircle } from "lucide-react";
import { ReportCard } from "../report-card";
import { getReports, resolveReport } from "../../../../services/CommunityService";

export function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchReportsList = async () => {
    try {
      const res = await getReports();
      setReports(res.data);
    } catch (e) {
      console.error("Failed to load reports", e);
    }
  };

  useEffect(() => {
    fetchReportsList();
  }, []);

  const handleAction = async (id, action) => {
    try {
      await resolveReport(id, action);
      alert(`Report action '${action}' completed successfully!`);
      fetchReportsList();
    } catch (e) {
      console.error("Failed to resolve report", e);
    }
  };

  const filteredReports = reports.filter(report => {
    const titleVal = report.title || "";
    const contentVal = report.content || "";
    const matchesSearch = titleVal.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contentVal.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "All" || (report.status && report.status.toLowerCase() === activeTab.toLowerCase());
    return matchesSearch && matchesTab;
  });

  const pendingCount = reports.filter(r => r.status && r.status.toLowerCase() === "pending").length;
  const underReviewCount = reports.filter(r => r.status && (r.status.toLowerCase() === "reviewed" || r.status.toLowerCase() === "under review")).length;
  const resolvedCount = reports.filter(r => r.status && r.status.toLowerCase() === "resolved").length;
  const dismissedCount = reports.filter(r => r.status && r.status.toLowerCase() === "dismissed").length;

  return (
    <div className="community-admin font-inter text-slate-800">
      <div className="min-h-screen bg-transparent pb-12">
        <TopNavigation />

        <div className="max-w-[1440px] mx-auto px-6 py-8">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-bold">Reports & Moderation</h1>
              {pendingCount > 0 && (
                <Badge className="bg-red-500 hover:bg-red-600 text-white border-none rounded-full px-3">
                  {pendingCount} pending
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground">Review and take action on reported community content</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            <Card className="p-4 border-yellow-200 bg-yellow-50/30 flex items-center gap-4 shadow-sm">
              <AlertTriangle className="w-6 h-6 text-yellow-600" />
              <div>
                <div className="text-2xl font-bold text-yellow-700 leading-none">{pendingCount}</div>
                <div className="text-sm text-yellow-700 font-medium">Pending Review</div>
              </div>
            </Card>
            <Card className="p-4 border-blue-200 bg-blue-50/30 flex items-center gap-4 shadow-sm">
              <Eye className="w-6 h-6 text-blue-600" />
              <div>
                <div className="text-2xl font-bold text-blue-700 leading-none">{underReviewCount}</div>
                <div className="text-sm text-blue-700 font-medium">Under Review</div>
              </div>
            </Card>
            <Card className="p-4 border-green-200 bg-green-50/30 flex items-center gap-4 shadow-sm">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
              <div>
                <div className="text-2xl font-bold text-green-700 leading-none">{resolvedCount}</div>
                <div className="text-sm text-green-700 font-medium">Resolved</div>
              </div>
            </Card>
            <Card className="p-4 border-gray-200 bg-gray-50/50 flex items-center gap-4 shadow-sm">
              <Flag className="w-6 h-6 text-gray-400" />
              <div>
                <div className="text-2xl font-bold text-gray-600 leading-none">{dismissedCount}</div>
                <div className="text-sm text-gray-600 font-medium">Dismissed</div>
              </div>
            </Card>
          </div>

          {/* Filter Bar */}
          <Card className="p-2 flex items-center justify-between border-border shadow-sm mb-6 bg-white">
            <div className="relative w-full max-w-sm ml-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search reports..."
                className="pl-9 bg-transparent border-none shadow-none focus-visible:ring-0"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-1">
              {["All", "Pending", "Resolved", "Dismissed"].map(tab => (
                <Button
                  key={tab}
                  variant={activeTab === tab ? "default" : "ghost"}
                  className={activeTab === tab ? "bg-primary text-primary-foreground" : "text-foreground font-normal hover:bg-accent"}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </Button>
              ))}
            </div>
          </Card>

          {/* Report List */}
          <div className="space-y-4">
            {filteredReports.map((report) => (
              <ReportCard 
                key={report.id} 
                id={report.id}
                title={report.title}
                category={report.category}
                timeAgo={report.timeAgo}
                status={report.status}
                severity={report.severity}
                authorInitial={report.authorInitial}
                authorName={report.authorName}
                content={report.content}
                reporterName={report.reporterName}
                reporterAvatar={report.reporterAvatar}
                reportsCount={report.reportsCount}
                actionRequired={report.actionRequired}
                onAction={handleAction}
              />
            ))}
            {filteredReports.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No reports found matching your filters.
              </div>
            )}
          </div>
        </div>

        {/* Floating Help Button */}
        <Button variant="outline" size="icon" className="fixed bottom-6 right-6 h-12 w-12 rounded-full shadow-lg border-border bg-background bg-white">
          <HelpCircle className="w-6 h-6 text-muted-foreground" />
        </Button>
      </div>
    </div>
  );
}

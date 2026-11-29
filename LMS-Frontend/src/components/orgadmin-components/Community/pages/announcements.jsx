import { useState, useEffect, useMemo } from "react";
import { TopNavigation } from "../top-navigation";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Plus, Search, Pin } from "lucide-react";
import { AnnouncementCard } from "../announcement-card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Textarea } from "../ui/textarea";
import { getAnnouncements, createAnnouncement, togglePinAnnouncement, deleteAnnouncement, uploadFile } from "../../../../services/CommunityService";
import { getAllCourses } from "../../../../services/OrgAdminService";
import { useAuth } from "../../../../context/AuthContext";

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

export function AnnouncementsPage() {
  const { auth } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  
  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [courses, setCourses] = useState([]);

  // File upload state
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [attachmentType, setAttachmentType] = useState(""); // "image" | "pdf" | ""
  const [attachmentFileName, setAttachmentFileName] = useState("");
  const [uploadingAttachment, setUploadingAttachment] = useState(false);

  const fetchAnnouncementsList = async () => {
    try {
      const res = await getAnnouncements();
      setAnnouncements(res.data);
    } catch (e) {
      console.error("Failed to load announcements", e);
    }
  };

  useEffect(() => {
    fetchAnnouncementsList();
  }, []);

  useEffect(() => {
    if (auth?.organizationId) {
      getAllCourses(auth.organizationId)
        .then(res => {
          setCourses(res.data || []);
        })
        .catch(err => {
          console.error("Failed to fetch courses for announcements dropdown", err);
        });
    }
  }, [auth?.organizationId]);

  const handleAttachmentUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingAttachment(true);
    try {
      const res = await uploadFile(file);
      const url = res.url || res.data?.url;
      setAttachmentUrl(url);
      setAttachmentFileName(file.name);
      
      if (file.type.startsWith("image/")) {
        setAttachmentType("image");
      } else if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
        setAttachmentType("pdf");
      } else {
        setAttachmentType("raw");
      }
    } catch (err) {
      console.error("Attachment upload failed", err);
      alert("Failed to upload attachment. Please try again.");
    } finally {
      setUploadingAttachment(false);
    }
  };

  const getAudienceLabel = (aud) => {
    if (!aud || aud === "All Students") return "All Students";
    const course = courses.find(c => c.id === aud);
    return course ? course.title : aud;
  };

  const handleCreate = async (isPinnedValue = false) => {
    if (!title.trim() || !description.trim()) return;
    try {
      await createAnnouncement({
        title,
        description,
        isPinned: isPinnedValue,
        imageUrl: attachmentType === "image" ? attachmentUrl : null,
        pdfUrl: attachmentType === "pdf" ? attachmentUrl : null,
        targetAudience: "All Students"
      });
      setTitle("");
      setDescription("");
      setAttachmentUrl("");
      setAttachmentType("");
      setAttachmentFileName("");
      setDialogOpen(false);
      fetchAnnouncementsList();
    } catch (e) {
      console.error("Failed to create announcement", e);
    }
  };

  const handlePin = async (id) => {
    try {
      await togglePinAnnouncement(id);
      fetchAnnouncementsList();
    } catch (e) {
      console.error("Failed to pin announcement", e);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAnnouncement(id);
      fetchAnnouncementsList();
    } catch (e) {
      console.error("Failed to delete announcement", e);
    }
  };

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTab = activeTab === "All" || (activeTab === "Published" && !item.isPinned) || (activeTab === "Pinned" && item.isPinned);
      return matchesSearch && matchesTab;
    });
  }, [announcements, searchQuery, activeTab]);

  const pinned = filteredAnnouncements.filter(a => a.isPinned);
  const unpinned = filteredAnnouncements.filter(a => !a.isPinned);

  const stats = {
    published: announcements.length,
    pinned: announcements.filter(a => a.isPinned).length
  };

  return (
    <div className="community-admin font-inter text-slate-800">
      <div className="min-h-screen bg-transparent pb-8">
        <TopNavigation />

        <div className="max-w-[1440px] mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-1">Announcement Management</h1>
              <p className="text-muted-foreground">{stats.published} published &middot; {stats.pinned} pinned</p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Plus className="w-4 h-4 mr-2" />
                  New Announcement
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px] bg-white">
                <DialogHeader>
                  <DialogTitle>Create New Announcement</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <label htmlFor="title" className="text-sm font-medium">Title</label>
                    <Input 
                      id="title" 
                      placeholder="Enter announcement title" 
                      value={title} 
                      onChange={(e) => setTitle(e.target.value)} 
                    />
                  </div>
                  <div className="grid gap-2">
                    <label htmlFor="content" className="text-sm font-medium">Content</label>
                    <Textarea 
                      id="content" 
                      placeholder="Type your announcement here..." 
                      className="min-h-[150px] bg-transparent" 
                      value={description} 
                      onChange={(e) => setDescription(e.target.value)} 
                    />
                  </div>

                  <div className="grid gap-2">
                    <label className="text-sm font-medium">Attachment (Image or PDF)</label>
                    <div className="flex items-center gap-2">
                      <Input 
                        type="file" 
                        accept="image/*,.pdf" 
                        onChange={handleAttachmentUpload} 
                        className="cursor-pointer"
                        disabled={uploadingAttachment}
                      />
                      {uploadingAttachment && <span className="text-xs text-primary animate-pulse">Uploading...</span>}
                    </div>
                    {attachmentUrl && (
                      <div className="flex items-center gap-2 mt-1 bg-slate-50 p-2 rounded-lg border border-[#EBE8F4]">
                        {attachmentType === "image" ? (
                          <img src={attachmentUrl} alt="preview" className="h-10 w-10 object-cover rounded border border-border" />
                        ) : (
                          <span className="text-sm">📄</span>
                        )}
                        <span className="text-xs text-muted-foreground truncate flex-1">{attachmentFileName || "Uploaded file"}</span>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 text-red-500 hover:text-red-600 hover:bg-transparent"
                          onClick={() => {
                            setAttachmentUrl("");
                            setAttachmentType("");
                            setAttachmentFileName("");
                          }}
                        >
                          Remove
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" className="border-border" onClick={() => handleCreate(false)}>Save Draft</Button>
                  <Button className="bg-primary text-primary-foreground" onClick={() => handleCreate(true)}>Publish &amp; Pin</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="bg-card border border-[#EBE8F4] p-3 rounded-2xl flex items-center justify-between mb-8 shadow-[0_8px_30px_rgb(157,92,255,0.02)] bg-white">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search announcements..."
                className="pl-9 bg-input-background border-none shadow-none focus-visible:ring-0"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              {["All", "Published", "Pinned"].map((tab) => (
                <Button
                  key={tab}
                  variant={activeTab === tab ? "default" : "ghost"}
                  onClick={() => setActiveTab(tab)}
                  className={activeTab === tab ? "bg-primary text-primary-foreground" : "text-muted-foreground"}
                >
                  {tab}
                </Button>
              ))}
            </div>
          </div>

          {pinned.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center gap-2 text-primary font-medium mb-4">
                <Pin className="w-4 h-4" />
                <h2>Pinned Announcements</h2>
              </div>
              <div className="space-y-4">
                {pinned.map(announcement => (
                  <AnnouncementCard 
                    key={announcement.id} 
                    id={announcement.id}
                    title={announcement.title}
                    content={announcement.description}
                    isPinned={announcement.isPinned}
                    postedBy={announcement.postedBy}
                    timeAgo={formatTimeAgo(announcement.createdAt)}
                    onPin={handlePin}
                    onDelete={handleDelete}
                    audience={getAudienceLabel(announcement.targetAudience)}
                    imageUrl={announcement.imageUrl}
                    pdfUrl={announcement.pdfUrl}
                  />
                ))}
              </div>
            </div>
          )}

          <div>
            <h2 className="text-muted-foreground font-medium mb-4">All Announcements</h2>
            <div className="space-y-4">
              {unpinned.map(announcement => (
                <AnnouncementCard 
                  key={announcement.id} 
                  id={announcement.id}
                  title={announcement.title}
                  content={announcement.description}
                  isPinned={announcement.isPinned}
                  postedBy={announcement.postedBy}
                  timeAgo={formatTimeAgo(announcement.createdAt)}
                  onPin={handlePin}
                  onDelete={handleDelete}
                  audience={getAudienceLabel(announcement.targetAudience)}
                  imageUrl={announcement.imageUrl}
                  pdfUrl={announcement.pdfUrl}
                />
              ))}
              {unpinned.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  No announcements found matching your criteria.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

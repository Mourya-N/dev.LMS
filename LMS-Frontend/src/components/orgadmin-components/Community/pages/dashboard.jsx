import { useState, useEffect } from "react";
import PageHeader from "../../../common-components/PageHeader";
import { Users } from "lucide-react";
import { AdminControls } from "../admin-controls";
import { PostComposer } from "../post-composer";
import { PinnedAnnouncements } from "../pinned-announcements";
import { CommunityPost } from "../community-post";
import { AnnouncementsWidget } from "../announcements-widget";
import { StatsWidget } from "../stats-widget";
import { getFeed, getStats, getAnnouncements } from "../../../../services/CommunityService";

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

export function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);

  const fetchData = async () => {
    try {
      const feedRes = await getFeed();
      setPosts(feedRes.data);

      const statsRes = await getStats();
      setStats(statsRes.data);

      const announcementsRes = await getAnnouncements();
      setAnnouncements(announcementsRes.data);
    } catch (e) {
      console.error("Failed to fetch dashboard data", e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const mappedPosts = posts.map(post => ({
    id: post.id,
    author: post.createdByName || "Anonymous",
    avatar: post.profilePictureUrl || "",
    role: post.role || "Student",
    timestamp: formatTimeAgo(post.createdAt),
    content: post.content,
    likes: post.likesCount,
    comments: post.commentsCount,
    shares: 0,
    isPinned: post.isPinned,
    isLiked: post.isLiked,
    fileUrl: post.fileUrl,
    fileType: post.fileType,
    fileName: post.fileName,
    existingComments: (post.comments || []).map(c => ({
      id: c.id,
      author: c.createdByName || "Anonymous",
      avatar: c.profilePictureUrl || "",
      role: c.role || "Student",
      content: c.content,
      timestamp: formatTimeAgo(c.createdAt),
      likes: 0
    }))
  }));

  return (
    <div className="min-h-screen bg-transparent text-slate-800 font-inter">
      <div className="max-w-[1440px] mx-auto px-6 py-6">
        <PageHeader
          title="Community"
          subtitle="Manage discussions, share announcements, and engage with the student community"
          icon={Users}
        />

        <div className="space-y-4 mb-6">
          <AdminControls />
        </div>

        <div className="flex gap-6">
          <div className="flex-1 space-y-6">
            <PostComposer onRefresh={fetchData} />

            <PinnedAnnouncements announcements={announcements} onRefresh={fetchData} />

            <div className="space-y-4">
              <h3 className="font-medium">Community Feed</h3>
              {mappedPosts.map((post, index) =>
                <CommunityPost key={post.id || index} {...post} onRefresh={fetchData} />
              )}
              {mappedPosts.length === 0 && (
                <div className="text-center py-12 bg-white border border-[#EBE8F4] rounded-2xl text-muted-foreground shadow-[0_8px_30px_rgb(157,92,255,0.02)]">
                  No community discussions yet.
                </div>
              )}
            </div>
          </div>

          <div className="w-80 space-y-4">
            <AnnouncementsWidget announcements={announcements} />
            <StatsWidget stats={stats} />
          </div>
        </div>
      </div>
    </div>);
}

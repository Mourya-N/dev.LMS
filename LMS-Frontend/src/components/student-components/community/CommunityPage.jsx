import React, { useState, useEffect } from "react";
import PageHeader from "../../common-components/PageHeader";
import { Image, FileText, Link, Bell, Search, Users } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import {
  getFeed,
  createPost,
  getAnnouncements,
  getDocuments,
  shareDocument,
  uploadFile
} from "../../../services/CommunityService";

import UploadPhotoModal from "./UploadPhotoModal";
import UploadDocumentModal from "./UploadDocumentModal";
import ShareResourceModal from "./ShareResourceModal";
import AnnouncementCard from "./AnnouncementCard";
import DocumentCard from "./DocumentCard";
import PostCard from "./PostCard";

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

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, Math.min(2, parts[0].length)).toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

function CommunityPage() {
  const { studentAuth } = useAuth();
  const [posts, setPosts] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [postText, setPostText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [modal, setModal] = useState(null); // "photo" | "document" | "resource" | null

  const currentUserInitials = getInitials(studentAuth?.name || "Student User");

  const fetchFeed = async (searchVal = searchQuery) => {
    try {
      const res = await getFeed(searchVal);
      setPosts(res.data || []);
    } catch (e) {
      console.error("Failed to fetch community posts", e);
    }
  };

  const fetchAnnouncements = async () => {
    try {
      const res = await getAnnouncements();
      setAnnouncements(res.data || []);
    } catch (e) {
      console.error("Failed to fetch announcements", e);
    }
  };

  const fetchDocuments = async () => {
    try {
      const res = await getDocuments();
      setDocuments(res.data || []);
    } catch (e) {
      console.error("Failed to fetch documents", e);
    }
  };

  useEffect(() => {
    fetchFeed();
    fetchAnnouncements();
    fetchDocuments();
  }, []);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    fetchFeed(val);
  };

  const handleCreatePost = async () => {
    if (!postText.trim()) return;
    try {
      await createPost({ content: postText });
      setPostText("");
      fetchFeed();
    } catch (e) {
      console.error("Failed to create post", e);
    }
  };

  const handleUploadPhoto = async (file) => {
    try {
      const uploadRes = await uploadFile(file);
      const fileUrl = uploadRes.url || uploadRes.data?.url || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500";
      await createPost({
        content: `Shared an image: ${file.name}`,
        fileUrl: fileUrl,
        fileType: "IMAGE",
        fileName: file.name
      });
      fetchFeed();
    } catch (e) {
      console.error("Failed to share image post", e);
    }
  };

  const handleUploadDocument = async (file) => {
    try {
      const uploadRes = await uploadFile(file);
      const fileUrl = uploadRes.url || uploadRes.data?.url || "https://arxiv.org/pdf/2103.11943.pdf";
      await shareDocument({
        title: file.name,
        description: "Shared document via community board",
        fileType: file.name.split('.').pop().toUpperCase(),
        fileUrl: fileUrl
      });
      fetchDocuments();
      // Also post to feed
      await createPost({
        content: `Shared a document: ${file.name}`,
        fileUrl: fileUrl,
        fileType: file.name.split('.').pop().toUpperCase(),
        fileName: file.name
      });
      fetchFeed();
    } catch (e) {
      console.error("Failed to share document", e);
    }
  };

  const handleShareResource = async (resource) => {
    try {
      await createPost({
        content: resource.description || `Shared a resource: ${resource.title}`,
        linkUrl: resource.link,
        linkTitle: resource.title
      });
      fetchFeed();
    } catch (e) {
      console.error("Failed to share resource", e);
    }
  };

  const closeModal = () => setModal(null);

  return (
    <div className="px-4 sm:px-6 md:px-8 lg:px-10 py-6 bg-transparent w-full font-inter">
      <div className="max-w-screen-xl mx-auto">
        <PageHeader
          title="Community"
          subtitle="Connect, share resources, and discuss topics with fellow students and administrators"
          icon={Users}
        />

        <div className="flex gap-6">
          {/* ── Main Feed ── */}
          <div className="flex-1 min-w-0 space-y-5">
            {/* Community Search */}
            <div className="flex items-center gap-2 border border-slate-200 rounded-[32px] px-4 py-2.5 bg-white w-full max-w-lg focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 transition-all">
              <Search size={15} className="text-gray-400 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search posts, topics, and discussions..."
                className="flex-1 text-sm outline-none text-gray-700 placeholder-gray-400 bg-transparent"
              />
            </div>

            {/* Post Composer */}
            <div className="bento-card bento-animate delay-100 p-5">
              <div className="flex gap-3 items-start">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-sm font-semibold">{currentUserInitials}</span>
                </div>
                <textarea
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                  placeholder="Ask a question, share a resource, or start a discussion..."
                  rows={3}
                  className="flex-1 text-sm text-gray-700 placeholder-gray-400 outline-none resize-none border border-slate-200 rounded-xl px-4 py-3 focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all bg-slate-50/50"
                />
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <div className="flex gap-4">
                  <button
                    onClick={() => setModal("photo")}
                    className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors"
                  >
                    <Image size={16} />
                    Add Image
                  </button>
                  <button
                    onClick={() => setModal("document")}
                    className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors"
                  >
                    <FileText size={16} />
                    Add Document
                  </button>
                  <button
                    onClick={() => setModal("resource")}
                    className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors"
                  >
                    <Link size={16} />
                    Share Resource
                  </button>
                </div>
                <button
                  onClick={handleCreatePost}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold px-6 py-2.5 rounded-xl transition-all shadow-[0_4px_12px_rgba(139,92,246,0.15)] hover:-translate-y-0.5 active:translate-y-0"
                >
                  Post
                </button>
              </div>
            </div>

            {/* Announcements Section */}
            {announcements.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-base">📌</span>
                  <h2 className="text-base font-bold text-gray-900">Announcements</h2>
                </div>
                <div className="space-y-3">
                  {announcements.map((a) => (
                    <AnnouncementCard
                      key={a.id}
                      title={a.title}
                      description={a.description}
                      timeAgo={formatTimeAgo(a.createdAt)}
                      postedBy={a.postedBy}
                      isPinned={a.isPinned}
                      imageUrl={a.imageUrl}
                      pdfUrl={a.pdfUrl}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Documents Section */}
            {documents.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <h2 className="text-base font-bold text-gray-900">Shared Documents</h2>
                </div>
                <div className="space-y-3">
                  {documents.map((d) => (
                    <DocumentCard
                      key={d.id}
                      title={d.title}
                      sharedBy={d.sharedBy}
                      description={d.description}
                      fileType={d.fileType}
                      onView={() => window.open(d.fileUrl, "_blank")}
                      onDownload={() => window.open(d.fileUrl, "_blank")}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Recent Discussions */}
            <div>
              <h2 className="text-base font-bold text-gray-900 mb-3">Recent Discussions</h2>
              <div className="space-y-4">
                {posts.map((post, index) => (
                  <PostCard
                    key={post.id}
                    id={post.id}
                    index={index}
                    initials={post.createdByInitials || "U"}
                    avatarColor={post.avatarColor || "bg-purple-500"}
                    name={post.createdByName || "Anonymous"}
                    department={post.department || "General"}
                    semester={post.semester}
                    timeAgo={formatTimeAgo(post.createdAt)}
                    content={post.content}
                    likes={post.likesCount}
                    comments={post.comments}
                    currentUserInitials={currentUserInitials}
                    isLiked={post.isLiked}
                    profilePictureUrl={post.profilePictureUrl}
                    role={post.role}
                    fileUrl={post.fileUrl}
                    fileType={post.fileType}
                    fileName={post.fileName}
                  />
                ))}
                {posts.length === 0 && (
                  <div className="bento-card text-center py-12 text-slate-500">
                    No discussions yet. Be the first to post!
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Right Sidebar ── */}
          <aside className="w-64 flex-shrink-0 space-y-5">
            {/* Recent Announcements */}
            <div className="bento-card bento-animate delay-150 p-5">
              <div className="flex items-center gap-2 mb-3">
                <Bell size={16} className="text-primary" />
                <h3 className="text-sm font-semibold text-gray-800">Recent Announcements</h3>
              </div>
              <div className="space-y-3">
                {announcements.slice(0, 3).map((a) => (
                  <div key={a.id}>
                    <p className="text-sm font-medium text-gray-800">{a.title}</p>
                    <p className="text-xs text-gray-400">{formatTimeAgo(a.createdAt)}</p>
                  </div>
                ))}
                {announcements.length === 0 && (
                  <p className="text-xs text-gray-400 italic">No recent announcements.</p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ── Modals ── */}
      {modal === "photo" && (
        <UploadPhotoModal onClose={closeModal} onUpload={handleUploadPhoto} />
      )}
      {modal === "document" && (
        <UploadDocumentModal onClose={closeModal} onUpload={handleUploadDocument} />
      )}
      {modal === "resource" && (
        <ShareResourceModal onClose={closeModal} onSubmit={handleShareResource} />
      )}
    </div>
  );
}

export default CommunityPage;

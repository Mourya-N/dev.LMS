import React, { useState, useRef, useEffect } from "react";
import { ThumbsUp, MessageCircle, FileText, Bookmark, Send } from "lucide-react";
import { likePost, addComment } from "../../../services/CommunityService";

const SHARE_OPTIONS = [
  "Share to Class",
  "Share to Department",
  "Share to Study Group",
  "Share to Community",
];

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

function Avatar({ initials, color = "bg-primary", src = null }) {
  if (src) {
    return (
      <img
        src={src}
        alt="avatar"
        className="w-10 h-10 rounded-full object-cover flex-shrink-0"
      />
    );
  }
  return (
    <div
      className={`w-10 h-10 rounded-full ${color} flex items-center justify-center flex-shrink-0`}
    >
      <span className="text-white text-sm font-semibold">{initials}</span>
    </div>
  );
}

function PostCard({
  id,
  initials,
  avatarColor,
  name,
  department,
  semester,
  timeAgo,
  content,
  likes = 0,
  comments = [],
  currentUserInitials = "DS",
  isLiked = false,
  profilePictureUrl = null,
  role = "",
  fileUrl = null,
  fileType = null,
  fileName = null,
  index = 0,
}) {
  const [liked, setLiked] = useState(isLiked);
  const [likeCount, setLikeCount] = useState(likes);
  const [bookmarked, setBookmarked] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  
  // Format initial comments from server
  const formattedComments = (comments || []).map(c => ({
    initials: c.createdByInitials || "U",
    name: c.createdByName || "Anonymous",
    text: c.content,
    avatar: c.profilePictureUrl || "",
    role: c.role || "",
    timeAgo: formatTimeAgo(c.createdAt)
  }));
  const [commentList, setCommentList] = useState(formattedComments);
  const shareRef = useRef(null);

  useEffect(() => {
    setLiked(isLiked);
    setLikeCount(likes);
  }, [isLiked, likes]);

  useEffect(() => {
    setCommentList((comments || []).map(c => ({
      initials: c.createdByInitials || "U",
      name: c.createdByName || "Anonymous",
      text: c.content,
      avatar: c.profilePictureUrl || "",
      role: c.role || "",
      timeAgo: formatTimeAgo(c.createdAt)
    })));
  }, [comments]);

  // Close share menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (shareRef.current && !shareRef.current.contains(e.target)) {
        setShowShareMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLike = async () => {
    try {
      const res = await likePost(id);
      setLiked((prev) => !prev);
      setLikeCount(res.data);
    } catch (e) {
      console.error("Failed to like post", e);
    }
  };

  const handleSendComment = async () => {
    const trimmed = commentText.trim();
    if (!trimmed) return;
    try {
      const res = await addComment(id, { content: trimmed });
      setCommentList((prev) => [
        ...prev,
        {
          initials: res.data.createdByInitials || currentUserInitials,
          name: res.data.createdByName || "You",
          text: res.data.content,
          timeAgo: "Just now"
        },
      ]);
      setCommentText("");
    } catch (e) {
      console.error("Failed to add comment", e);
    }
  };

  const delayClass = `delay-${(index % 5) * 50}`;

  return (
    <div className={`bento-card p-6 bento-animate ${delayClass}`}>
      {/* Author */}
      <div className="flex items-center gap-3 mb-3">
        <Avatar initials={initials} color={avatarColor} src={profilePictureUrl} />
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-slate-800">{name}</p>
            {role && (
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold ${
                role.toUpperCase() === "ADMIN" 
                  ? "bg-red-50 text-red-600 border border-red-100" 
                  : "bg-primary/10 text-primary border border-primary/20"
              }`}>
                {role}
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 font-medium">
            {department}
            {semester ? ` • ${semester}` : ""}
            {timeAgo ? ` • ${timeAgo}` : ""}
          </p>
        </div>
      </div>

      {/* Content */}
      <p className="text-sm text-slate-700 leading-relaxed mb-4">{content}</p>

      {/* Attachment Display */}
      {fileUrl && (
        <div className="mb-4">
          {fileType && fileType.toUpperCase() === "IMAGE" ? (
            <div className="overflow-hidden rounded-xl border border-slate-100 max-h-[400px] bg-slate-50 flex items-center justify-center group/img">
              <img
                src={fileUrl}
                alt={fileName || "Attachment"}
                className="w-full h-auto max-h-[400px] object-contain cursor-pointer transition-transform duration-500 group-hover/img:scale-[1.02]"
                onClick={() => window.open(fileUrl, "_blank")}
              />
            </div>
          ) : (
            <div className="p-4 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-slate-200/60 flex items-center justify-between transition-all duration-300 group/doc hover:shadow-sm">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2.5 bg-primary/10 text-primary rounded-xl flex-shrink-0 transition-colors group-hover/doc:bg-primary group-hover/doc:text-white">
                  <FileText size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate group-hover/doc:text-primary transition-colors">{fileName || "Attachment File"}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-0.5">{fileType || "Document"}</p>
                </div>
              </div>
              <button
                onClick={() => window.open(fileUrl, "_blank")}
                className="text-xs font-semibold px-4 py-2.5 bg-white border border-[#E5D5FF] text-primary rounded-xl shadow-sm hover:bg-primary hover:text-white transition-all duration-300 cursor-pointer"
              >
                Open File
              </button>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <div className="flex items-center gap-3">
          {/* Like */}
          <button
            onClick={handleLike}
            className={`flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-xl transition-all duration-300 cursor-pointer ${
              liked ? "text-primary bg-primary/8" : "text-slate-500 hover:text-primary hover:bg-primary/5"
            }`}
          >
            <ThumbsUp size={15} fill={liked ? "currentColor" : "none"} />
            <span>{likeCount}</span>
          </button>

          {/* Comment */}
          <button
            onClick={() => setShowComments((p) => !p)}
            className={`flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-xl text-slate-500 hover:text-primary hover:bg-primary/5 transition-all duration-300 cursor-pointer ${
              showComments ? "text-primary bg-primary/8" : ""
            }`}
          >
            <MessageCircle size={15} />
            <span>{commentList.length}</span>
          </button>
        </div>

        {/* Bookmark */}
        <button
          onClick={() => setBookmarked((p) => !p)}
          className={`p-2 rounded-xl transition-all duration-300 cursor-pointer ${
            bookmarked ? "text-primary bg-primary/8" : "text-slate-400 hover:text-primary hover:bg-primary/5"
          }`}
        >
          <Bookmark size={15} fill={bookmarked ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 border-t border-slate-100 pt-4 space-y-4">
          {commentList.map((c, i) => (
            <div key={i} className="flex items-start gap-3">
              <Avatar initials={c.initials} color="bg-slate-300" src={c.avatar} />
              <div className="bg-slate-50 rounded-2xl px-4 py-3 flex-1 border border-slate-200/50">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-semibold text-slate-800">{c.name}</p>
                    {c.role && (
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold ${
                        c.role.toUpperCase() === "ADMIN" 
                          ? "bg-red-50 text-red-600 border border-red-100" 
                          : "bg-primary/10 text-primary border border-primary/20"
                      }`}>
                        {c.role}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">{c.timeAgo}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{c.text}</p>
                <div className="flex gap-3 mt-2">
                  <button className="text-[10px] text-slate-400 font-semibold hover:text-primary transition-colors cursor-pointer border-0 bg-transparent">Like</button>
                  <button className="text-[10px] text-slate-400 font-semibold hover:text-primary transition-colors cursor-pointer border-0 bg-transparent">Reply</button>
                </div>
              </div>
            </div>
          ))}

          {/* Comment Input */}
          <div className="flex items-center gap-3 mt-3 pt-2 border-t border-slate-100">
            <Avatar initials={currentUserInitials} color="bg-primary" />
            <div className="flex-1 flex items-center gap-2 border border-slate-200 bg-slate-50/50 rounded-full px-4 py-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 transition-all">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendComment()}
                placeholder="Write a comment..."
                className="flex-1 text-xs outline-none bg-transparent text-slate-700 placeholder-slate-400"
              />
              <button
                onClick={handleSendComment}
                className="text-primary hover:opacity-85 transition-opacity cursor-pointer p-1"
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PostCard;

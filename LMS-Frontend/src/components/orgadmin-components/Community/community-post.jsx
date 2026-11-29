import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useAuth } from "../../../context/AuthContext";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { likePost, addComment, deletePost, togglePinPost } from "../../../services/CommunityService";

import {
  Heart,
  MessageCircle,
  FileText,
  MoreVertical,
  Edit,
  Trash2,
  Flag,
  Bookmark,
  Pin,
  EyeOff,
  Star,
  User,
  Activity,
  Mail,
  AlertTriangle,
  Ban,
  Send } from
"lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel } from
"./ui/dropdown-menu";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger } from
"./ui/tooltip";
import { ReportDialog } from "./report-dialog";
import { UserModerationDialog } from "./user-moderation-dialog";

export function CommunityPost({
  id,
  author,
  avatar,
  role,
  timestamp,
  content,
  likes: initialLikes,
  comments: commentCount,
  shares: initialShares,
  isPinned = false,
  isLiked = false,
  existingComments = [],
  onRefresh,
  fileUrl = null,
  fileType = null,
  fileName = null,
}) {
  const { auth } = useAuth();
  const adminInitials = auth?.name ? auth.name.substring(0, 2).toUpperCase() : "A";
  const [isLikedState, setIsLikedState] = useState(isLiked);
  const [isSaved, setIsSaved] = useState(false);
  const [likes, setLikes] = useState(initialLikes);
  const [showComments, setShowComments] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [showUserModerationDialog, setShowUserModerationDialog] = useState(false);
  const [moderationAction, setModerationAction] = useState("warn");
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    setIsLikedState(isLiked);
    setLikes(initialLikes);
  }, [isLiked, initialLikes]);

  const handleLike = async () => {
    try {
      const res = await likePost(id);
      setIsLikedState(!isLikedState);
      setLikes(res.data);
    } catch (e) {
      console.error("Failed to like post", e);
    }
  };

  const handleTogglePin = async () => {
    try {
      await togglePinPost(id);
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error("Failed to pin post", e);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        await deletePost(id);
        if (onRefresh) onRefresh();
      } catch (e) {
        console.error("Failed to delete post", e);
      }
    }
  };

  const handleSendComment = async () => {
    const trimmed = commentText.trim();
    if (!trimmed) return;
    try {
      await addComment(id, { content: trimmed });
      setCommentText("");
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error("Failed to submit comment", e);
    }
  };

  const handleComment = () => {
    setShowComments(!showComments);
  };

  const handleShare = () => {
    setShowShareMenu(!showShareMenu);
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
  };

  return (
    <TooltipProvider>
      <Card className="p-5 shadow-[0_8px_30px_rgb(157,92,255,0.02)] hover:shadow-md border-[#EBE8F4] hover:border-[#DED9F4] transition-all relative bg-white gap-0">
        {isPinned &&
        <div className="absolute top-2 right-2">
            <Badge className="bg-primary/10 text-primary border-primary">
              <Pin className="w-3 h-3 mr-1" />
              Pinned
            </Badge>
          </div>
        }

      <div className="flex gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="cursor-pointer">
              <Avatar className="w-10 h-10 ring-2 ring-transparent hover:ring-primary/20 transition-all">
                <AvatarImage src={avatar} />
                <AvatarFallback>{author ? author[0] : "U"}</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>User Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="h-4 w-4 mr-2" />
              View Profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Activity className="h-4 w-4 mr-2" />
              View Activity
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Mail className="h-4 w-4 mr-2" />
              Send Message
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground">Admin Actions</DropdownMenuLabel>
            <DropdownMenuItem
                className="text-orange-600"
                onClick={() => {
                  setModerationAction("warn");
                  setShowUserModerationDialog(true);
                }}>
                
              <AlertTriangle className="h-4 w-4 mr-2" />
              Warn Student
            </DropdownMenuItem>
            <DropdownMenuItem
                className="text-destructive"
                onClick={() => {
                  setModerationAction("block");
                  setShowUserModerationDialog(true);
                }}>
                
              <Ban className="h-4 w-4 mr-2" />
              Block Student
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{author}</span>
                <Badge variant="secondary" className="text-xs bg-secondary">
                  {role}
                </Badge>
              </div>
              <span className="text-sm text-muted-foreground">{timestamp}</span>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-white border border-gray-100 shadow-md">
                <DropdownMenuLabel>Post Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleTogglePin}>
                  <Pin className="h-4 w-4 mr-2" />
                  {isPinned ? "Unpin Post" : "Pin Post"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive" onClick={handleDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Post
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <p className="mt-2 text-foreground">{content}</p>

          {/* Attachment Display */}
          {fileUrl && (
            <div className="mt-3">
              {fileType && fileType.toUpperCase() === "IMAGE" ? (
                <div className="overflow-hidden rounded-lg border border-border max-h-[400px] bg-accent/10 flex items-center justify-center">
                  <img
                    src={fileUrl}
                    alt={fileName || "Attachment"}
                    className="w-full h-auto max-h-[400px] object-contain cursor-pointer"
                    onClick={() => window.open(fileUrl, "_blank")}
                  />
                </div>
              ) : (
                <div className="p-3 bg-accent/5 rounded-xl border border-border flex items-center justify-between hover:bg-accent/10 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 bg-primary/10 text-primary rounded-lg flex-shrink-0">
                      <FileText size={20} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{fileName || "Attachment File"}</p>
                      <p className="text-xs text-muted-foreground uppercase">{fileType || "Document"}</p>
                    </div>
                  </div>
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => window.open(fileUrl, "_blank")}
                    className="text-primary hover:underline flex-shrink-0"
                  >
                    View / Download
                  </Button>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-3 mt-4 pt-3 border-t border-slate-100">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                    onClick={handleLike}
                    className={`flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-xl transition-all duration-300 cursor-pointer ${
                    isLikedState ?
                    "text-primary bg-primary/8" :
                    "text-muted-foreground hover:text-primary hover:bg-primary/5"}`
                    }>
                    
                  <Heart className={`w-4 h-4 ${isLikedState ? "fill-primary" : ""}`} />
                  <span className="text-sm">{likes}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isLikedState ? "Unlike this post" : "Like this post"}</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                    onClick={handleComment}
                    className={`flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-xl transition-all duration-300 cursor-pointer ${
                    showComments ?
                    "text-primary bg-primary/8" :
                    "text-muted-foreground hover:text-primary hover:bg-primary/5"}`
                    }>
                    
                  <MessageCircle className="w-4 h-4" />
                  <span className="text-sm">{commentCount}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{showComments ? "Hide comments" : "View & add comments"}</p>
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <button
                    onClick={handleSave}
                    className={`flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-xl transition-all duration-300 cursor-pointer ml-auto ${
                    isSaved ?
                    "text-primary bg-primary/8" :
                    "text-muted-foreground hover:text-primary hover:bg-primary/5"}`
                    }>
                    
                  <Bookmark className={`w-4 h-4 ${isSaved ? "fill-primary" : ""}`} />
                  <span className="text-sm">{isSaved ? "Saved" : "Save"}</span>
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{isSaved ? "Remove from saved posts" : "Save for later"}</p>
              </TooltipContent>
            </Tooltip>
          </div>

          {showComments &&
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
              <div className="space-y-3">
                {existingComments.map((comment) =>
                <div key={comment.id} className="flex gap-3 items-start">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={comment.avatar} />
                      <AvatarFallback>{comment.author ? comment.author[0] : "U"}</AvatarFallback>
                    </Avatar>
                    <div className="bg-[#F8F7FC] rounded-2xl px-4 py-3 flex-1 border border-[#F1EFFB]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-slate-800">{comment.author}</span>
                        {comment.role && (
                          <Badge variant="secondary" className="text-[9px] py-0 px-1.5 bg-primary/10 text-primary border border-primary/20">
                            {comment.role}
                          </Badge>
                        )}
                        <span className="text-[10px] text-slate-400 font-medium">{comment.timestamp}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{comment.content}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100 items-center">
                <Avatar className="w-8 h-8">
                  <AvatarImage src="" />
                  <AvatarFallback>{adminInitials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 flex items-center gap-2 border border-[#EBE8F4] bg-slate-50/50 rounded-full px-4 py-2 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 transition-all">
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
            }
        </div>
      </div>

      <ReportDialog open={showReportDialog} onOpenChange={setShowReportDialog} />
        <UserModerationDialog
          open={showUserModerationDialog}
          onOpenChange={setShowUserModerationDialog}
          userName={author}
          action={moderationAction} />
        
      </Card>
    </TooltipProvider>);

}
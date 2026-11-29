import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Image, FileText, Share2 } from "lucide-react";
import { createPost, uploadFile, shareDocument } from "../../../services/CommunityService";

import UploadPhotoModal from "../../student-components/community/UploadPhotoModal";
import UploadDocumentModal from "../../student-components/community/UploadDocumentModal";
import ShareResourceModal from "../../student-components/community/ShareResourceModal";

import { useAuth } from "../../../context/AuthContext";

export function PostComposer({ onRefresh }) {
  const [postText, setPostText] = useState("");
  const [modal, setModal] = useState(null); // "photo" | "document" | "resource" | null
  const { auth } = useAuth();
  
  const adminInitials = auth?.name ? auth.name.substring(0, 2).toUpperCase() : "A";

  const handlePost = async () => {
    if (!postText.trim()) return;
    try {
      await createPost({ content: postText });
      setPostText("");
      if (onRefresh) onRefresh();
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
      if (onRefresh) onRefresh();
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
      // Also post to feed
      await createPost({
        content: `Shared a document: ${file.name}`,
        fileUrl: fileUrl,
        fileType: file.name.split('.').pop().toUpperCase(),
        fileName: file.name
      });
      if (onRefresh) onRefresh();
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
      if (onRefresh) onRefresh();
    } catch (e) {
      console.error("Failed to share resource", e);
    }
  };

  const closeModal = () => setModal(null);

  return (
    <Card className="p-5 shadow-[0_8px_30px_rgb(157,92,255,0.02)] border-[#EBE8F4] bg-white gap-0">
      <div className="flex gap-3">
        <Avatar className="w-10 h-10">
          <AvatarImage src="" />
          <AvatarFallback>{adminInitials}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <Textarea
            placeholder="Share an update with the community..."
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            className="min-h-[100px] resize-none border-[#EBE8F4] focus-visible:ring-primary mb-3 bg-slate-50/50 rounded-xl px-4 py-3 placeholder-slate-400 outline-none" />
          
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-muted-foreground hover:text-foreground"
                onClick={() => setModal("photo")}
              >
                <Image className="w-4 h-4 mr-1.5" />
                Image
              </Button>

              <Button 
                variant="ghost" 
                size="sm" 
                className="text-muted-foreground hover:text-foreground"
                onClick={() => setModal("document")}
              >
                <FileText className="w-4 h-4 mr-1.5" />
                Document
              </Button>

              <Button 
                variant="ghost" 
                size="sm" 
                className="text-muted-foreground hover:text-foreground"
                onClick={() => setModal("resource")}
              >
                <Share2 className="w-4 h-4 mr-1.5" />
                Share Resource
              </Button>
            </div>
            <Button
              onClick={handlePost}
              className="bg-primary hover:bg-primary/90 text-primary-foreground">
              Post
            </Button>
          </div>
        </div>
      </div>

      {modal === "photo" && (
        <UploadPhotoModal onClose={closeModal} onUpload={handleUploadPhoto} />
      )}
      {modal === "document" && (
        <UploadDocumentModal onClose={closeModal} onUpload={handleUploadDocument} />
      )}
      {modal === "resource" && (
        <ShareResourceModal onClose={closeModal} onSubmit={handleShareResource} />
      )}
    </Card>
  );
}
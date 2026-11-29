import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Card } from "./ui/card";
import { Pin, Edit, Archive, Trash2, Users, Clock, Eye } from "lucide-react";
import { Button } from "./ui/button";

export function AnnouncementCard({ 
  id,
  author = "Admin", 
  avatar = "", 
  title, 
  content, 
  status = "Published", 
  isPinned, 
  audience = "All Students", 
  timeAgo,
  onPin,
  onDelete,
  imageUrl,
  pdfUrl
}) {
  const statusColors = {
    Published: "bg-green-100 text-green-700 hover:bg-green-100",
    Draft: "bg-gray-100 text-gray-700 hover:bg-gray-100",
    Archived: "bg-orange-100 text-orange-700 hover:bg-orange-100",
  };

  return (
    <Card className={`p-5 shadow-[0_8px_30px_rgb(157,92,255,0.02)] hover:shadow-md border-[#EBE8F4] transition-all bg-white gap-0 ${isPinned ? 'border-l-4 border-l-primary' : ''}`}>
      <div className="flex gap-4">
        <Avatar className="w-10 h-10 mt-1">
          <AvatarImage src={avatar} />
          <AvatarFallback>{author ? author.substring(0, 2).toUpperCase() : "AD"}</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-2">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                {isPinned && <Pin className="w-4 h-4 text-primary fill-primary" />}
                <h3 className="font-semibold text-lg">{title}</h3>
                <Badge variant="secondary" className={statusColors[status] || ""}>
                  {status}
                </Badge>
              </div>
              <p className="text-muted-foreground mt-1 text-sm">{content}</p>
              
              {imageUrl && (
                <div className="mt-3 overflow-hidden rounded-lg border border-[#EBE8F4] max-w-md bg-slate-50">
                  <img src={imageUrl} alt="Announcement Attachment" className="max-h-60 w-full object-cover hover:scale-[1.02] transition-transform duration-300" />
                </div>
              )}
              
              {pdfUrl && (
                <div className="mt-3">
                  <a 
                    href={pdfUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-medium text-primary hover:text-primary/80 bg-primary/5 hover:bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-lg transition-all"
                  >
                    <span className="text-red-500 font-bold">PDF</span>
                    <span className="underline">View PDF Attachment</span>
                  </a>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Button
                onClick={() => onPin?.(id)}
                variant="ghost" size="icon" className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10">
                <Pin className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => onDelete?.(id)}
                variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-500 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>{timeAgo}</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

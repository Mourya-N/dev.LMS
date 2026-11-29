import React from "react";

// icon for announcement posts (matches the purple badge in Figma)
function AnnouncementIcon() {
  return (
    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-primary" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 8.5C22 8.5 17 10 12 10C7 10 2 8.5 2 8.5V6C2 5.4 2.4 5 3 5H21C21.6 5 22 5.4 22 6V8.5Z" />
        <path d="M22 8.5V18C22 18.6 21.6 19 21 19H3C2.4 19 2 18.6 2 18V8.5" />
        <line x1="12" y1="10" x2="12" y2="19" />
      </svg>
    </div>
  );
}

function AnnouncementCard({ title, description, timeAgo, postedBy, isPinned, imageUrl, pdfUrl }) {
  return (
    <div className="bento-card bento-animate delay-100 bg-gradient-to-br from-[#FAFAFE] to-primary/[0.02] border-l-4 border-l-primary p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-gray-900">{title}</p>
          {isPinned && (
            <span className="bg-primary text-primary-foreground text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1">
              📌 Pinned
            </span>
          )}
        </div>
      </div>
      <p className="text-xs text-gray-600 leading-relaxed">{description}</p>
      
      {imageUrl && (
        <div className="mt-2 overflow-hidden rounded-xl border border-[#EBE8F4] max-w-md bg-white">
          <img src={imageUrl} alt="Announcement Attachment" className="max-h-52 w-full object-cover" />
        </div>
      )}
      
      {pdfUrl && (
        <div className="mt-2">
          <a 
            href={pdfUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[10px] font-semibold text-primary hover:text-primary/80 bg-white border border-[#E5E0FF] px-3 py-1.5 rounded-lg transition-all shadow-[0_2px_4px_rgba(0,0,0,0.02)]"
          >
            <span className="text-red-500 font-bold">PDF</span>
            <span className="underline">View PDF Attachment</span>
          </a>
        </div>
      )}
      
      <div className="flex items-center gap-3 text-[10px] text-gray-400 mt-1 font-medium">
        <span className="bg-white border border-[#EBE8F4] px-2 py-0.5 rounded-md text-primary">
          Posted by {postedBy || "Admin Team"}
        </span>
        <span>{timeAgo}</span>
      </div>
    </div>
  );
}

export default AnnouncementCard;

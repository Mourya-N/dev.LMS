import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Info, Heart, MessageCircle, Share2, Bookmark, Flag, MoreVertical } from "lucide-react";

export function InteractionGuide() {
  return (
    <Card className="p-4 shadow-sm bg-primary/5 border-primary/20">
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-medium mb-2 flex items-center gap-2">
            Interactive Community Post Features
            <Badge variant="outline" className="text-xs border-primary text-primary">
              Developer Guide
            </Badge>
          </h3>
          <div className="space-y-2 text-sm text-foreground">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-start gap-2">
                <Heart className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium">Like:</span> Click to toggle liked state (filled heart + purple color)
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MessageCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium">Comment:</span> Expands comment section with existing comments and reply input
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Share2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium">Share:</span> Opens dropdown menu (Class, Department, Study Group, Community)
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Bookmark className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium">Save:</span> Toggles bookmark state (filled bookmark + purple color)
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Flag className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium">Report:</span> Opens report dialog (not yet implemented)
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MoreVertical className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-medium">Admin Menu:</span> Edit, Pin, Feature, Hide, Delete post actions
                </div>
              </div>
            </div>
            <div className="pt-2 border-t border-border mt-3">
              <p className="text-xs text-muted-foreground">
                <strong>Avatar Interaction:</strong> Click any user avatar to open profile action menu (View Profile, View Activity, Send Message, Warn Student, Block Student)
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>);

}
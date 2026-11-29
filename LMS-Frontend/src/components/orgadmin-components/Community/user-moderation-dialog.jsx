import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle } from
"./ui/dialog";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { AlertTriangle, Ban } from "lucide-react";








export function UserModerationDialog({
  open,
  onOpenChange,
  userName,
  action
}) {
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [duration, setDuration] = useState("7days");

  const handleSubmit = () => {
    console.log(`${action} user submitted:`, { userName, reason, details, duration });
    onOpenChange(false);
    setReason("spam");
    setDetails("");
    setDuration("7days");
  };

  const isBlock = action === "block";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {isBlock ?
            <>
                <Ban className="w-5 h-5 text-destructive" />
                Block User
              </> :

            <>
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                Warn User
              </>
            }
          </DialogTitle>
          <DialogDescription>
            {isBlock ?
            `You are about to block ${userName}. This will prevent them from posting and interacting in the community.` :
            `You are about to send a warning to ${userName}. This will notify them about their behavior.`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-3">
            <Label>Reason</Label>
            <RadioGroup value={reason} onValueChange={setReason}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="spam" id="mod-spam" />
                <Label htmlFor="mod-spam" className="font-normal cursor-pointer">
                  Spam or misleading content
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="harassment" id="mod-harassment" />
                <Label htmlFor="mod-harassment" className="font-normal cursor-pointer">
                  Harassment or bullying
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="inappropriate" id="mod-inappropriate" />
                <Label htmlFor="mod-inappropriate" className="font-normal cursor-pointer">
                  Inappropriate behavior
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="violation" id="mod-violation" />
                <Label htmlFor="mod-violation" className="font-normal cursor-pointer">
                  Community guidelines violation
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="other" id="mod-other" />
                <Label htmlFor="mod-other" className="font-normal cursor-pointer">
                  Other
                </Label>
              </div>
            </RadioGroup>
          </div>

          {isBlock &&
          <div className="space-y-3">
              <Label>Block Duration</Label>
              <RadioGroup value={duration} onValueChange={setDuration}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="7days" id="7days" />
                  <Label htmlFor="7days" className="font-normal cursor-pointer">
                    7 days
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="30days" id="30days" />
                  <Label htmlFor="30days" className="font-normal cursor-pointer">
                    30 days
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="permanent" id="permanent" />
                  <Label htmlFor="permanent" className="font-normal cursor-pointer">
                    Permanent
                  </Label>
                </div>
              </RadioGroup>
            </div>
          }

          <div className="space-y-2">
            <Label htmlFor="mod-details">Additional notes</Label>
            <Textarea
              id="mod-details"
              placeholder={
              isBlock ?
              "Explain why this user is being blocked..." :
              "Explain the warning being issued..."
              }
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="min-h-[100px] resize-none" />
            
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            className={
            isBlock ?
            "bg-destructive hover:bg-destructive/90 text-destructive-foreground" :
            "bg-orange-500 hover:bg-orange-600 text-white"
            }>
            
            {isBlock ? "Block User" : "Send Warning"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>);

}
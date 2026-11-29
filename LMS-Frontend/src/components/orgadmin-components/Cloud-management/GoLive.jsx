import React, { useState, useEffect, useRef, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { toast } from "react-toastify";
import {
  getCourseById,
  getSections,
  getContents,
  addContent,
  updateContent,
} from "../../../services/OrgAdminService";
import axiosInstance from "../../../utils/axiosInstance";

const getNumericId = (uuidStr) => {
  if (!uuidStr) return 0;
  let hash = 0;
  for (let i = 0; i < uuidStr.length; i++) {
    const char = uuidStr.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
};
import {
  Video,
  Tv,
  Link2,
  Users,
  MessageSquare,
  Settings,
  Radio,
  Copy,
  Check,
  Plus,
  ChevronRight,
  Mic,
  MicOff,
  VideoOff,
  Play,
  StopCircle,
  ExternalLink,
  Clock,
  Volume2,
} from "lucide-react";

const PlatformIcon = ({ id }) => {
  switch (id) {
    case "meet":
      return (
        <svg className="w-8 h-8" viewBox="0 -22.5 256 256" fill="none" xmlns="http://www.w3.org/2000/svg">
          <polygon fill="#00832D" points="144.82 105.32 169.78 133.85 203.34 155.29 209.18 105.5 203.34 56.83 169.14 75.67"></polygon>
          <path fill="#0066DA" d="M0,150.66 L0,193.09 C0,202.78 7.86,210.64 17.55,210.64 L59.98,210.64 L68.77,178.59 L59.98,150.66 L30.87,141.87 L0,150.66 Z"></path>
          <polygon fill="#E94235" points="59.98 0 0 59.98 30.88 68.75 59.98 59.98 68.61 32.44"></polygon>
          <polygon fill="#2684FC" points="0 150.68 59.98 150.68 59.98 59.98 0 59.98"></polygon>
          <path fill="#00AC47" d="M241.66,25.4 L203.34,56.83 L203.34,155.29 L241.82,186.85 C247.58,191.36 256,187.25 256,179.93 L256,32.18 C256,24.78 247.38,20.68 241.66,25.4"></path>
          <path fill="#00AC47" d="M144.82,105.32 L144.82,150.66 L59.98,150.66 L59.98,210.64 L185.79,210.64 C195.48,210.64 203.34,202.78 203.34,193.09 L203.34,155.29 L144.82,105.32 Z"></path>
          <path fill="#FFBA00" d="M185.79,0 L59.98,0 L59.98,59.98 L144.82,59.98 L144.82,105.32 L203.34,56.83 L203.34,17.55 C203.34,7.86 195.48,0 185.79,0"></path>
        </svg>
      );
    case "zoom":
      return (
        <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="24" height="24" rx="6" fill="#2D8CFF"/>
          <path d="M6.5 8.5C6.5 7.67 7.17 7 8 7H13C13.83 7 14.5 7.67 14.5 8.5V11.5C14.5 12.33 13.83 13 13 13H8C7.17 13 6.5 12.33 6.5 11.5V8.5Z" fill="white"/>
          <path d="M15.5 10.3L18.15 8.41C18.42 8.22 18.8 8.41 18.8 8.74V13.26C18.8 13.59 18.42 13.78 18.15 13.59L15.5 11.7V10.3Z" fill="white"/>
        </svg>
      );
    case "webex":
      return (
        <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="10" fill="#0D2240" />
          <path d="M12 5.5a6.5 6.5 0 1 0 6.5 6.5A6.5 6.5 0 0 0 12 5.5Zm0 10a3.5 3.5 0 1 1 3.5-3.5 3.5 3.5 0 0 1-3.5 3.5Z" fill="#00E676" />
          <path d="M12 7.5A4.5 4.5 0 1 0 16.5 12 4.5 4.5 0 0 0 12 7.5Z" fill="#00B0FF" />
        </svg>
      );
    case "teams":
      return (
        <svg viewBox="0 0 16 16" className="w-8 h-8" xmlns="http://www.w3.org/2000/svg">
          <path fill="#505AC9" d="M9.186 4.797a2.42 2.42 0 1 0-2.86-2.448h1.178c.929 0 1.682.753 1.682 1.682zm-4.295 7.738h2.613c.929 0 1.682-.753 1.682-1.682V5.58h2.783a.7.7 0 0 1 .682.716v4.294a4.197 4.197 0 0 1-4.093 4.293c-1.618-.04-3-.99-3.667-2.35Zm10.737-9.372a1.674 1.674 0 1 1-3.349 0 1.674 1.674 0 0 1 3.349 0m-2.238 9.488-.12-.002a5.2 5.2 0 0 0 .381-2.07V6.306a1.7 1.7 0 0 0-.15-.725h1.792c.39 0 .707.317.707.707v3.765a2.6 2.6 0 0 1-2.598 2.598z"/>
          <path fill="#464EB8" d="M.682 3.349h6.822c.377 0 .682.305.682.682v6.822a.68.68 0 0 1-.682.682H.682A.68.68 0 0 1 0 10.853V4.03c0-.377.305-.682.682-.682Zm5.206 2.596v-.72h-3.59v.72h1.357V9.66h.87V5.945z"/>
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.11C19.518 3.545 12 3.545 12 3.545s-7.518 0-9.388.508a3.003 3.003 0 0 0-2.11 2.11C0 8.033 0 12 0 12s0 3.967.502 5.837a3.003 3.003 0 0 0 2.11 2.11c1.87.508 9.388.508 9.388.508s7.518 0 9.388-.508a3.003 3.003 0 0 0 2.11-2.11C24 15.967 24 12 24 12s0-3.967-.502-5.837z" fill="#FF0000"/>
          <polygon points="9.545 15.568 15.818 12 9.545 8.432" fill="white"/>
        </svg>
      );
    case "cloudinary":
      return (
        <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96Z" fill="#3448C5"/>
          <path d="M12.02 7.04C10.09 7.04 8.36 8.24 7.69 10.04c-1.61.17-2.86 1.54-2.86 3.2 0 1.77 1.44 3.2 3.2 3.2h8.04c1.47 0 2.66-1.19 2.66-2.66 0-1.41-1.09-2.55-2.48-2.65-.36-1.84-1.98-3.23-3.92-3.23Z" fill="#00B0FF"/>
          <path d="M12.02 9.54c-1.07 0-1.98.77-2.15 1.83-.9.1-1.6.86-1.6 1.79 0 .99.81 1.8 1.8 1.8h5.02c.83 0 1.5-.67 1.5-1.5 0-.79-.61-1.43-1.39-1.49-.2-1.03-1.11-1.81-2.2-1.81Z" fill="white"/>
        </svg>
      );
    case "whip":
      return (
        <svg viewBox="0 0 24 24" className="w-8 h-8" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="24" height="24" rx="5" fill="url(#cf-grad)"/>
          <path d="M18.35 11.5C17.7 9.5 15.8 8.1 13.5 8.1c-1.8 0-3.3.9-4.2 2.3-1 .1-1.8.9-1.8 1.9 0 1 .8 1.9 1.9 1.9h8.2c1 0 1.9-.8 1.9-1.9 0-.9-.7-1.7-1.6-1.8Z" fill="white"/>
          <defs>
            <linearGradient id="cf-grad" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FAAD14"/>
              <stop offset="1" stopColor="#F5222D"/>
            </linearGradient>
          </defs>
        </svg>
      );
    default:
      return null;
  }
};

const PLATFORMS = [
  {
    id: "meet",
    name: "Google Meet",
    color: "border-emerald-500 text-emerald-600 hover:bg-emerald-50 bg-emerald-50/10",
    activeColor: "bg-emerald-600 text-white shadow-emerald-500/20",
    badgeColor: "bg-emerald-100 text-emerald-800",
    icon: "https://www.gstatic.com/meet/meet_logo_relation_2x_93b2a.png",
    defaultUrl: "https://meet.google.com/",
  },
  {
    id: "zoom",
    name: "Zoom Meeting",
    color: "border-blue-500 text-blue-600 hover:bg-blue-50 bg-blue-50/10",
    activeColor: "bg-blue-600 text-white shadow-blue-500/20",
    badgeColor: "bg-blue-100 text-blue-800",
    icon: "https://st1.zoom.us/zoom.png",
    defaultUrl: "https://zoom.us/j/",
  },
  {
    id: "webex",
    name: "Webex",
    color: "border-cyan-500 text-cyan-600 hover:bg-cyan-50 bg-cyan-50/10",
    activeColor: "bg-cyan-600 text-white shadow-cyan-500/20",
    badgeColor: "bg-cyan-100 text-cyan-800",
    icon: "https://www.webex.com/content/dam/wbx/us/images/nav/webex-logo.svg",
    defaultUrl: "https://meet-stage.webex.com/meet/",
  },
  {
    id: "teams",
    name: "MS Teams",
    color: "border-indigo-500 text-indigo-600 hover:bg-indigo-50 bg-indigo-50/10",
    activeColor: "bg-indigo-600 text-white shadow-indigo-500/20",
    badgeColor: "bg-indigo-100 text-indigo-800",
    icon: "https://statics.teams.cdn.office.net/evergreen-assets/apps/teams_square.png",
    defaultUrl: "https://teams.live.com/meet/",
  },
  {
    id: "youtube",
    name: "YouTube Live",
    color: "border-red-500 text-red-600 hover:bg-red-50 bg-red-50/10",
    activeColor: "bg-red-600 text-white shadow-red-500/20",
    badgeColor: "bg-red-100 text-red-800",
    icon: "https://www.youtube.com/s/desktop/a9cd91f0/img/favicon_144x144.png",
    defaultUrl: "https://www.youtube.com/embed/",
  },
  {
    id: "cloudinary",
    name: "Cloudinary RTMP",
    color: "border-purple-500 text-purple-600 hover:bg-purple-50 bg-purple-50/10",
    activeColor: "bg-purple-600 text-white shadow-purple-500/20",
    badgeColor: "bg-purple-100 text-purple-800",
    icon: "https://cloudinary-res.cloudinary.com/image/upload/dpr_auto,w_auto/v1/logo/cloudinary_logo_for_white_bg.svg",
    defaultUrl: "rtmp://live.cloudinary.com/live/",
  },
  {
    id: "whip",
    name: "Direct WHIP",
    color: "border-orange-500 text-orange-600 hover:bg-orange-50 bg-orange-50/10",
    activeColor: "bg-orange-600 text-white shadow-orange-500/20",
    badgeColor: "bg-orange-100 text-orange-800",
    icon: "https://www.cloudflare.com/img/favicon.ico",
    defaultUrl: "https://customer-q8cr6mc5z02ugfi1.cloudflarestream.com/webRTC/publish",
  },
];

const MOCK_CHAT_POOL = [
  "Hello Everyone! Excited for today's live lecture.",
  "Will this session recording be available in the syllabus?",
  "Sir, could you please repeat the last code block?",
  "Is this topic relevant for the upcoming quiz?",
  "I have a quick query regarding homework limits.",
  "Wow, this is so much cleaner to understand now!",
  "Does Zoom support full HD screen share?",
  "What is the best way to clean resources in React?",
  "Nice explanation, thanks sir!",
  "Great to be in the live interactive class."
];

const MOCK_NAMES = [
  "Aarav Sharma", "Priya Patel", "Aditya Rao", "Sneha Iyer",
  "Rohan Mehta", "Ananya Joshi", "Vikram Singh", "Divya Nair"
];

function GoLive() {
  const { cId } = useParams();
  const navigate = useNavigate();
  const { auth } = useAuth();

  const [course, setCourse] = useState(null);
  const [sections, setSections] = useState([]);
  const [liveContents, setLiveContents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Broadcaster state
  const [selectedPlatform, setSelectedPlatform] = useState("meet");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [meetingId, setMeetingId] = useState("");
  const [passcode, setPasscode] = useState("");
  const [sessionTitle, setSessionTitle] = useState("");
  
  // Selection/Targeting states
  const [creationMode, setCreationMode] = useState("existing"); // "existing" or "new"
  const [targetContentId, setTargetContentId] = useState("");
  const [targetSectionId, setTargetSectionId] = useState("");

  // Live status states
  const [isLive, setIsLive] = useState(false);
  const [liveTimer, setLiveTimer] = useState(0);
  const [viewerCount, setViewerCount] = useState(0);
  const [chats, setChats] = useState([]);
  const [copied, setCopied] = useState(false);

  // Devices & Preview WebRTC states
  const [localStream, setLocalStream] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCamOff, setIsCamOff] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [whipConnection, setWhipConnection] = useState(null);

  const videoRef = useRef(null);
  const timerRef = useRef(null);
  const chatIntervalRef = useRef(null);

  const [activeClassId, setActiveClassId] = useState(null);
  const [newMessageText, setNewMessageText] = useState("");
  const chatEndRef = useRef(null);

  const [currentLiveContentId, setCurrentLiveContentId] = useState("");

  const activePublishedLiveItem = useMemo(() => {
    return liveContents.find((c) => c.videoUrl && c.videoUrl.trim() !== "");
  }, [liveContents]);

  const handleStopActiveStream = async (contentId) => {
    try {
      const existingItem = liveContents.find((c) => c.id === contentId);
      if (existingItem) {
        const updatedContent = {
          ...existingItem,
          videoUrl: "", // Clear meeting URL to stop live stream
        };
        await updateContent(contentId, updatedContent);
        toast.success("Live stream stopped and removed from syllabus!");
        fetchCourseDetails(); // Refresh list to update UI
      }
    } catch (err) {
      console.error("Failed to stop active stream:", err);
      toast.error("Failed to stop active stream. Please try again.");
    }
  };

  const fetchChats = async () => {
    if (!activeClassId) return;
    try {
      const res = await axiosInstance.get(`/live/chat/${activeClassId}`);
      if (res.data) {
        const mappedChats = res.data.map((msg) => ({
          id: msg.id,
          user: msg.senderName,
          text: msg.content,
          timestamp: new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }));
        setChats([
          {
            id: "system-init",
            user: "System",
            text: `Live class initialized via ${PLATFORMS.find(p => p.id === selectedPlatform)?.name}. Enjoy your broadcast!`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
          ...mappedChats
        ]);
      }
    } catch (err) {
      console.error("Failed to fetch chats:", err);
    }
  };

  const fetchViewerCount = async () => {
    if (!activeClassId) return;
    try {
      const res = await axiosInstance.get(`/live/chat/${activeClassId}/active-count`);
      setViewerCount(res.data || 0);
    } catch (err) {
      console.error("Failed to fetch active viewer count:", err);
    }
  };

  useEffect(() => {
    if (!isLive || !activeClassId) return;

    fetchChats();
    fetchViewerCount();

    const interval = setInterval(() => {
      fetchChats();
      fetchViewerCount();
    }, 3000);

    return () => clearInterval(interval);
  }, [isLive, activeClassId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats]);

  // Initialize and Fetch Details
  useEffect(() => {
    if (cId) {
      fetchCourseDetails();
    }
    // Cleanup stream on unmount
    return () => {
      stopCamera();
      clearInterval(timerRef.current);
      clearInterval(chatIntervalRef.current);
    };
  }, [cId]);

  // Adjust default URL placeholder when platform changes
  useEffect(() => {
    const platformObj = PLATFORMS.find((p) => p.id === selectedPlatform);
    if (platformObj) {
      setMeetingUrl(platformObj.defaultUrl);
    }
  }, [selectedPlatform]);

  const fetchCourseDetails = async () => {
    setLoading(true);
    try {
      const courseRes = await getCourseById(cId);
      setCourse(courseRes.data);

      const sectionsRes = await getSections(cId);
      const sectionList = Array.isArray(sectionsRes.data) ? sectionsRes.data : [];
      setSections(sectionList);

      const contentsRes = await getContents(cId);
      const contentList = Array.isArray(contentsRes.data) ? contentsRes.data : [];
      
      // Filter for contents that are set to LIVE contentType
      const liveList = contentList.filter((c) => c.contentType === "LIVE");
      setLiveContents(liveList);

      if (liveList.length > 0) {
        setTargetContentId(liveList[0].id);
      } else if (sectionList.length > 0) {
        setTargetSectionId(sectionList[0].id);
        setCreationMode("new");
      }
    } catch (err) {
      console.error("Failed to load details:", err);
      toast.error("Error loading course syllabus data");
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    try {
      setCameraError(false);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      setLocalStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn("Could not acquire camera:", err);
      setCameraError(true);
    }
  };

  const stopCamera = () => {
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop());
      setLocalStream(null);
    }
  };

  const toggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };

  const toggleCamera = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsCamOff(!isCamOff);
    }
  };

  // Direct WebRTC connection handler (Direct WHIP)
  const setupWhipBroadcast = async (stream) => {
    try {
      const pc = new RTCPeerConnection();
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const res = await fetch(meetingUrl, {
        method: "POST",
        headers: { "Content-Type": "application/sdp" },
        body: offer.sdp,
      });

      if (!res.ok) throw new Error("Cloudflare WHIP handshaking failed");

      const answerSdp = await res.text();
      await pc.setRemoteDescription({ type: "answer", sdp: answerSdp });
      setWhipConnection(pc);
    } catch (err) {
      console.error("Direct WHIP broadcast setup failed:", err);
      toast.error("WHIP broadcast failed to connect. Running in local simulation mode.");
    }
  };

  // Action to go live
  const handleStartBroadcast = async (e) => {
    e.preventDefault();

    if (!meetingUrl || meetingUrl.trim() === "") {
      toast.error("Please provide a valid stream/meeting URL");
      return;
    }

    if (creationMode === "new" && (!sessionTitle || !targetSectionId)) {
      toast.error("Please enter a Session Title and select a Syllabus Section");
      return;
    }

    try {
      let targetContent = null;
      let liveId = "";

      if (creationMode === "existing") {
        const existingItem = liveContents.find((c) => c.id === targetContentId);
        if (!existingItem) {
          toast.error("Target live session not found");
          return;
        }
        targetContent = {
          ...existingItem,
          videoUrl: meetingUrl,
          isPublished: true,
        };
        await updateContent(targetContentId, targetContent);
        liveId = targetContentId;
      } else {
        // Create new LIVE content in syllabus
        const newPayload = {
          title: sessionTitle,
          description: `Live session hosted via ${PLATFORMS.find(p => p.id === selectedPlatform)?.name || "External Platform"}`,
          contentType: "LIVE",
          videoUrl: meetingUrl,
          courseId: cId,
          sectionId: targetSectionId,
          isPublished: true,
        };
        const createRes = await addContent(newPayload);
        targetContent = createRes.data;
        liveId = targetContent.id;
      }
      setCurrentLiveContentId(liveId);

      // If Direct WHIP and stream is active, initiate WebRTC broadcast
      if (selectedPlatform === "whip" && localStream) {
        await setupWhipBroadcast(localStream);
      }

      const classId = getNumericId(targetContent.id);
      setActiveClassId(classId);
      setIsLive(true);
      toast.success("Broadcast initiated! Class link published to students.");

      setLiveTimer(0);
      setChats([
        {
          id: "system-init",
          user: "System",
          text: `Live class initialized via ${PLATFORMS.find(p => p.id === selectedPlatform)?.name}. Enjoy your broadcast!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);

      // Timer Interval
      timerRef.current = setInterval(() => {
        setLiveTimer((prev) => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Error going live:", err);
      toast.error("Failed to go live. Please verify network access.");
    }
  };

  const handleEndBroadcast = async () => {
    // End active streams
    stopCamera();
    if (whipConnection) {
      whipConnection.close();
      setWhipConnection(null);
    }

    clearInterval(timerRef.current);
    if (chatIntervalRef.current) {
      clearInterval(chatIntervalRef.current);
    }

    // Update syllabus item in backend to clear videoUrl
    if (currentLiveContentId) {
      try {
        const contentsRes = await getContents(cId);
        const contentList = Array.isArray(contentsRes.data) ? contentsRes.data : [];
        const existingItem = contentList.find((c) => c.id === currentLiveContentId);
        if (existingItem) {
          const updatedContent = {
            ...existingItem,
            videoUrl: "", // Clear meeting URL to stop live stream
          };
          await updateContent(currentLiveContentId, updatedContent);
        }
      } catch (err) {
        console.error("Failed to clear live URL from syllabus:", err);
      }
    }

    setIsLive(false);
    setActiveClassId(null);
    setViewerCount(0);
    toast.info("Live broadcast terminated successfully.");
    fetchCourseDetails(); // refresh listings
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim() || !activeClassId) return;

    try {
      const payload = {
        senderId: String(auth.adminId || auth.user || "admin"),
        senderName: String(auth.name || "Instructor"),
        content: newMessageText.trim(),
        type: "MESSAGE",
      };
      const res = await axiosInstance.post(`/live/chat/${activeClassId}`, payload);
      if (res.data) {
        setNewMessageText("");
        fetchChats();
      }
    } catch (err) {
      console.error("Failed to send message:", err);
      toast.error("Failed to send message. Please try again.");
    }
  };

  const copyUrlToClipboard = () => {
    navigator.clipboard.writeText(meetingUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Meeting/Stream link copied!");
  };

  const formatTimer = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const activePlatformObj = PLATFORMS.find((p) => p.id === selectedPlatform);

  if (loading) {
    return (
      <div className="max-w-[1440px] mx-auto p-8 text-center mt-20">
        <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent border-solid rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-500 font-semibold animate-pulse">Loading broadcast options and course data...</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto p-6 space-y-6">
      {/* Dynamic Banner Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 p-8 shadow-md border border-purple-900/30 text-white">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs uppercase bg-purple-500/20 text-purple-300 font-bold px-3 py-1 rounded-full border border-purple-500/30 tracking-wider">
                Live Broadcast Panel
              </span>
              {isLive ? (
                <span className="flex items-center gap-1.5 text-xs bg-red-500/20 text-red-400 font-bold px-3 py-1 rounded-full border border-red-500/30 animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  LIVE NOW
                </span>
              ) : (
                <span className="text-xs bg-slate-800 text-slate-400 font-bold px-3 py-1 rounded-full border border-slate-700">
                  OFFLINE
                </span>
              )}
            </div>
            <h1 className="text-3xl font-bold tracking-tight">{course?.title || "Course Session"}</h1>
            <p className="text-slate-300 text-sm mt-1">Configure meeting channels, play direct video, or stream camera outputs seamlessly.</p>
          </div>
          
          <button
            onClick={() => navigate(`/orgadmin/courses/${cId}/syllabus`)}
            className="px-4 py-2 border border-slate-700 hover:border-slate-500 bg-slate-800/50 hover:bg-slate-800 text-slate-200 text-sm font-medium rounded-xl transition duration-300"
          >
            Back to Syllabus
          </button>
        </div>
        {/* Glow backdrop */}
        <div className="absolute right-0 top-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl -z-10 transform translate-x-1/3 -translate-y-1/3"></div>
      </div>

      {/* Alert if there is already an active stream published */}
      {!isLive && activePublishedLiveItem && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <Radio className="text-red-500 animate-pulse shrink-0 mt-0.5" size={20} />
            <div>
              <h3 className="text-sm font-bold text-red-800">Active Live Stream in Progress</h3>
              <p className="text-xs text-red-600 mt-1">
                Students currently see an active live stream for <span className="font-bold">"{activePublishedLiveItem.title}"</span> in their curriculum.
              </p>
            </div>
          </div>
          <button
            onClick={() => handleStopActiveStream(activePublishedLiveItem.id)}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition duration-300 shadow-md shadow-red-600/10 cursor-pointer"
          >
            Stop Live Stream
          </button>
        </div>
      )}

      {/* Main Container */}
      {!isLive ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Setup Details Forms (Left 2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Select Broadcast Provider */}
            <div className="bg-white border border-[#979797]/40 rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-100 text-purple-600 text-xs font-bold">1</span>
                Select Live Stream Provider
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {PLATFORMS.map((platform) => {
                  const isSelected = selectedPlatform === platform.id;
                  return (
                    <button
                      key={platform.id}
                      onClick={() => {
                        setSelectedPlatform(platform.id);
                        if (platform.id === "whip" || platform.id === "cloudinary") {
                          startCamera();
                        } else {
                          stopCamera();
                        }
                      }}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-300 gap-2 cursor-pointer ${
                        isSelected
                          ? `border-purple-600 bg-purple-50/20 scale-105 shadow-sm`
                          : `border-gray-100 hover:border-purple-300 hover:bg-slate-50`
                      }`}
                    >
                      <PlatformIcon id={platform.id} />
                      <span className="text-xs font-semibold text-gray-700">{platform.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Form Configuration */}
            <div className="bg-white border border-[#979797]/40 rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-100 text-purple-600 text-xs font-bold">2</span>
                Configure Stream Settings
              </h2>
              
              <form onSubmit={handleStartBroadcast} className="space-y-4">
                {/* Dynamic fields based on platform */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                    {activePlatformObj?.name} Stream/Meeting URL
                  </label>
                  <div className="relative">
                    <input
                      type="url"
                      value={meetingUrl}
                      onChange={(e) => setMeetingUrl(e.target.value)}
                      placeholder={activePlatformObj?.defaultUrl}
                      className="w-full border border-gray-300 p-2.5 pl-10 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none text-sm"
                      required
                    />
                    <Link2 size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
                  </div>
                </div>

                {/* Meet details if meeting provider */}
                {["meet", "zoom", "webex", "teams"].includes(selectedPlatform) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Meeting ID (Optional)</label>
                      <input
                        type="text"
                        value={meetingId}
                        onChange={(e) => setMeetingId(e.target.value)}
                        placeholder="e.g. 123-456-789"
                        className="w-full border border-gray-300 p-2.5 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Passcode / Key (Optional)</label>
                      <input
                        type="text"
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        placeholder="e.g. securePass"
                        className="w-full border border-gray-300 p-2.5 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* Cloudinary stream key */}
                {selectedPlatform === "cloudinary" && (
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Cloudinary Live Stream Key</label>
                    <input
                      type="text"
                      placeholder="e.g. v1_yourStreamKeyCode"
                      className="w-full border border-gray-300 p-2.5 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none text-sm"
                    />
                  </div>
                )}

                {/* Step 3: Map to Syllabus Content */}
                <hr className="border-gray-100 my-4" />
                <h3 className="text-sm font-bold text-gray-750 mb-2">Publish Target in Syllabus</h3>

                <div className="flex gap-4 mb-3">
                  <label className="flex items-center gap-2 text-sm text-gray-700 font-medium cursor-pointer">
                    <input
                      type="radio"
                      name="creationMode"
                      value="existing"
                      checked={creationMode === "existing"}
                      disabled={liveContents.length === 0}
                      onChange={(e) => setCreationMode(e.target.value)}
                      className="accent-purple-600"
                    />
                    Link to existing Live Syllabus Item ({liveContents.length})
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-700 font-medium cursor-pointer">
                    <input
                      type="radio"
                      name="creationMode"
                      value="new"
                      checked={creationMode === "new"}
                      onChange={(e) => setCreationMode(e.target.value)}
                      className="accent-purple-600"
                    />
                    Create new Live Session on the fly
                  </label>
                </div>

                {creationMode === "existing" ? (
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Select Syllabus Lesson</label>
                    <select
                      value={targetContentId}
                      onChange={(e) => setTargetContentId(e.target.value)}
                      className="w-full border border-gray-300 p-2.5 rounded-xl bg-white focus:ring-2 focus:ring-purple-500 focus:outline-none text-sm"
                    >
                      {liveContents.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Session Title</label>
                      <input
                        type="text"
                        value={sessionTitle}
                        onChange={(e) => setSessionTitle(e.target.value)}
                        placeholder="e.g. Live Class: Decorators & Generators"
                        className="w-full border border-gray-300 p-2.5 rounded-xl focus:ring-2 focus:ring-purple-500 focus:outline-none text-sm"
                        required={creationMode === "new"}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Add to Syllabus Section</label>
                      <select
                        value={targetSectionId}
                        onChange={(e) => setTargetSectionId(e.target.value)}
                        className="w-full border border-gray-300 p-2.5 rounded-xl bg-white focus:ring-2 focus:ring-purple-500 focus:outline-none text-sm"
                        required={creationMode === "new"}
                      >
                        <option value="">Select section...</option>
                        {sections.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-primary hover:bg-purple-700 text-white py-3 rounded-xl font-bold transition duration-300 flex items-center justify-center gap-2 shadow-sm cursor-pointer mt-4"
                >
                  <Play size={18} />
                  Initiate & Publish Live Class
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Previews and Instructions */}
          <div className="space-y-6">
            {/* Live Camera Feed Preview */}
            {(selectedPlatform === "whip" || selectedPlatform === "cloudinary") && (
              <div className="bg-white border border-[#979797]/40 rounded-2xl p-6 shadow-sm">
                <h2 className="text-sm font-bold text-gray-800 mb-2 flex items-center gap-2">
                  <Radio size={16} className="text-red-500 animate-pulse" />
                  Webcam Media Input Preview
                </h2>
                {cameraError ? (
                  <div className="aspect-video w-full rounded-xl bg-slate-100 border border-dashed border-gray-300 flex flex-col items-center justify-center p-4 text-center">
                    <VideoOff size={32} className="text-gray-400 mb-2" />
                    <p className="text-xs text-gray-500 font-medium">Camera access blocked or not available.</p>
                    <button onClick={startCamera} className="mt-2 text-xs text-purple-600 font-bold hover:underline">
                      Try Again
                    </button>
                  </div>
                ) : (
                  <div className="relative rounded-xl overflow-hidden bg-black aspect-video border shadow-inner">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform -scale-x-100"
                    />
                    <div className="absolute bottom-2 left-2 flex gap-1.5">
                      <button
                        onClick={toggleMute}
                        className={`p-1.5 rounded-lg text-white transition-all cursor-pointer ${
                          isMuted ? "bg-red-500 hover:bg-red-600" : "bg-black/60 hover:bg-black/80"
                        }`}
                        title={isMuted ? "Unmute Mic" : "Mute Mic"}
                      >
                        {isMuted ? <MicOff size={12} /> : <Mic size={12} />}
                      </button>
                      <button
                        onClick={toggleCamera}
                        className={`p-1.5 rounded-lg text-white transition-all cursor-pointer ${
                          isCamOff ? "bg-red-500 hover:bg-red-600" : "bg-black/60 hover:bg-black/80"
                        }`}
                        title={isCamOff ? "Turn Cam On" : "Turn Cam Off"}
                      >
                        {isCamOff ? <VideoOff size={12} /> : <Video size={12} />}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* YouTube preview panel */}
            {selectedPlatform === "youtube" && meetingUrl && !meetingUrl.includes(PLATFORMS.find(p=>p.id==="youtube").defaultUrl) && (
              <div className="bg-white border border-[#979797]/40 rounded-2xl p-6 shadow-sm">
                <h2 className="text-sm font-bold text-gray-800 mb-2 flex items-center gap-2">
                  <Tv size={16} className="text-red-500" />
                  YouTube Live Preview Monitor
                </h2>
                <div className="rounded-xl overflow-hidden aspect-video border bg-black">
                  <iframe
                    src={meetingUrl}
                    className="w-full h-full"
                    allowFullScreen
                    title="YouTube Live Broadcast Monitor"
                  />
                </div>
              </div>
            )}

            {/* Guide Card */}
            <div className="bg-gradient-to-br from-purple-500/5 to-indigo-500/5 border border-purple-100 rounded-2xl p-6">
              <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-1.5">
                <Settings size={16} className="text-purple-600" />
                Live Broadcast Setup Guide
              </h3>
              <ul className="space-y-3 text-xs text-gray-600">
                <li className="flex gap-2">
                  <ChevronRight size={14} className="text-purple-600 shrink-0 mt-0.5" />
                  <span>Choose your live streaming provider. We support interactive platforms (Meet/Zoom/Teams) and video streams (YouTube/Cloudinary).</span>
                </li>
                <li className="flex gap-2">
                  <ChevronRight size={14} className="text-purple-600 shrink-0 mt-0.5" />
                  <span>Input the generated meeting URL. For YouTube Live, verify that you use the embeddable format.</span>
                </li>
                <li className="flex gap-2">
                  <ChevronRight size={14} className="text-purple-600 shrink-0 mt-0.5" />
                  <span>Bind the live class to a lesson. Students will see the joining details or player activate inside the course syllabus.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        /* Broadcaster Active Panel Console (Stream Control Panel) */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Monitor Stream (Left 2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl relative">
              {/* Webcam stream / placeholder image screen */}
              {selectedPlatform === "whip" || selectedPlatform === "cloudinary" ? (
                <div className="relative bg-black aspect-video w-full">
                  {isCamOff ? (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                      <VideoOff size={48} className="text-slate-600 mb-2" />
                      <p className="text-sm font-semibold">Camera is Turned Off</p>
                    </div>
                  ) : (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform -scale-x-100"
                    />
                  )}
                  {/* Status Overlay */}
                  <div className="absolute top-4 left-4 bg-red-600 text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-md shadow-md animate-pulse">
                    🔴 Live Broadcast
                  </div>
                </div>
              ) : (
                /* Non-camera custom monitor screen */
                <div className="bg-slate-900 aspect-video w-full flex flex-col items-center justify-center p-6 text-center text-white relative">
                  <div className="absolute top-4 left-4 bg-red-600 text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-md shadow-md animate-pulse">
                    🔴 Live Status Active
                  </div>
                  <img src={activePlatformObj?.icon} alt="" className="h-16 w-16 object-contain mb-4 rounded-xl shadow-lg border border-slate-700 bg-slate-800/80 p-2" />
                  <h3 className="text-xl font-bold tracking-tight mb-1">Broadcasting on {activePlatformObj?.name}</h3>
                  <p className="text-slate-400 text-xs max-w-sm mb-4">
                    The class room join details have been published to your syllabus. Ensure you have started the call on {activePlatformObj?.name}.
                  </p>
                  
                  <div className="flex gap-2 justify-center">
                    <a
                      href={meetingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition duration-300 shadow-md shadow-purple-600/10"
                    >
                      Open Live Portal
                      <ExternalLink size={12} />
                    </a>
                    <button
                      onClick={copyUrlToClipboard}
                      className="px-4 py-2 border border-slate-700 bg-slate-800 hover:bg-slate-750 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition duration-300"
                    >
                      {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
                      Copy Share Link
                    </button>
                  </div>
                </div>
              )}

              {/* Console control bar */}
              <div className="bg-slate-900 border-t border-slate-800 p-4 flex flex-col sm:flex-row justify-between items-center gap-4 text-white">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-purple-400" />
                    <span className="text-sm font-bold font-mono tracking-wider">{formatTimer(liveTimer)}</span>
                  </div>
                  <div className="flex items-center gap-2 border-l border-slate-800 pl-4">
                    <Users size={16} className="text-blue-400" />
                    <span className="text-sm font-semibold text-slate-300">{viewerCount} Active Viewers</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {(selectedPlatform === "whip" || selectedPlatform === "cloudinary") && (
                    <>
                      <button
                        onClick={toggleMute}
                        className={`p-2.5 rounded-xl cursor-pointer transition ${
                          isMuted ? "bg-red-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        }`}
                        title={isMuted ? "Unmute Mic" : "Mute Mic"}
                      >
                        {isMuted ? <MicOff size={16} /> : <Mic size={16} />}
                      </button>
                      <button
                        onClick={toggleCamera}
                        className={`p-2.5 rounded-xl cursor-pointer transition ${
                          isCamOff ? "bg-red-500 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        }`}
                        title={isCamOff ? "Turn Camera On" : "Turn Camera Off"}
                      >
                        {isCamOff ? <VideoOff size={16} /> : <Video size={16} />}
                      </button>
                    </>
                  )}

                  <button
                    onClick={handleEndBroadcast}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider transition duration-300 flex items-center gap-1.5 shadow-md shadow-red-600/10 cursor-pointer"
                  >
                    <StopCircle size={16} />
                    End Live Broadcast
                  </button>
                </div>
              </div>
            </div>

            {/* Broadcast Information card */}
            <div className="bg-white border border-[#979797]/40 rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-gray-800 mb-2">Publish Session Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-gray-400 uppercase">Active Platform</p>
                  <p className="font-semibold text-gray-800 flex items-center gap-2">
                    <img src={activePlatformObj?.icon} alt="" className="h-4 w-4 object-contain" />
                    {activePlatformObj?.name}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-gray-400 uppercase">Live Broadcast Link</p>
                  <p className="font-mono text-xs text-purple-600 font-semibold break-all">{meetingUrl}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Chat console */}
          <div className="bg-white border border-[#979797]/40 rounded-2xl p-6 shadow-sm flex flex-col h-[calc(100vh-14rem)] min-h-[400px]">
            <h2 className="text-base font-bold text-gray-800 mb-4 flex items-center justify-between border-b pb-3">
              <span className="flex items-center gap-2">
                <MessageSquare size={16} className="text-purple-600" />
                Live Student Classroom Chat
              </span>
              <span className="flex items-center gap-1.5 text-[10px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse"></span>
                Live
              </span>
            </h2>
            
            {/* Chats list container */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
              {chats.map((c) => (
                <div key={c.id} className={`p-2.5 rounded-xl text-xs leading-relaxed ${c.user === "System" ? "bg-purple-50 text-purple-800 font-medium" : "bg-slate-50 border border-slate-100"}`}>
                  <div className="flex justify-between items-center mb-1 text-[10px]">
                    <span className={`font-bold ${c.user === "System" ? "text-purple-700" : "text-gray-800"}`}>
                      {c.user}
                    </span>
                    <span className="text-gray-400 font-medium">{c.timestamp}</span>
                  </div>
                  <p className="text-gray-700">{c.text}</p>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="mt-4 border-t pt-3 flex gap-2">
              <input
                type="text"
                value={newMessageText}
                onChange={(e) => setNewMessageText(e.target.value)}
                placeholder="Broadcast text to chat..."
                className="flex-1 border border-gray-300 rounded-xl p-2 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white text-gray-800"
              />
              <button
                type="submit"
                disabled={!newMessageText.trim()}
                className="bg-primary text-white hover:bg-purple-700 px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                Send
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default GoLive;

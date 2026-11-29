import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import ReactPlayer from "react-player";
import SectionCardForCurriculam from "./SectionCardForCurriculam";
import { ExternalLink, MessageSquare, Send, Users, BookOpen } from "lucide-react";
import {
  getCourseById,
  getSections,
  updateProgressOnContent, // make sure this export path matches your project
  getContents,
  updateVideoProgress,
  getVideoProgressByCourse,
  getActiveCoursesById,
  getAssignmentStatusByCourse
} from "../../../services/StudentService";
import { useAuth } from "../../../context/AuthContext";
import { toast } from "react-toastify";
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

// --- Cloudflare Player SDK loader ---
function ensureCfStreamSdk() {
  return new Promise((resolve, reject) => {
    if (typeof window !== "undefined" && window.Stream)
      return resolve(window.Stream);

    const existing = document.querySelector(
      'script[src^="https://embed.cloudflarestream.com/embed/sdk.latest.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(window.Stream));
      existing.addEventListener("error", reject);
      return;
    }

    const s = document.createElement("script");
    s.src = "https://embed.cloudflarestream.com/embed/sdk.latest.js";
    s.async = true;
    s.onload = () => resolve(window.Stream);
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

// --- Cloudflare iframe player (autoplay + 90% progress callback) ---
function CloudflareIframePlayer({ uid, title, onProgress90, onEnded, onTrackProgress }) {
  const iframeRef = useRef(null);
  const firedRef = useRef(false);
  const playerRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    firedRef.current = false; // reset for new UID

    ensureCfStreamSdk()
      .then((StreamCtor) => {
        if (!mounted || !iframeRef.current) return;
        const player = StreamCtor(iframeRef.current);
        playerRef.current = player;

        // Try autoplay
        player.play().catch(() => {
          // If autoplay is blocked by browser policy, do not force-mute, let the user click play.
        });

        const handleTime = () => {
          const dur = Number(player.duration) || 0;
          const cur = Number(player.currentTime) || 0;
          if (dur > 0) {
            onTrackProgress && onTrackProgress(cur, dur);
            if (cur / dur >= 0.9 && !firedRef.current) {
              firedRef.current = true;
              onProgress90 && onProgress90();
            }
          }
        };
        const handleEnded = () => {
          if (!firedRef.current) {
            firedRef.current = true;
            onProgress90 && onProgress90();
          }
          onEnded && onEnded();
        };

        player.addEventListener("timeupdate", handleTime);
        player.addEventListener("ended", handleEnded);

        return () => {
          try {
            player.removeEventListener("timeupdate", handleTime);
            player.removeEventListener("ended", handleEnded);
          } catch { }
        };
      })
      .catch((e) => console.error("Cloudflare Stream SDK failed to load:", e));

    return () => {
      mounted = false;
    };
  }, [uid, onProgress90, onEnded, onTrackProgress]);

  return (
    <iframe
      ref={iframeRef}
      key={uid}
      src={`https://iframe.videodelivery.net/${uid}?autoplay=true&muted=false&controls=true`}
      className="w-full aspect-video rounded-lg"
      style={{ border: "none" }}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowFullScreen
      title={title || "Video"}
    />
  );
}

const getLivePlatform = (url = "") => {
  const target = (url || "").trim();
  if (/meet\.google\.com/i.test(target)) return "Google Meet";
  if (/zoom\.us/i.test(target)) return "Zoom";
  if (/webex\.com/i.test(target)) return "Webex";
  if (/teams\.microsoft\.com/i.test(target) || /teams\.live\.com/i.test(target)) return "Microsoft Teams";
  return null;
};

export default function Curriculam() {
  const { id: courseId } = useParams();
  const { studentAuth } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handlePlayAssignment = (content) => {
    navigate(`/student/assignments/attempt/${content.id}`, {
      state: {
        assignment: {
          contentId: content.id,
          contentName: content.title,
          courseName: course?.title || course?.courseName || "Course"
        }
      }
    });
  };

  const [course, setCourse] = useState({});
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingEnrollment, setCheckingEnrollment] = useState(true);

  // Determine access mode — OFFLINE students bypass sequential video locking
  const learningMode = localStorage.getItem("learningMode") || "ONLINE";
  const isOfflineStudent = learningMode === "OFFLINE";

  // selected content: { id, title, videoUrl, contentType }
  const [selected, setSelected] = useState(null);
  const [videoProgressList, setVideoProgressList] = useState([]);
  const [assignmentStatusMap, setAssignmentStatusMap] = useState({});
  const [enrollmentError, setEnrollmentError] = useState(false);
  const [courseContents, setCourseContents] = useState([]);


  const activeLiveContent = useMemo(() => {
    return courseContents.find(
      (c) => c.contentType === "LIVE" && c.videoUrl && c.videoUrl.trim() !== ""
    );
  }, [courseContents]);

  const isLiveSelected = useMemo(() => {
    if (!selected) return false;
    if (selected.contentType === "LIVE") return true;
    const match = courseContents.find((c) => String(c.id) === String(selected.id));
    return match?.contentType === "LIVE";
  }, [selected, courseContents]);

  const [activeRightTab, setActiveRightTab] = useState("chat");
  const [chatMessages, setChatMessages] = useState([]);
  const [chatViewerCount, setChatViewerCount] = useState(0);
  const [studentMessageText, setStudentMessageText] = useState("");
  const studentChatEndRef = useRef(null);

  const studentClassId = useMemo(() => {
    return selected?.id ? getNumericId(selected.id) : null;
  }, [selected?.id]);

  const fetchStudentChats = async () => {
    if (!studentClassId || !studentAuth?.userId) return;
    try {
      const res = await axiosInstance.get(`/live/chat/${studentClassId}?userId=${studentAuth.userId}`);
      if (res.data) {
        const mapped = res.data.map((msg) => ({
          id: msg.id,
          user: msg.senderName,
          senderId: msg.senderId,
          text: msg.content,
          timestamp: new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }));
        setChatMessages(mapped);
      }
    } catch (err) {
      console.error("Error fetching student chats:", err);
    }
  };

  const fetchStudentViewerCount = async () => {
    if (!studentClassId) return;
    try {
      const res = await axiosInstance.get(`/live/chat/${studentClassId}/active-count`);
      setChatViewerCount(res.data || 0);
    } catch (err) {
      console.error("Error fetching viewer count:", err);
    }
  };

  useEffect(() => {
    if (isLiveSelected) {
      setActiveRightTab("chat");
    }
  }, [selected?.id, isLiveSelected]);

  useEffect(() => {
    if (!isLiveSelected || !studentClassId || !studentAuth?.userId) return;

    fetchStudentChats();
    fetchStudentViewerCount();

    const interval = setInterval(() => {
      fetchStudentChats();
      fetchStudentViewerCount();
    }, 3000);

    return () => clearInterval(interval);
  }, [isLiveSelected, studentClassId, studentAuth?.userId]);

  useEffect(() => {
    studentChatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleSendStudentMessage = async (e) => {
    e.preventDefault();
    if (!studentMessageText.trim() || !studentClassId || !studentAuth?.userId) return;

    try {
      const payload = {
        senderId: String(studentAuth.userId),
        senderName: String(studentAuth.name || "Student"),
        content: studentMessageText.trim(),
        type: "MESSAGE",
      };
      const res = await axiosInstance.post(`/live/chat/${studentClassId}`, payload);
      if (res.data) {
        setStudentMessageText("");
        fetchStudentChats();
      }
    } catch (err) {
      console.error("Failed to send message:", err);
      toast.error("Failed to send message. Please try again.");
    }
  };

  useEffect(() => {
    if (!studentAuth?.userId || !courseId) {
      setCheckingEnrollment(false);
      return;
    }

    const checkUserEnrollment = async () => {
      try {
        setCheckingEnrollment(true);
        const res = await getActiveCoursesById(studentAuth.userId);
        const enrolled = (res?.data ?? []).some(
          (e) =>
            String(e.courseId) === String(courseId) &&
            (e.status || "").toUpperCase() === "APPROVED"
        );
        if (!enrolled) {
          toast.warning("You must be enrolled in this course to view the curriculum.");
          setEnrollmentError(true);
          navigate(`/student/courses/${courseId}`);
        } else {
          setCheckingEnrollment(false);
        }
      } catch (err) {
        console.error("Error checking enrollment:", err);
        setCheckingEnrollment(false);
      }
    };

    checkUserEnrollment();
  }, [courseId, studentAuth?.userId, navigate]);

  // Poll for live contents to show/hide the Live button dynamically
  useEffect(() => {
    if (!courseId) return;

    const checkLiveStatus = () => {
      getContents(courseId)
        .then((res) => {
          setCourseContents(Array.isArray(res.data) ? res.data : []);
        })
        .catch((err) => {
          console.error("Error checking live status:", err);
        });
    };

    checkLiveStatus(); // initial check
    const interval = setInterval(checkLiveStatus, 15000); // poll every 15s

    return () => clearInterval(interval);
  }, [courseId]);


  // guard to prevent duplicate API calls per content id (for non-CF fallback too)
  const reported90Ref = useRef({}); // { [contentId]: true }
  const lastReportedTimeRef = useRef(0);
  const reactPlayerRef = useRef(null);

  const searchParams = new URLSearchParams(location.search);
  const targetContentId = searchParams.get("contentId") || location.state?.contentId;

  const fetchVideoProgress = async () => {
    try {
      const res = await getVideoProgressByCourse(Number(studentAuth.userId), courseId);
      setVideoProgressList(res.data || []);
    } catch (err) {
      console.error("Error fetching video progress in curriculum:", err);
    }
  };

  const fetchAssignmentStatus = async () => {
    try {
      const res = await getAssignmentStatusByCourse(Number(studentAuth.userId), courseId);
      setAssignmentStatusMap(res.data || {});
    } catch (err) {
      console.error("Error fetching assignment status in curriculum:", err);
    }
  };

  const refreshProgress = () => {
    fetchVideoProgress();
    fetchAssignmentStatus();
  };

  // Fetch video progress and assignment status on mount
  useEffect(() => {
    if (studentAuth?.userId && courseId) {
      refreshProgress();
    }
  }, [courseId, studentAuth?.userId]);

  const progressMap = useMemo(() => {
    const map = {};
    videoProgressList.forEach(vp => {
      if (vp.contentId) {
        map[String(vp.contentId)] = vp.completed ? 100 : (vp.watchedPercentage || 0);
      }
    });
    return map;
  }, [videoProgressList]);

  // Compute unlocked video IDs sequentially.
  // For OFFLINE students: all content IDs are immediately unlocked.
  const unlockedContentIds = useMemo(() => {
    // OFFLINE MODE: unlock everything
    if (isOfflineStudent) {
      const allIds = new Set();
      courseContents.forEach((c) => allIds.add(String(c.id)));
      return allIds;
    }

    // ONLINE MODE: sequential unlock — first video free, subsequent only after 90% on previous
    const unlocked = new Set();

    // 1. Sort sections by sequenceNumber and id
    const sortedSections = [...sections].sort((a, b) => {
      const seqA = a.sequenceNumber !== null && a.sequenceNumber !== undefined && a.sequenceNumber !== "" ? Number(a.sequenceNumber) : Infinity;
      const seqB = b.sequenceNumber !== null && b.sequenceNumber !== undefined && b.sequenceNumber !== "" ? Number(b.sequenceNumber) : Infinity;
      if (seqA !== seqB) return seqA - seqB;
      return Number(a.id) - Number(b.id);
    });

    // 2. Gather all playable contents (videos) across all sorted sections in order
    const allPlayableContents = [];
    sortedSections.forEach((sec) => {
      const secContents = courseContents
        .filter((c) => String(c.sectionId) === String(sec.id))
        .sort((a, b) => {
          const seqA = a.sequenceNumber !== null && a.sequenceNumber !== undefined && a.sequenceNumber !== "" ? Number(a.sequenceNumber) : Infinity;
          const seqB = b.sequenceNumber !== null && b.sequenceNumber !== undefined && b.sequenceNumber !== "" ? Number(b.sequenceNumber) : Infinity;
          if (seqA !== seqB) return seqA - seqB;
          return Number(a.id) - Number(b.id);
        });

      secContents.forEach((content) => {
        if (content.videoUrl) {
          allPlayableContents.push(content);
        }
      });
    });

    // 3. Unlock sequentially:
    if (allPlayableContents.length > 0) {
      // First video is always unlocked
      unlocked.add(String(allPlayableContents[0].id));

      for (let i = 1; i < allPlayableContents.length; i++) {
        const prevVideo = allPlayableContents[i - 1];
        const prevProgress = progressMap[String(prevVideo.id)] || 0;
        
        // Video is completed if watched percentage is >= 90% (or live class)
        const videoCompleted = prevProgress >= 90 || prevVideo.contentType === "LIVE";
        
        // Check assignment status
        const assignInfo = assignmentStatusMap[String(prevVideo.id)];
        const hasAssignment = assignInfo ? assignInfo.hasAssignment : false;
        const assignmentCompleted = assignInfo ? assignInfo.completed : false;

        let prevLessonCompleted = false;
        if (hasAssignment) {
          prevLessonCompleted = videoCompleted && assignmentCompleted;
        } else {
          prevLessonCompleted = videoCompleted;
        }

        // If the previous lesson is fully completed, unlock the current video
        if (prevLessonCompleted) {
          unlocked.add(String(allPlayableContents[i].id));
        } else {
          // Break the sequence: subsequent videos remain locked
          break;
        }
      }
    }

    return unlocked;
  }, [sections, courseContents, progressMap, assignmentStatusMap, isOfflineStudent]);

  // Auto-select content if targetContentId is specified in URL (only if unlocked)
  useEffect(() => {
    if (courseId && targetContentId && courseContents.length > 0) {
      const match = courseContents.find(c => String(c.id) === String(targetContentId));
      if (match) {
        const isUnlocked = match.contentType === "LIVE" || unlockedContentIds.has(String(match.id));
        if (isUnlocked) {
          setSelected({
            id: match.id,
            title: match.title || "Untitled",
            videoUrl: match.videoUrl,
            contentType: match.contentType
          });
        }
      }
    }
  }, [courseId, targetContentId, courseContents, unlockedContentIds]);

  // Reset tracking state on selected video change
  useEffect(() => {
    console.log("Selected video changed to:", selected ? { id: selected.id, title: selected.title } : null);
    lastReportedTimeRef.current = 0;
  }, [selected]);

  const trackVideoProgress = (currentTime, duration) => {
    if (!selected?.id) return;
    console.log("trackVideoProgress called - currentTime:", currentTime, "duration:", duration, "lastReportedTime:", lastReportedTimeRef.current);

    // Report every 20 seconds
    if (Math.abs(currentTime - lastReportedTimeRef.current) >= 20) {
      console.log("Progress delta >= 20s. Sending update payload to progress-service...");
      lastReportedTimeRef.current = currentTime;

      const payload = {
        userId: Number(studentAuth?.userId),
        courseId: String(courseId),
        contentId: String(selected.id),
        currentTime: Number(currentTime),
        duration: Number(duration)
      };

      console.log("Sending payload:", payload);

      updateVideoProgress(payload)
        .then((res) => {
          console.log("Video progress tracked successfully (20s):", res.data);
          refreshProgress(); // refresh progress bars and assignment statuses
        })
        .catch((err) => {
          console.error("Failed to track video progress:", err);
        });
    }
  };

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await getCourseById(courseId);
        setCourse(response.data || {});
      } catch (err) {
        console.error("Error fetching course details:", err);
      }
    };

    const fetchSectionsAndContents = async () => {
      try {
        const [sectionsRes, contentsRes] = await Promise.all([
          getSections(courseId),
          getContents(courseId)
        ]);
        setSections(Array.isArray(sectionsRes.data) ? sectionsRes.data : []);
        setCourseContents(Array.isArray(contentsRes.data) ? contentsRes.data : []);
      } catch (error) {
        console.error("Error fetching sections/contents:", error);
      } finally {
        setLoading(false);
      }
    };

    setLoading(true);
    fetchCourse();
    fetchSectionsAndContents();
  }, [courseId]);

  // Optional normalizer for other providers (kept for non-CF fallback)
  const normalizeUrl = (raw = "") => {
    const url = (raw || "").trim();
    if (!url) return url;

    if (url.startsWith("/api/")) {
      return `http://localhost:8080${url}`;
    }

    // Dropbox shared → raw stream
    if (/dropbox\.com\/s\//i.test(url)) {
      try {
        const u = new URL(url);
        if (!u.searchParams.has("raw")) u.searchParams.set("raw", "1");
        u.searchParams.delete("dl");
        return u.toString();
      } catch { }
    }

    // Google Drive → preview (you might add an iframe path if needed)
    if (/drive\.google\.com/i.test(url)) {
      const idMatch =
        url.match(/drive\.google\.com\/file\/d\/([^/]+)/)?.[1] ||
        url.match(/[?&]id=([^&]+)/)?.[1];
      if (idMatch) return `https://drive.google.com/file/d/${idMatch}/preview`;
    }

    return url;
  };

  const isFileVideo = (url = "") => {
    const target = (url || "").trim().toLowerCase();
    return (
      /\.(mp4|webm|ogg)(\?.*)?$/i.test(target) ||
      target.includes("/api/contents/stream")
    );
  };

  const playableUrl = useMemo(
    () => (selected?.videoUrl ? normalizeUrl(selected.videoUrl) : ""),
    [selected?.videoUrl]
  );

  const finalVideoUrl = useMemo(() => {
    if (!playableUrl) return "";
    if (isFileVideo(selected?.videoUrl) && studentAuth?.token) {
      return `${playableUrl}?token=${studentAuth.token}`;
    }
    return playableUrl;
  }, [playableUrl, selected?.videoUrl, studentAuth?.token]);



  const getCfId = (url = "") => {
    const m =
      url.match(/watch\.cloudflarestream\.com\/([A-Za-z0-9_-]+)/) ||
      url.match(/iframe\.videodelivery\.net\/([A-Za-z0-9_-]+)/) ||
      url.match(/videodelivery\.net\/([a-f0-9]{32})/i);
    return m?.[1] || null;
  };

  const uid = selected?.videoUrl ? getCfId(selected.videoUrl) : null;

  const getEmbedUrl = (url = "") => {
    try {
      if (/youtu\.be|youtube\.com/i.test(url)) {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=|shorts\/)([^#\&\?]*).*/;
        const match = url.match(regExp);
        const videoId = match && match[2].length === 11 ? match[2] : null;
        return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1` : null;
      }
      if (/vimeo\.com/i.test(url)) {
        const regExp = /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)(?:$|\/|\?)/;
        const match = url.match(regExp);
        const videoId = match ? match[1] : null;
        return videoId ? `https://player.vimeo.com/video/${videoId}?autoplay=1` : null;
      }
      return null;
    } catch {
      return null;
    }
  };

  const embedUrl = useMemo(
    () => (selected?.videoUrl ? getEmbedUrl(selected.videoUrl) : null),
    [selected?.videoUrl]
  );

  // exact payload at 90%
  const sendProgressOnce = () => {
    if (!selected?.id) return;
    if (reported90Ref.current[selected.id]) return;
    reported90Ref.current[selected.id] = true;

    const payload = {
      userId: Number(studentAuth?.userId),
      courseId: String(courseId),
      contentId: String(selected.id),
    };

    updateProgressOnContent(payload)
      .then((res) => {
        console.log("Updates progress (90%):", res.data);
        refreshProgress(); // refresh progress bars and assignment statuses
      })
      .catch((err) => {
        console.error("Progress update (90%) failed:", err);
      });

    //console.log("Updates progress (90%):", res.data);
  };

  if (loading || checkingEnrollment || enrollmentError) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <h1 className="mb-6 text-2xl md:text-3xl font-bold text-gray-950 tracking-tight">Course Curriculum</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-3">
            <div className="h-16 bg-gray-100 rounded-xl animate-pulse" />
            <div className="h-16 bg-gray-100 rounded-xl animate-pulse" />
            <div className="h-16 bg-gray-100 rounded-xl animate-pulse" />
          </div>
          <div className="lg:col-span-1">
            <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 font-inter">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-950 tracking-tight">Course Curriculum</h1>
        {activeLiveContent && (
          <button
            onClick={() => {
              setSelected({
                id: activeLiveContent.id,
                title: activeLiveContent.title || "Live Session",
                videoUrl: activeLiveContent.videoUrl,
                contentType: "LIVE",
              });
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-755 text-white font-bold rounded-full shadow-lg shadow-red-500/25 text-xs uppercase tracking-wider cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 animate-pulse"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping"></span>
            🔴 Live Class
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: BIG PLAYER (2/3 width) */}
        <div className="lg:col-span-2">
          <div className="brand-card overflow-hidden bg-black shadow-lg shadow-purple-500/5 border-0">
            {selected?.videoUrl ? (
              getLivePlatform(selected.videoUrl) ? (
                <div className="aspect-video w-full flex flex-col items-center justify-center p-8 text-center text-white bg-gradient-to-br from-slate-900 via-purple-950 to-slate-950 relative">
                  <div className="absolute top-4 left-4 bg-red-600 text-white text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-md shadow-md animate-pulse">
                    🔴 Live Now
                  </div>

                  <div className="relative mb-6">
                    <div className="w-16 h-16 bg-slate-800/80 rounded-2xl flex items-center justify-center p-3 border border-slate-700/50 shadow-xl relative animate-bounce" style={{ animationDuration: '4s' }}>
                      {(() => {
                        const platform = getLivePlatform(selected.videoUrl);
                        let logo = "https://www.gstatic.com/meet/meet_logo_relation_2x_93b2a.png";
                        if (platform === "Zoom") logo = "https://st1.zoom.us/zoom.png";
                        if (platform === "Webex") logo = "https://www.webex.com/content/dam/wbx/us/images/nav/webex-logo.svg";
                        if (platform === "Microsoft Teams") logo = "https://statics.teams.cdn.office.net/evergreen-assets/apps/teams_square.png";
                        return <img src={logo} alt={platform} className="w-full h-full object-contain rounded" />;
                      })()}
                    </div>
                    <div className="absolute inset-0 bg-purple-500/10 rounded-full blur-xl -z-10 animate-pulse"></div>
                  </div>

                  <h3 className="text-lg md:text-xl font-bold tracking-tight mb-2">
                    Interactive Live Class in Progress
                  </h3>
                  <p className="text-slate-300 text-xs max-w-sm mb-6 leading-relaxed">
                    Your instructor is broadcasting live on <span className="font-bold text-white">{getLivePlatform(selected.videoUrl)}</span>. Click join below to attend the interactive session.
                  </p>

                  <a
                    href={selected.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      sendProgressOnce();
                    }}
                    className="px-6 py-3 bg-gradient-to-r from-primary to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all duration-300 hover:scale-105 shadow-md shadow-purple-500/10 active:scale-95 cursor-pointer"
                  >
                    Join Live Session
                    <ExternalLink size={14} />
                  </a>
                </div>
              ) : uid ? (
                <CloudflareIframePlayer
                  uid={uid}
                  title={selected?.title}
                  onProgress90={sendProgressOnce}
                  onTrackProgress={trackVideoProgress}
                  onEnded={() => {
                    // safety net — in case user jumps to end without hitting 90%
                    sendProgressOnce();
                  }}
                />
              ) : isFileVideo(selected.videoUrl) ? (
                <div onContextMenu={(e) => e.preventDefault()} className="w-full h-full select-none">
                  <video
                    key={finalVideoUrl}
                    src={finalVideoUrl}
                    controls
                    controlsList="nodownload"
                    disablePictureInPicture
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-full h-full bg-black"
                    style={{ aspectRatio: "16 / 9" }}
                    autoPlay
                    onTimeUpdate={(e) => {
                      const cur = e.currentTarget.currentTime || 0;
                      const dur = e.currentTarget.duration || 0;
                      trackVideoProgress(cur, dur);
                      if (dur > 0 && cur / dur >= 0.9) {
                        sendProgressOnce();
                      }
                    }}
                    onEnded={() => {
                      sendProgressOnce();
                    }}
                  />
                </div>
              ) : (
                (() => {
                  return (
                    <div onContextMenu={(e) => e.preventDefault()} className="w-full h-full select-none">
                      <ReactPlayer
                        ref={reactPlayerRef}
                        key={playableUrl}
                        url={playableUrl}
                        width="100%"
                        height="auto"
                        playing
                        muted={false}
                        controls
                        playsInline
                        style={{ aspectRatio: "16 / 9", backgroundColor: "black" }}
                        onReady={() => console.log("ReactPlayer is ready")}
                        onPlay={() => console.log("ReactPlayer started playback")}
                        onProgress={(progress) => {
                          const dur = reactPlayerRef.current?.getDuration() || 0;
                          trackVideoProgress(progress.playedSeconds, dur);
                          if (dur > 0 && progress.playedSeconds / dur >= 0.9) {
                            sendProgressOnce();
                          }
                        }}
                        onEnded={() => {
                          sendProgressOnce();
                        }}
                        onError={(e) => {
                          console.error("VIDEO REPLAY ERROR:", e);
                        }}
                      />
                    </div>
                  );
                })()
              )
            ) : (
              <div className="aspect-video flex items-center justify-center text-white/80 p-6 text-center">
                Select a lesson from the right panel to start playing.
              </div>
            )}
          </div>

          {/* Current video title */}
          <div className="brand-card p-4 mt-4 bg-white/95">
            <h2 className="text-base md:text-lg font-bold text-gray-950">
              {selected?.title || "No content selected"}
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              {selected?.title ? "Currently playing" : "Select a lesson from the right panel to begin learning."}
            </p>
          </div>
        </div>

        {/* RIGHT: SECTION LIST & LIVE CHAT PANEL */}
        <div className="lg:col-span-1">
          {isLiveSelected ? (
            <div className="sticky top-4 h-[calc(100vh-7rem)] flex flex-col bg-white border border-[#979797]/30 rounded-2xl shadow-sm overflow-hidden">
              {/* Tabs header */}
              <div className="flex border-b border-gray-100 bg-slate-50 p-2 shrink-0">
                <button
                  onClick={() => setActiveRightTab("chat")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition duration-300 cursor-pointer ${activeRightTab === "chat"
                      ? "bg-white text-purple-600 shadow-sm border border-purple-100/30"
                      : "text-gray-500 hover:bg-slate-100 hover:text-slate-700"
                    }`}
                >
                  <MessageSquare size={14} className="text-primary animate-pulse" />
                  Live Chat ({chatViewerCount})
                </button>
                <button
                  onClick={() => setActiveRightTab("syllabus")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition duration-300 cursor-pointer ${activeRightTab === "syllabus"
                      ? "bg-white text-purple-600 shadow-sm border border-purple-100/30"
                      : "text-gray-500 hover:bg-slate-100 hover:text-slate-700"
                    }`}
                >
                  <BookOpen size={14} />
                  Syllabus
                </button>
              </div>

              {/* Tab content panel */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col min-h-0">
                {activeRightTab === "syllabus" ? (
                  <div className="space-y-4">
                    {sections.length > 0 ? (
                      sections.map((section) => (
                        <SectionCardForCurriculam
                          key={section.id}
                          section={section}
                          onPlay={(content) => {
                            const isUnlocked = content.contentType === "LIVE" || unlockedContentIds.has(String(content.id));
                            if (isUnlocked) {
                              setSelected({
                                id: content.id,
                                title: content.title || "Untitled",
                                videoUrl: content.videoUrl,
                                contentType: content.contentType,
                              });
                            } else {
                              toast.warning("This lesson is locked. Complete the previous video to unlock.");
                            }
                          }}
                          activeContentId={selected?.id}
                          progressMap={progressMap}
                          unlockedContentIds={unlockedContentIds}
                          assignmentStatusMap={assignmentStatusMap}
                          onPlayAssignment={handlePlayAssignment}
                          isOfflineStudent={isOfflineStudent}
                        />
                      ))
                    ) : (
                      <p className="text-gray-500">No sections available.</p>
                    )}
                  </div>
                ) : (
                  /* LIVE CHAT VIEW */
                  <div className="flex flex-col h-full min-h-0">
                    {/* Presence Info Bar */}
                    <div className="flex items-center justify-between bg-purple-50/50 border border-purple-100/30 rounded-xl px-3 py-2 text-[11px] shrink-0 mb-3 text-purple-800 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-red-650 animate-ping"></span>
                        Live Stream Chat
                      </span>
                      <span className="flex items-center gap-1">
                        <Users size={12} />
                        {chatViewerCount} watching
                      </span>
                    </div>

                    {/* Chat messages list */}
                    <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 mb-3 scrollbar-thin min-h-0">
                      {chatMessages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center p-4 text-gray-400">
                          <MessageSquare size={32} className="stroke-gray-300 mb-2" />
                          <p className="text-xs">No messages yet. Say hello to start the discussion!</p>
                        </div>
                      ) : (
                        chatMessages.map((msg) => {
                          const isMe = String(msg.senderId) === String(studentAuth.userId);
                          return (
                            <div key={msg.id} className={`p-2.5 rounded-xl text-xs leading-relaxed max-w-[90%] ${isMe
                                ? "bg-primary text-white ml-auto"
                                : msg.user === "System"
                                  ? "bg-purple-50 text-purple-800 font-medium mx-auto max-w-full"
                                  : "bg-slate-100 border border-slate-200/50 mr-auto"
                              }`}>
                              <div className="flex justify-between items-center mb-1 text-[9px] gap-2">
                                <span className={`font-bold ${isMe ? "text-purple-100" : msg.user === "System" ? "text-purple-700" : "text-gray-700"}`}>
                                  {msg.user}
                                </span>
                                <span className={isMe ? "text-purple-200" : "text-gray-400"}>{msg.timestamp}</span>
                              </div>
                              <p className={isMe ? "text-white" : "text-slate-800"}>{msg.text}</p>
                            </div>
                          );
                        })
                      )}
                      <div ref={studentChatEndRef} />
                    </div>

                    {/* Message Input form */}
                    <form onSubmit={handleSendStudentMessage} className="border-t pt-3 flex gap-2 shrink-0">
                      <input
                        type="text"
                        value={studentMessageText}
                        onChange={(e) => setStudentMessageText(e.target.value)}
                        placeholder="Ask a question..."
                        className="flex-1 border border-gray-300 rounded-xl p-2 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white text-gray-800"
                      />
                      <button
                        type="submit"
                        disabled={!studentMessageText.trim()}
                        className="bg-primary text-white hover:bg-purple-700 p-2.5 rounded-xl text-xs font-bold shrink-0 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Send size={14} />
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="sticky top-4 max-h-[calc(100vh-6rem)] overflow-y-auto pr-1 space-y-4">
              {sections.length > 0 ? (
                sections.map((section) => (
                  <SectionCardForCurriculam
                    key={section.id}
                    section={section}
                    onPlay={(content) => {
                      const isUnlocked = content.contentType === "LIVE" || unlockedContentIds.has(String(content.id));
                      if (isUnlocked) {
                        setSelected({
                          id: content.id,
                          title: content.title || "Untitled",
                          videoUrl: content.videoUrl,
                          contentType: content.contentType,
                        });
                      } else {
                        toast.warning("This lesson is locked. Complete the previous video to unlock.");
                      }
                    }}
                    activeContentId={selected?.id}
                    progressMap={progressMap}
                    unlockedContentIds={unlockedContentIds}
                    assignmentStatusMap={assignmentStatusMap}
                    onPlayAssignment={handlePlayAssignment}
                    isOfflineStudent={isOfflineStudent}
                  />
                ))
              ) : (
                <p className="text-gray-650">
                  No sections available for this course.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);
}

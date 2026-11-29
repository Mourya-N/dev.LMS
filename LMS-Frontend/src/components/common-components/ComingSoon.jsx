import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import PageHeader from "./PageHeader";
import {
  Code,
  CalendarDays,
  Settings,
  HelpCircle,
  BarChart3,
  Video,
  ClipboardList,
  Award,
  Sparkles,
  Bell,
  CheckCircle,
  Rocket
} from "lucide-react";

function ComingSoon() {
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const path = location.pathname.toLowerCase();
  
  // Custom metadata based on current sub-path
  let featureInfo = {
    title: "Coming Soon",
    subtitle: "This module is currently in active development.",
    icon: Sparkles,
    description: "Our team is working hard to bring this feature online. Stay tuned for exciting additions to your learning workspace!",
    tags: ["Core Module", "Roadmap", "Under Construction"],
    illustration: "generic"
  };

  if (path.includes("coding-lab")) {
    featureInfo = {
      title: "Coding Lab",
      subtitle: "Write, compile, and run code directly in your dashboard.",
      icon: Code,
      description: "An interactive, web-based sandboxed programming workspace. Practice challenges, complete coding assignments, run automated test suites, and get instant compiler feedback across multiple languages.",
      tags: ["Monaco Editor", "Multi-language Compiler", "Autograding Ready", "Test Runner"],
      illustration: "coding"
    };
  } else if (path.includes("calendar") || path.includes("schedule")) {
    featureInfo = {
      title: "Calendar & Schedule",
      subtitle: "Organize your study schedules and deadlines effectively.",
      icon: CalendarDays,
      description: "A centralized academic calendar view showing all your live lecture schedules, assignment deadlines, exams, and personal study timelines in monthly, weekly, and daily grids.",
      tags: ["Class Sync", "Deadline Notifications", "Interactive Planner"],
      illustration: "calendar"
    };
  } else if (path.includes("settings") || path.includes("branding")) {
    featureInfo = {
      title: "Settings & Customization",
      subtitle: "Personalize your profile settings and layout properties.",
      icon: Settings,
      description: "Configure your personal security credentials, link third-party authentications, update notification schedules, manage active sessions, and customize workspace themes.",
      tags: ["2FA Authenticator", "Customization Panel", "Session Control"],
      illustration: "settings"
    };
  } else if (path.includes("support")) {
    featureInfo = {
      title: "Help & Support",
      subtitle: "Get in touch with representatives and resolve issues.",
      icon: HelpCircle,
      description: "Reach out to technical support representatives instantly via ticket creation or chat. Browse help documents, FAQs, and step-by-step product walkthroughs.",
      tags: ["Live Helpdesk", "Knowledge base", "FAQ Index"],
      illustration: "support"
    };
  } else if (path.includes("analytics")) {
    featureInfo = {
      title: "Analytics & Performance",
      subtitle: "Track dashboard-wide progress metrics and analytics summaries.",
      icon: BarChart3,
      description: "Detailed progress charts, active study hours tracker, lesson completion speed metrics, grade logs, and target benchmarks represented dynamically with downloadable PDFs.",
      tags: ["D3 Visualization", "Excel / PDF Exports", "Goal Tracker"],
      illustration: "analytics"
    };
  } else if (path.includes("live-class")) {
    featureInfo = {
      title: "Live Classes",
      subtitle: "Stream real-time online lectures and seminars.",
      icon: Video,
      description: "Attend high-definition virtual classrooms directly from the LMS. Features integrated whiteboard, public and group chats, hand-raising queue, and automatically processed replay archives.",
      tags: ["WebRTC Meeting", "Interactive Board", "Session Recordings"],
      illustration: "live-class"
    };
  } else if (path.includes("assessments")) {
    featureInfo = {
      title: "Assessments Dashboard",
      subtitle: "Manage quizzes, assignments, and test schedules.",
      icon: ClipboardList,
      description: "Review assignment guidelines, submit file repositories, attempt short quizzes, track submission grades, and download scoring rubrics.",
      tags: ["Autograder", "Rubrics Inspector", "Assignment Uploads"],
      illustration: "assessments"
    };
  } else if (path.includes("grades")) {
    featureInfo = {
      title: "Gradebook",
      subtitle: "A detailed breakdown of all your academic assessments.",
      icon: Award,
      description: "Consolidates all course, assignment, and exam grades in one place. Track your performance history, compute GPA scores, and read direct teacher remarks.",
      tags: ["GPA Calculator", "Performance History", "Instructor Remarks"],
      illustration: "grades"
    };
  }

  const IconComponent = featureInfo.icon;

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes("@")) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubscribed(true);
      setEmail("");
    }, 800);
  };

  const renderIllustration = () => {
    switch (featureInfo.illustration) {
      case "coding":
        return (
          <div className="w-full bg-[#1E1E2E] rounded-2xl border border-gray-800 shadow-2xl p-4 font-mono text-left max-w-lg mx-auto overflow-hidden relative select-none">
            <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-[#FF5F56]"></div>
                <div className="w-3 h-3 rounded-full bg-[#FFBD2E]"></div>
                <div className="w-3 h-3 rounded-full bg-[#27C93F]"></div>
              </div>
              <div className="text-xs text-gray-500">lms-sandbox ~ index.js</div>
              <div className="w-10"></div>
            </div>
            <div className="text-xs sm:text-sm space-y-1 text-gray-300">
              <div className="text-gray-500">// Initialize Coding Lab Sandboxed IDE</div>
              <div>
                <span className="text-[#F38BA8]">const</span>{" "}
                <span className="text-[#89B4FA]">codingLab</span> ={" "}
                <span className="text-[#F9E2AF]">new</span>{" "}
                <span className="text-[#A6E3A1]">Sandbox</span>();
              </div>
              <div>
                <span className="text-[#89B4FA]">codingLab</span>.
                <span className="text-[#89DCEB]">onReady</span>(() =&gt; {"{"}
              </div>
              <div className="pl-4">
                <span className="text-[#89B4FA]">console</span>.
                <span className="text-[#89DCEB]">log</span>(
                <span className="text-[#A6E3A1]">"Coding Lab is coming soon!"</span>
                );
              </div>
              <div className="pl-4">
                <span className="text-[#89B4FA]">console</span>.
                <span className="text-[#89DCEB]">log</span>(
                <span className="text-[#A6E3A1]">"Compiling compiler backend..."</span>
                );
              </div>
              <div>{"});"}</div>
              <div className="pt-2 text-[#94E2D5] animate-pulse">
                &gt; Bootstrapping terminal output...
              </div>
            </div>
          </div>
        );
      case "calendar":
        return (
          <div className="w-full bg-white rounded-2xl border border-[#EBE8F4] shadow-xl p-5 max-w-sm mx-auto overflow-hidden relative select-none">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <span className="font-bold text-gray-800 text-sm">June 2026</span>
              <div className="flex gap-2">
                <div className="w-5 h-5 rounded bg-gray-50 flex items-center justify-center text-xs text-gray-400 border border-gray-100">
                  &lt;
                </div>
                <div className="w-5 h-5 rounded bg-gray-50 flex items-center justify-center text-xs text-gray-400 border border-gray-100">
                  &gt;
                </div>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-gray-400 mb-2">
              <div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div><div>S</div>
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-gray-600">
              <div className="p-1 text-gray-200">25</div>
              <div className="p-1 text-gray-200">26</div>
              <div className="p-1 text-gray-200">27</div>
              <div className="p-1 text-gray-200">28</div>
              <div className="p-1 text-gray-200">29</div>
              <div className="p-1 text-gray-200">30</div>
              <div className="p-1 font-bold text-primary bg-primary/5 rounded-lg">1</div>
              <div className="p-1">2</div>
              <div className="p-1">3</div>
              <div className="p-1">4</div>
              <div className="p-1">5</div>
              <div className="p-1">6</div>
              <div className="p-1">7</div>
              <div className="p-1">8</div>
              <div className="p-1 bg-primary text-white font-bold rounded-lg relative">
                9
                <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"></span>
              </div>
              <div className="p-1">10</div>
              <div className="p-1">11</div>
              <div className="p-1">12</div>
              <div className="p-1">13</div>
              <div className="p-1">14</div>
              <div className="p-1">15</div>
            </div>
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400">
              <span>Next Class: Tomorrow at 9:00 AM</span>
            </div>
          </div>
        );
      case "analytics":
        return (
          <div className="w-full bg-white rounded-2xl border border-[#EBE8F4] shadow-xl p-5 max-w-sm mx-auto overflow-hidden relative select-none">
            <div className="flex items-center justify-between mb-4">
              <span className="font-bold text-gray-800 text-sm">Weekly Progress</span>
              <span className="text-[10px] text-green-500 font-semibold bg-green-50 px-2 py-0.5 rounded-full">
                +12.4%
              </span>
            </div>
            <div className="flex items-end gap-3 h-28 justify-center pt-2">
              <div className="w-6 bg-gray-100 rounded-t h-8"></div>
              <div className="w-6 bg-gray-100 rounded-t h-16"></div>
              <div className="w-6 bg-gray-100 rounded-t h-12"></div>
              <div className="w-6 bg-violet-100 rounded-t h-20"></div>
              <div className="w-6 bg-gradient-to-t from-violet-500 to-[#9D5CFF] rounded-t h-24 relative">
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] font-bold text-primary bg-primary/5 px-1 rounded border border-primary/10">
                  86%
                </span>
              </div>
            </div>
            <div className="flex justify-between text-[9px] font-bold text-gray-400 mt-2 px-1">
              <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span>
            </div>
          </div>
        );
      default:
        return (
          <div className="w-full bg-white rounded-2xl border border-[#EBE8F4] shadow-xl p-8 max-w-sm mx-auto overflow-hidden relative flex flex-col items-center justify-center select-none">
            <div className="relative w-20 h-20 flex items-center justify-center bg-primary/5 rounded-full border border-primary/10 animate-pulse">
              <IconComponent className="w-10 h-10 text-primary" />
              <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-primary/50"></span>
              </span>
            </div>
            <div className="mt-6 flex flex-col gap-2 w-full items-center">
              <div className="h-3.5 bg-gray-100 rounded-full w-2/3"></div>
              <div className="h-2.5 bg-gray-50 rounded-full w-5/6"></div>
              <div className="h-2.5 bg-gray-50 rounded-full w-4/5"></div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="px-4 sm:px-6 md:px-8 lg:px-10 flex flex-col gap-6 w-full max-w-[1440px] mx-auto pb-10">
      <PageHeader
        title={featureInfo.title}
        subtitle={featureInfo.subtitle}
        icon={IconComponent}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mt-2">
        {/* Left Side - Details Card */}
        <div className="lg:col-span-7 bg-white border border-[#EBE8F4] rounded-3xl p-8 shadow-[0_8px_30px_rgb(157,92,255,0.02)] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-primary bg-purple-50 border border-purple-100/50">
                <Rocket size={12} className="animate-bounce" /> Under Development
              </span>
            </div>

            <h2 className="text-3xl font-bold text-gray-950 tracking-tight leading-tight">
              Creating a next-generation workspace
            </h2>
            <p className="text-gray-500 font-medium text-sm sm:text-base mt-4 leading-relaxed">
              {featureInfo.description}
            </p>

            <div className="flex flex-wrap gap-2 mt-6">
              {featureInfo.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-gray-50 border border-gray-100 text-gray-600 rounded-xl text-xs font-semibold"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Interactive Notify Form */}
          <div className="mt-8 pt-6 border-t border-gray-100">
            {subscribed ? (
              <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 text-emerald-800 p-4 rounded-2xl animate-fadeIn">
                <CheckCircle className="text-emerald-500 flex-shrink-0" size={24} />
                <div>
                  <h4 className="font-bold text-sm">You are on the list!</h4>
                  <p className="text-xs text-emerald-600 font-medium mt-0.5">
                    We will notify you immediately once this feature becomes active.
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2">
                  <Bell size={16} className="text-violet-500 animate-swing" /> Notify me when ready
                </h4>
                <p className="text-xs text-gray-400 font-medium mt-0.5 mb-3">
                  Be the first to know when we deploy this feature. No spam, ever.
                </p>
                <form onSubmit={handleSubscribe} className="flex gap-2 w-full sm:max-w-md">
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 px-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-300 focus:bg-white text-gray-800 transition-all font-medium placeholder-gray-400"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2 text-sm bg-gradient-to-r from-primary to-[var(--primary)] hover:brightness-105 active:scale-95 disabled:opacity-50 text-white font-bold rounded-xl shadow-md shadow-primary/10 cursor-pointer border-0 outline-none transition-all flex items-center justify-center min-w-[100px]"
                  >
                    {loading ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    ) : (
                      "Notify Me"
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Right Side - Visual Illustration Sandbox */}
        <div className="lg:col-span-5 bg-gradient-to-br from-violet-50/50 to-[#9D5CFF]/5 border border-[#EBE8F4] rounded-3xl p-8 shadow-[0_8px_30px_rgb(157,92,255,0.02)] flex items-center justify-center min-h-[300px]">
          {renderIllustration()}
        </div>
      </div>
    </div>
  );
}

export default ComingSoon;

import React from "react";
import CalendarCarousel from "../../components/student-components/CalendarCarousel";
import { useAuth } from "../../context/AuthContext";
import ProgressTracking from "../../components/student-components/ProgressTracking";
import fire from "../../assets/fire.png";
import vector from "../../assets/Vector.png";
import PlacementOppertunities from "../../components/student-components/PlacementOppertunities";
import AiSuggestions from "../../components/student-components/AiSuggestions";
import LeaderBoardSmall from "../../components/student-components/LeaderBoardSmall";
import ResumeBuilder from "../../components/student-components/ResumeBuilder";
import { Calendar, TrendingUp, Briefcase, Sparkles, Trophy, FileText, Flame } from "lucide-react";

function StudentDashboard() {
  const { studentAuth } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        {/* ── Welcome Banner — Gradient accent card ── */}
        <div
          className="bento-card-accent bento-animate delay-0 relative w-full overflow-hidden font-inter flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6 px-5 sm:px-7 md:px-8 py-6 md:py-8 rounded-[32px]"
        >
          {/* Decorative blobs */}
          <div className="absolute -top-10 -right-10 w-52 h-52 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{ backgroundImage: `url(${vector})`, backgroundRepeat: "no-repeat", backgroundSize: "cover", backgroundPosition: "center" }}
          />

          <div className="relative">
            <p className="text-violet-200 text-xs font-semibold uppercase tracking-widest mb-1">Welcome back 👋</p>
            <h1 className="font-bold text-white text-2xl md:text-3xl tracking-tight">
              {studentAuth?.name?.split(" ")[0] || "Student"}
            </h1>
            <p className="text-violet-200 text-sm mt-1 font-medium">Ready to continue learning today?</p>
          </div>

          <div className="relative flex items-center gap-3 bg-white/15 backdrop-blur-sm border border-white/20 rounded-2xl py-2.5 px-4 shrink-0">
            <Flame className="w-5 h-5 text-orange-300" />
            <div>
              <p className="text-[10px] text-violet-200 uppercase font-semibold tracking-wider">Daily Streak</p>
              <p className="text-white font-bold text-base leading-tight">4 days</p>
            </div>
          </div>
        </div>

        {/* ── Bento Grid ── */}
        <div className="grid grid-cols-12 gap-5">
          {/* Upcoming Classes & Events */}
          <div className="bento-animate delay-100 col-span-12 lg:col-span-7 flex flex-col">
            <h2 className="bento-section-title">
              <span className="w-7 h-7 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Calendar className="text-primary w-3.5 h-3.5" />
              </span>
              Upcoming Classes &amp; Events
            </h2>
            <CalendarCarousel />
          </div>

          {/* Progress Tracking */}
          <div className="bento-animate delay-150 col-span-12 lg:col-span-5 flex flex-col">
            <h2 className="bento-section-title">
              <span className="w-7 h-7 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <TrendingUp className="text-primary w-3.5 h-3.5" />
              </span>
              Progress Tracking
            </h2>
            <ProgressTracking />
          </div>

          {/* Placement Opportunities */}
          <div className="bento-animate delay-200 col-span-12 flex flex-col">
            <h2 className="bento-section-title">
              <span className="w-7 h-7 rounded-xl bg-amber-50 flex items-center justify-center shrink-0 border border-amber-100">
                <Briefcase className="text-amber-500 w-3.5 h-3.5" />
              </span>
              Placement Opportunities
            </h2>
            <PlacementOppertunities />
          </div>

          {/* AI Suggestions */}
          <div className="bento-animate delay-250 col-span-12 lg:col-span-7 flex flex-col">
            <h2 className="bento-section-title">
              <span className="w-7 h-7 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Sparkles className="text-primary w-3.5 h-3.5" />
              </span>
              AI Suggestions
            </h2>
            <AiSuggestions />
          </div>

          {/* Leaderboard */}
          <div className="bento-animate delay-300 col-span-12 lg:col-span-5 flex flex-col">
            <h2 className="bento-section-title">
              <span className="w-7 h-7 rounded-xl bg-amber-50 flex items-center justify-center shrink-0 border border-amber-100">
                <Trophy className="text-amber-500 w-3.5 h-3.5" />
              </span>
              Leaderboard
            </h2>
            <LeaderBoardSmall />
          </div>

          {/* Resume Builder */}
          <div className="bento-animate delay-350 col-span-12">
            <h2 className="bento-section-title">
              <span className="w-7 h-7 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0 border border-emerald-100">
                <FileText className="text-emerald-500 w-3.5 h-3.5" />
              </span>
              Resume Builder
            </h2>
            <ResumeBuilder />
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;

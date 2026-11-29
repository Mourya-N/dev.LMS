import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, Award, ShieldCheck } from "lucide-react";
import StudentLogin from "./StudentLogin";
import studentWatching from "../../assets/studentWatching 1.png";
import aiCam from "../../assets/AI_CAM 1.png";
import demoDashboard from "../../assets/demoDashboard.png";

function LoginStudent() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50/20 font-inter antialiased relative overflow-hidden">
      {/* Symmetrical dynamic background blobs for login screen */}
      <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[55vw] h-[55vw] max-w-[600px] bg-primary/8 rounded-full blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-[20%] right-1/4 translate-x-1/2 w-[45vw] h-[45vw] max-w-[500px] bg-rose-400/6 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute bottom-[10%] right-[10%] w-[35vw] h-[35vw] max-w-[400px] bg-amber-300/6 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Left Panel - Form container */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 md:px-20 lg:px-16 xl:px-24 py-12 overflow-y-auto relative bg-transparent animate-fade-in">
        {/* Circular Back Button */}
        <button
          onClick={() => navigate("/")}
          className="absolute top-8 left-8 w-12 h-12 bg-white hover:bg-slate-50 text-slate-800 rounded-full flex items-center justify-center shadow transition-all duration-300 transform hover:scale-105 active:scale-95 cursor-pointer z-10 group border border-slate-100"
          aria-label="Back"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        </button>

        <div className="max-w-md w-full mx-auto space-y-6 mt-10 lg:mt-0">
          {/* Header */}
          <div className="space-y-2 text-center">
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
              Welcome Back
            </h2>
            <p className="text-sm text-slate-550 font-semibold leading-relaxed">
              Continue your learning journey with Skyllx LMS.
            </p>
            <p className="text-xs text-slate-400 font-medium leading-relaxed">
              🚀 Access your courses, track progress, and grow your skills securely.
            </p>
          </div>

          {/* Form wrapped in Bento Card */}
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <StudentLogin />
          </div>

          {/* Footer micro-bento strip */}
          <div className="flex flex-col sm:flex-row gap-3 mt-2 w-full">
            <div className="flex-1 rounded-2xl bg-white border border-slate-200 p-3.5 flex items-center gap-2.5 shadow-sm">
              <BookOpen className="w-4 h-4 text-primary shrink-0" />
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Unlimited Courses</span>
            </div>
            <div className="flex-1 rounded-2xl bg-white border border-slate-200 p-3.5 flex items-center gap-2.5 shadow-sm">
              <Award className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Certificate Ready</span>
            </div>
            <div className="flex-1 rounded-2xl bg-white border border-slate-200 p-3.5 flex items-center gap-2.5 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Secure Access</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Bento Grid (Visible on Desktop) */}
      <div className="hidden lg:grid lg:w-1/2 grid-cols-2 gap-4 p-12 bg-transparent border-l border-slate-200/50 content-center">
        {/* Card 1: Stat/Tag */}
        <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm p-6 flex flex-col justify-between h-[230px] transition-transform duration-300 hover:scale-[1.02]">
          <div className="space-y-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary/5 text-primary border border-primary/10">
              Platform stats
            </span>
            <h3 className="text-xl font-bold text-slate-800 tracking-tight leading-snug">
              Guaranteed Education Quality
            </h3>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold text-primary">99.8%</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Satisfaction Rate</p>
            </div>
            <div className="p-3 bg-primary/5 rounded-2xl text-primary">
              <Award className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Card 2: Interactive student reading illustration */}
        <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm p-6 flex flex-col justify-between h-[230px] overflow-hidden relative transition-transform duration-300 hover:scale-[1.02] group">
          <div className="space-y-1 z-10">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100/50">
              Interactive Learning
            </span>
            <h3 className="text-lg font-bold text-slate-800 tracking-tight">
              Study Anywhere
            </h3>
          </div>
          <img
            src={studentWatching}
            alt="Student watching"
            className="absolute bottom-0 right-0 w-[55%] object-contain translate-x-2 translate-y-2 group-hover:scale-105 transition-transform duration-500"
          />
        </div>

        {/* Card 3: Screen monitoring graphic vector illustration */}
        <div className="rounded-[32px] border border-slate-200 bg-slate-900 shadow-sm p-6 flex flex-col justify-between h-[230px] overflow-hidden relative transition-transform duration-300 hover:scale-[1.02] group text-white">
          <div className="space-y-1 z-10">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white/90 border border-white/10">
              AI Proctoring
            </span>
            <h3 className="text-lg font-bold text-white tracking-tight">
              CodeWatch Safe Exam
            </h3>
          </div>
          <p className="text-xs text-white/60 max-w-[150px] leading-relaxed z-10 font-medium">
            Advanced real-time behavior tracking for smart and secure evaluations.
          </p>
          <img
            src={aiCam}
            alt="AI Camera proctoring"
            className="absolute bottom-2 right-2 w-[45%] object-contain group-hover:scale-105 transition-transform duration-500 opacity-90"
          />
        </div>

        {/* Card 4: Multi-campus management list/grid card */}
        <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm p-6 flex flex-col justify-between h-[230px] overflow-hidden relative transition-transform duration-300 hover:scale-[1.02] group">
          <div className="space-y-1 z-10">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100/50">
              Multi-Campus
            </span>
            <h3 className="text-lg font-bold text-slate-800 tracking-tight">
              Centralized Control
            </h3>
          </div>
          <img
            src={demoDashboard}
            alt="Dashboard"
            className="absolute bottom-0 left-6 w-[90%] object-contain translate-y-6 rounded-t-xl shadow-md group-hover:translate-y-4 transition-transform duration-500 border border-slate-100"
          />
        </div>
      </div>
    </div>
  );
}

export default LoginStudent;

import React, { useState } from "react";
import Login from "../components/Login-Form/Login";
import loginImage from "../assets/loginbg.jpg";
import back from "../assets/backbutton.png";
import StudentLogin from "../components/Login-Form/StudentLogin";
import { useNavigate } from "react-router-dom";
import { BookOpen, Users, Award, TrendingUp, ShieldCheck, Zap } from "lucide-react";

function LoginPage() {
  const navigate = useNavigate();
  const [loginType, setLoginType] = useState("USER");

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50/60 font-inter">

      {/* ── LEFT — Bento Brand Panel ── */}
      <div
        className="hidden lg:flex flex-col relative lg:w-1/2 min-h-screen overflow-hidden"
        style={{
          backgroundImage: `url(${loginImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/60 to-slate-900/80" />

        {/* Back button */}
        <div className="relative z-10 p-8">
          <img
            className="w-9 h-9 cursor-pointer hover:scale-105 transition-transform"
            src={back}
            alt="Go Back"
            onClick={() => navigate("/")}
          />
        </div>

        {/* Center content */}
        <div className="relative z-10 flex-1 flex flex-col justify-center px-16 pb-12">
          <p className="text-primary text-[10px] font-bold uppercase tracking-[0.2em] mb-4">Skyllx LMS Platform</p>
          <h1 className="text-4xl font-bold text-white leading-tight mb-4 tracking-tight">
            Manage. Teach.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-indigo-200">
              Inspire Growth.
            </span>
          </h1>
          <p className="text-white/60 text-sm font-semibold leading-relaxed mb-10 max-w-sm">
            Your complete Learning Management System for courses, students, certificates, and beyond.
          </p>

          {/* BENTO STAT WIDGETS */}
          <div className="grid grid-cols-2 gap-4 max-w-md">
            {/* Wide accent widget */}
            <div className="col-span-2 rounded-[32px] p-5 border border-white/15 bg-white/10 backdrop-blur-md flex items-center gap-4 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0 border border-primary/20">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-white/50 text-[10px] font-bold uppercase tracking-wider">Total Enrollments</p>
                <p className="text-white text-2xl font-bold">12,400+</p>
              </div>
            </div>

            {/* Narrow widget 1 */}
            <div className="rounded-[32px] p-5 border border-white/10 bg-white/5 backdrop-blur-md shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center mb-3">
                <Users className="w-4 h-4 text-blue-200" />
              </div>
              <p className="text-white/50 text-[10px] font-bold uppercase tracking-wider mb-1">Students</p>
              <p className="text-white text-xl font-bold">8.2K</p>
            </div>

            {/* Narrow widget 2 */}
            <div className="rounded-[32px] p-5 border border-white/10 bg-white/5 backdrop-blur-md shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center mb-3">
                <Award className="w-4 h-4 text-emerald-200" />
              </div>
              <p className="text-white/50 text-[10px] font-bold uppercase tracking-wider mb-1">Certs Issued</p>
              <p className="text-white text-xl font-bold">3.5K</p>
            </div>

            {/* Wide secondary widget */}
            <div className="col-span-2 rounded-[32px] p-4 border border-white/10 bg-white/5 backdrop-blur-md flex items-center gap-3 shadow-sm">
              <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
              <p className="text-white/70 text-xs font-semibold">
                Enterprise-grade security with role-based access control
              </p>
            </div>
          </div>
        </div>

        {/* Bottom brand tag */}
        <div className="relative z-10 px-16 py-6 flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary" />
          <span className="text-white/40 text-xs font-semibold tracking-wide">Powered by Skyllx</span>
        </div>
      </div>

      {/* ── RIGHT — Form Panel ── */}
      <div className="w-full lg:w-1/2 flex flex-col gap-6 justify-center px-8 sm:px-16 md:px-20 lg:px-14 xl:px-20 py-12 min-h-screen lg:min-h-0 relative">
        
        {/* Mobile back */}
        <div className="lg:hidden mb-2">
          <img
            className="w-9 h-9 cursor-pointer hover:scale-105 transition-transform"
            src={back}
            alt="Go Back"
            onClick={() => navigate("/")}
          />
        </div>

        {/* Welcome copy */}
        <div className="mb-2">
          <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Welcome Back</h2>
          <p className="text-sm text-slate-500 font-semibold mt-1">
            Continue your learning journey with Skyllx LMS.
          </p>
        </div>

        {/* Login type switcher — Bento pill */}
        <div className="flex gap-1.5 p-1.5 bg-white rounded-2xl border border-slate-200 w-full max-w-sm mb-2 shadow-sm">
          <button
            onClick={() => setLoginType("USER")}
            className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              loginType === "USER" ? "bg-primary text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Student
          </button>
          <button
            onClick={() => setLoginType("ADMIN")}
            className={`flex-1 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              loginType === "ADMIN" ? "bg-primary text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Admin
          </button>
        </div>

        {/* Form bento card */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 max-w-lg w-full shadow-sm">
          {loginType === "ADMIN" ? <Login /> : <StudentLogin />}
        </div>

        {/* Footer micro-bento strip */}
        <div className="flex flex-col sm:flex-row gap-3 mt-2 max-w-lg w-full">
          <div className="flex-1 rounded-2xl bg-white border border-slate-200 p-3.5 flex items-center gap-2.5 shadow-sm">
            <BookOpen className="w-4 h-4 text-primary shrink-0" />
            <span className="text-[10px] text-slate-555 font-bold uppercase tracking-wider">Unlimited Courses</span>
          </div>
          <div className="flex-1 rounded-2xl bg-white border border-slate-200 p-3.5 flex items-center gap-2.5 shadow-sm">
            <Award className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="text-[10px] text-slate-555 font-bold uppercase tracking-wider">Certificate Ready</span>
          </div>
          <div className="flex-1 rounded-2xl bg-white border border-slate-200 p-3.5 flex items-center gap-2.5 shadow-sm">
            <ShieldCheck className="w-4 h-4 text-blue-500 shrink-0" />
            <span className="text-[10px] text-slate-555 font-bold uppercase tracking-wider">Secure Access</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;

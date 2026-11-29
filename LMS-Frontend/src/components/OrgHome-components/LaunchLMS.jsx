import React from "react";
import { ArrowRight, Calendar, Download, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";

function LaunchLMS() {
  const navigate = useNavigate();

  return (
    <section className="px-6 py-12 sm:px-12 lg:px-20 bg-transparent font-inter">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-[32px] border border-slate-200 bg-white p-8 sm:p-12 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100/50 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Fast Deployment</span>
            </div>
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
              Launch Your Organization LMS in Days, Not Months
            </h2>
            <p className="text-slate-655 text-sm sm:text-base leading-relaxed font-medium">
              Get a fully branded, cloud-based LMS with zero tech effort. We handle setup, onboarding, and support so you can focus on delivering great education.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
            <button
              onClick={() => navigate("/demo")}
              className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/95 text-white font-bold rounded-2xl px-6 py-3.5 shadow-sm active:scale-95 transition-all duration-200 cursor-pointer text-sm"
            >
              <Calendar className="w-4 h-4" />
              Book a Free Demo
            </button>
            <button
              onClick={() => navigate("/signup")}
              className="inline-flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-2xl px-6 py-3.5 shadow-sm active:scale-95 transition-all duration-200 cursor-pointer text-sm"
            >
              Register Organization
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LaunchLMS;

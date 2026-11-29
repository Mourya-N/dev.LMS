import React from "react";
import ImageCarouselSwiper from "./ImageCarouselSwiper";
import { ArrowRight, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";

function HomeHeroR() {
  const navigate = useNavigate();

  return (
    <div className="w-full bg-transparent relative overflow-hidden font-inter pt-10">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between px-6 md:px-12 lg:px-16 py-20 lg:py-24">
        
        {/* Left Section */}
        <div className="w-full lg:w-[48%] text-center lg:text-left mt-10 lg:mt-0 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/5 text-primary border border-primary/10 text-xs font-semibold">
            <span>Skyllx LMS for Organizations</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-800 leading-tight tracking-tight">
            Your LMS. Powered by AI.{" "}
            <span className="text-primary bg-clip-text">Branded for You.</span>
          </h1>
          <p className="text-slate-655 text-sm sm:text-base md:text-lg leading-relaxed font-medium">
            Launch your own white-labeled learning management system with AI mock interviews, auto-evaluations, and coding labs — all with zero tech effort.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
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
              Get Early Access
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Section (Carousel) */}
        <div className="w-full mt-12 lg:mt-0 lg:w-[48%] relative">
          <div className="absolute inset-0 bg-primary/5 rounded-[40px] transform rotate-2 scale-102 blur-sm pointer-events-none"></div>
          <div className="relative bg-white rounded-[32px] border border-slate-200 shadow-sm p-4 overflow-hidden">
            <ImageCarouselSwiper />
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomeHeroR;

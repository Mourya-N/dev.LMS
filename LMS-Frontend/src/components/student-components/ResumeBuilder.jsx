import React from "react";
import { Link } from "react-router-dom";
import resume from "../../assets/resume-builder-img.svg";
import vector from "../../assets/Vector.png";
import { ArrowRight, Sparkles } from "lucide-react";

function ResumeBuilder() {
  return (
    <div
      className="w-full my-6 font-inter rounded-[32px] border border-transparent bg-gradient-to-r from-primary via-[#8F47FF] to-[#7E30FF] text-white shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group"
      style={{
        backgroundImage: `linear-gradient(to right, rgba(157, 92, 255, 0.9), rgba(126, 48, 255, 0.95)), url(${vector})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center px-6 sm:px-8 py-6 md:py-8">
        <div className="lg:col-span-7 flex flex-col justify-center items-start space-y-4">
          <div className="inline-flex items-center gap-1.5 bg-white/20 text-white font-semibold px-3 py-1 rounded-full text-xs uppercase tracking-wider backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 fill-white/10" /> AI Resume Creator
          </div>
          <h1 className="font-bold text-xl sm:text-2xl tracking-tight leading-snug">
            Craft a Standout Resume
          </h1>
          <p className="text-white/90 text-sm sm:text-base max-w-xl leading-relaxed">
            Build a polished, employer-ready resume in minutes. Customize sections, follow guided tips, download a professional PDF, and get hired.
          </p>
          <Link to="/student/resume-builder">
            <button className="bg-white text-primary hover:bg-white/95 font-semibold px-6 sm:px-8 py-2.5 rounded-xl text-xs sm:text-sm cursor-pointer shadow-sm hover:shadow transition-all duration-300 flex items-center gap-2 group/btn">
              Build My Resume
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
            </button>
          </Link>
        </div>
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <img 
            className="h-36 sm:h-44 lg:h-[180px] object-contain transform group-hover:scale-105 transition-transform duration-500 ease-out filter drop-shadow-sm" 
            src={resume} 
            alt="Resume Builder" 
          />
        </div>
      </div>
    </div>
  );
}

export default ResumeBuilder;

import React, { useState } from "react";
import { motion } from "framer-motion";
import icon1 from "../../assets/icon1.svg";
import icon2 from "../../assets/icon2.svg";
import icon3 from "../../assets/icon3.svg";
import icon4 from "../../assets/icon4.svg";
import icon5 from "../../assets/icon5.svg";
import icon6 from "../../assets/icon6.svg";
import { useNavigate } from "react-router-dom";

function HomeHero() {
  const navigate = useNavigate();

  const iconData = [
    {
      src: icon1, // Student reading in library (large)
      className: "absolute top-[68%] left-[45%] w-[140px] h-[140px] drop-shadow-2xl",
      delay: 0,
      duration: 6.2,
    },
    {
      src: icon3, // Three students (medium-large)
      className: "absolute top-[10%] left-[8%] w-[130px] h-[130px] drop-shadow-2xl",
      delay: 0.4,
      duration: 5.0,
    },
    {
      src: icon5, // Developers looking at screen (medium-large)
      className: "absolute top-[10%] left-[76%] w-[130px] h-[130px] drop-shadow-2xl",
      delay: 0.8,
      duration: 7.0,
    },
    {
      src: icon2, // Code lines on laptop (medium)
      className: "absolute top-[48%] left-[18%] w-[110px] h-[110px] drop-shadow-2xl",
      delay: 0.2,
      duration: 5.5,
    },
    {
      src: icon6, // Group jumping (medium)
      className: "absolute top-[52%] left-[76%] w-[110px] h-[110px] drop-shadow-2xl",
      delay: 1.0,
      duration: 6.7,
    },
    {
      src: icon4, // Cafe laptop (medium-small)
      className: "absolute top-[25%] left-[45%] w-[100px] h-[100px] drop-shadow-2xl",
      delay: 0.6,
      duration: 7.8,
    },
  ];

  function Icon({ src, className, delay, duration }) {
    return (
      <motion.img
        src={src}
        alt="icon"
        animate={{
          y: [0, -15, 0], // up-down motion
        }}
        transition={{
          delay,
          duration,
          repeat: Infinity,
          repeatType: "mirror", // smooth up and down reversing
          ease: "easeInOut",
        }}
        className={className}
      />
    );
  }

  const [isVisible, setIsVisible] = useState(true);

  return (
    <section
      className="w-full pt-[100px] pb-12 lg:pt-[120px] lg:pb-16 px-6 md:px-12 lg:px-20 relative flex items-center justify-center overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #ffffff 40%, #e9d5ff 100%)",
        minHeight: "100vh",
      }}
    >
      <div className="max-w-[1440px] mx-auto w-full flex flex-col lg:flex-row-reverse items-center justify-between z-10 relative">
        
        {/* Floating Animated Icons (Circular Image SVGs) */}
        <div
          className={`hidden lg:block w-full relative lg:w-[48%] h-[550px] lg:h-[600px] xl:h-[650px] transform transition-all duration-1000 ease-out ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"
          }`}
        >
          {iconData.map((icon, index) => (
            <Icon
              key={index}
              src={icon.src}
              className={icon.className}
              delay={icon.delay}
              duration={icon.duration}
            />
          ))}
        </div>

        {/* Text Content */}
        <div className="w-full lg:w-[52%] py-12 lg:py-8 text-left">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[56px] font-bold text-slate-800 leading-tight tracking-tight font-serif">
            Empowering Organizations and Students to{" "}
            <span className="text-[#8b5cf6] font-serif">Learn</span>, Grow, and Lead
          </h1>
          <p className="text-base md:text-lg mt-6 text-slate-600 max-w-2xl leading-relaxed font-medium">
            One Platform. Unlimited Possibilities.Designed for students, educators, and institutions.From AI mock interviews to real-time analytics — everything you need to learn, teach, and succeed is here.
          </p>

          {/* Stats Section in Bento Cards */}
          <div className="flex flex-wrap gap-4 sm:gap-6 mt-10 lg:mt-14">
            <div className="w-[45%] sm:w-[28%] rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-default">
              <div className="text-3xl font-bold text-[#8b5cf6]">
                10K
              </div>
              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-1">
                Active Students
              </div>
            </div>
            <div className="w-[45%] sm:w-[28%] rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-default">
              <div className="text-3xl font-bold text-[#8b5cf6]">
                500+
              </div>
              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-1">
                Courses
              </div>
            </div>
            <div className="w-[45%] sm:w-[28%] rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 cursor-default">
              <div className="text-3xl font-bold text-[#ec4899]">
                95%
              </div>
              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-1">
                Success Rate
              </div>
            </div>
          </div>

          {/* Call to Actions */}
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mt-12 items-stretch sm:items-center">
            <button
              onClick={() => navigate("/signup")}
              className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white rounded-full px-8 py-3.5 font-bold shadow-sm active:scale-95 transition-all duration-200 cursor-pointer text-sm text-center"
            >
              Begin Your Learning Journey →
            </button>
            <button
              onClick={() => navigate("/orghome")}
              className="border border-slate-300 bg-white/20 backdrop-blur-sm hover:bg-slate-50/50 text-slate-800 rounded-full px-8 py-3.5 font-bold active:scale-95 transition-all duration-200 cursor-pointer text-sm text-center shadow-sm"
            >
              I’m an Organization
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeHero;

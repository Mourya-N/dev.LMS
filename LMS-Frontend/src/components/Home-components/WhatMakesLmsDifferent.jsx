import React from "react";
import img1 from "../../assets/AIINTERVIEW 1.png";
import img2 from "../../assets/CodeWatch 1.png";
import img3 from "../../assets/studentWatching 1.png";
import img4 from "../../assets/AI_CAM 1.png";

const WhatMakesLmsDifferent = () => {
  const arr = [
    {
      img: img1,
      title: "AI Mock Interviews",
      des: "Prepare for job interviews with AI-simulated questions and instant feedback to sharpen your skills and boost confidence.",
    },
    {
      img: img2,
      title: "Code As You Watch",
      des: "Practice coding in real-time as you watch your course content — no need to switch tabs or tools. Learn and apply instantly.",
    },
    {
      img: img3,
      title: "Top-Tier Educators",
      des: "Access a curated selection of courses from leading educators and institutions across the globe — all in one place.",
    },
    {
      img: img4,
      title: "AI-Powered Proctoring",
      des: "Take exams confidently with our facial recognition, screen tracking, and AI-driven anti-cheating tools.",
    },
  ];

  return (
    <section className="bg-transparent px-6 lg:px-20 py-24 border-t border-slate-200/50 font-inter">
      <div className="text-center mx-auto max-w-7xl">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4 tracking-tight">
          What Makes LMS Different?
        </h2>
        <p className="text-slate-655 mb-16 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed font-medium">
          Explore the powerful tools and smart features that set LMS apart in preparing you for real-world success.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 max-w-7xl mx-auto">
        {arr.map((item, index) => (
          <div
            key={index}
            className="flex flex-col items-center bg-white border border-slate-200 p-8 rounded-[32px] shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 group cursor-default text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/5 border border-primary/10 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform duration-300">
              <img
                src={item.img}
                alt={`feature-${index}`}
                className="w-10 h-10 object-contain"
              />
            </div>
            <h3 className="text-base font-bold text-slate-800 mb-2">{item.title}</h3>
            <p className="text-xs sm:text-sm text-slate-655 leading-relaxed font-medium">
              {item.des}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default WhatMakesLmsDifferent;

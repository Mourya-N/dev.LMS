import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const features = [
  {
    title: "AI Content Generator",
    description:
      "Create quizzes, notes, and assignments instantly with curriculum-aligned AI suggestions.",
  },
  {
    title: "MAANG Test Papers",
    description:
      "Access real placement papers from top recruiters like Infosys, Google, and TCS.",
  },
  {
    title: "60+ Language Coding Lab",
    description:
      "Practice programming across multiple languages natively in the browser with inline tests.",
  },
  {
    title: "Smart Dashboard",
    description:
      "Track student progress, generate reports, and monitor activity in real-time.",
  },
  {
    title: "Custom Assignments",
    description:
      "Easily create custom assignments and quizzes tailored to student needs.",
  },
  {
    title: "Live Classes Integration",
    description:
      "Seamlessly schedule and conduct live classes via Zoom, Google Meet, or in-app video.",
  },
];

function EverythingYouNeed() {
  const [showAll, setShowAll] = useState(false);
  const visibleFeatures = showAll ? features : features.slice(0, 4);

  return (
    <section className="py-20 px-6 sm:px-12 lg:px-20 bg-transparent font-inter">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">
            Everything You Need to Teach, Track & Transform
          </h2>
          <p className="text-slate-500 text-sm sm:text-base font-semibold">
            An all-in-one suite designed to give educators complete command over resources and learning paths.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {visibleFeatures.map((feature, index) => (
            <div
              key={index}
              className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-default"
            >
              <div className="space-y-3">
                <h3 className="text-lg font-bold text-slate-800">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-655 leading-relaxed font-medium">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 text-center">
          <button
            onClick={() => setShowAll(!showAll)}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/95 text-white font-bold rounded-2xl px-6 py-3 shadow-sm active:scale-95 transition-all duration-200 cursor-pointer text-sm"
          >
            {showAll ? (
              <>
                See Less
                <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                See More Features
                <ChevronDown className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

export default EverythingYouNeed;

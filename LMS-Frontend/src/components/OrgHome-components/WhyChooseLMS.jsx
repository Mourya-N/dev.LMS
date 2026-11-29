import React from "react";
import { FileText, Bot, QrCode, BarChart } from "lucide-react";

const features = [
  {
    title: "AI Interview Prep",
    description:
      "Simulate job interviews with AI-driven questions and instant feedback for placement readiness.",
    icon: <FileText className="w-6 h-6 text-primary" />,
  },
  {
    title: "AI-Proctored Exams",
    description:
      "Conduct secure online exams using facial recognition, screen tracking, and anti-cheating algorithms.",
    icon: <Bot className="w-6 h-6 text-indigo-500" />,
  },
  {
    title: "AI-Evaluated Submissions",
    description:
      "Automatically grade assignments, code, and written answers using intelligent evaluation models.",
    icon: <QrCode className="w-6 h-6 text-emerald-500" />,
  },
  {
    title: "Smart Student Analytics",
    description:
      "Track engagement, predict dropouts, and identify learning gaps through AI-powered insights.",
    icon: <BarChart className="w-6 h-6 text-blue-500" />,
  },
];

function WhyChooseLMS() {
  return (
    <section className="py-20 px-6 sm:px-12 lg:px-20 bg-transparent font-inter">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">
            Why Choose Our LMS?
          </h2>
          <p className="text-slate-500 text-sm sm:text-base font-semibold">
            Powering institutions with state-of-the-art educational tech and smart evaluations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center space-y-4 cursor-default"
            >
              <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center shadow-sm">
                {feature.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-800">
                {feature.title}
              </h3>
              <p className="text-sm text-slate-655 leading-relaxed font-medium">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseLMS;

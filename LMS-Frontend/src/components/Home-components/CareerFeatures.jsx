import React from "react";
import { Bot, Target, BadgeCheck } from "lucide-react";

const features = [
  {
    icon: <Target className="w-8 h-8 text-primary" />,
    title: "Learn the Skills That Matter",
    description:
      "Start strong with a curated set of beginner-friendly and job-focused courses in AI, tech, business, and more — built to help you grow with confidence.",
  },
  {
    icon: <BadgeCheck className="w-8 h-8 text-emerald-500" />,
    title: "Earn Certificates That Count",
    description:
      "Complete each course and earn industry-recognized certificates — a smart way to invest in your future and show proof of your skills.",
  },
  {
    icon: <Bot className="w-8 h-8 text-indigo-500" />,
    title: "Smarter Learning with AI Support",
    description:
      "With our AI-powered assistant, you’ll never feel stuck — get instant help, stay on track, and make every minute of learning count.",
  },
];

function CareerFeatures() {
  return (
    <section className="bg-transparent py-16 px-6 md:px-12 lg:px-20 font-inter">
      <div className="max-w-7xl mx-auto space-y-12">
        <h2 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight text-center">
          Invest in Your Career from Day One
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center space-y-4 cursor-default"
            >
              <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center shadow-sm">
                {feature.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-800">{feature.title}</h3>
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

export default CareerFeatures;

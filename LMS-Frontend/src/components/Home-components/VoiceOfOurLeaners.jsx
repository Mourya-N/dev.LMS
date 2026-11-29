import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";

// Testimonials Data
const testimonials = [
  {
    quote:
      "The AI-powered mock interviews and coding labs helped me overcome my fear of real interviews. I now feel way more confident and prepared.",
    name: "Priya Sharma, Final Year Student",
    role: "ABC Institute of Technology",
    image: "https://i.pravatar.cc/100?img=1",
  },
  {
    quote:
      "This platform helped our teachers deliver more personalized learning. The AI-powered labs are intuitive and effective.",
    name: "Sara Lee, Director",
    role: "Bright Minds Academy",
    image: "https://i.pravatar.cc/100?img=7",
  },
  {
    quote:
      "Students are loving the interactive assessments. It gives them a real-world feel even before they graduate.",
    name: "Michael Chan, Principal",
    role: "NextGen High School",
    image: "https://i.pravatar.cc/100?img=12",
  },
  {
    quote:
      "As a placement coordinator, I’ve seen a noticeable increase in student confidence and clarity after using LMS's interview simulator.",
    name: "Rakesh Menon, Placement Officer",
    role: "VIT Chennai",
    image: "https://i.pravatar.cc/100?img=11",
  },
  {
    quote:
      "The seamless coding environment is perfect for live problem-solving sessions during our classes. It saves so much setup time.",
    name: "Neha Gupta, Instructor",
    role: "CodeRise Academy",
    image: "https://i.pravatar.cc/100?img=5",
  },
  {
    quote:
      "I loved how easy it was to record and submit my answers. The AI feedback felt like a real mentor guiding me.",
    name: "Aman Raj, Computer Science Student",
    role: "KIIT University",
    image: "https://i.pravatar.cc/100?img=8",
  },
  {
    quote:
      "The built-in analytics tools have helped us identify at-risk students and offer timely support.",
    name: "Janet Moore, Academic Advisor",
    role: "Riverdale College",
    image: "https://i.pravatar.cc/100?img=17",
  },
  {
    quote:
      "Our students are completing more mock tests than ever before, and they genuinely enjoy the process!",
    name: "Farhan Ali, HOD - CS",
    role: "TechBridge Institute",
    image: "https://i.pravatar.cc/100?img=33",
  },
];

function VoiceOfOurLeaners() {
  const [index, setIndex] = useState(0);
  const next = () => setIndex((prev) => (prev + 1) % testimonials.length);
  const prev = () =>
    setIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  const testimonial = testimonials[index];

  return (
    <section className="bg-transparent py-20 px-6 md:px-12 lg:px-20 font-inter relative overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">
            Voices of Our Learners
          </h2>
          <p className="text-slate-655 text-sm sm:text-base leading-relaxed font-medium">
            🎓 Real stories from students and coordinators who leveled up with LMS — confidence, skills, and success, all in one platform.
          </p>
        </div>

        {/* Bento Card Testimonial Container */}
        <div className="max-w-4xl mx-auto relative rounded-[32px] border border-slate-200 bg-white p-8 sm:p-12 md:p-16 shadow-sm overflow-hidden">
          {/* Subtle Background Icon */}
          <Quote className="absolute right-8 top-8 w-24 h-24 text-slate-100 opacity-40 select-none pointer-events-none" />

          <div className="relative z-10 min-h-[220px] flex flex-col justify-between items-center text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col items-center space-y-8 w-full"
              >
                <blockquote className="text-lg sm:text-xl md:text-2xl text-slate-700 leading-relaxed font-semibold italic max-w-3xl">
                  “{testimonial.quote}”
                </blockquote>

                <div className="flex flex-col items-center space-y-3">
                  <div className="w-14 h-14 rounded-full border border-primary/20 p-0.5 shadow-sm">
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <div>
                    <p className="text-sm sm:text-base font-bold text-slate-800">
                      {testimonial.name}
                    </p>
                    <p className="text-xs text-slate-500 font-semibold mt-0.5">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation Overlay Buttons */}
          <div className="absolute top-1/2 -translate-y-1/2 left-4 right-4 flex justify-between pointer-events-none">
            <button
              onClick={prev}
              className="w-10 h-10 rounded-full bg-white hover:bg-slate-50 border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-primary transition-all pointer-events-auto transform active:scale-95 cursor-pointer"
              aria-label="Previous Testimonial"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={next}
              className="w-10 h-10 rounded-full bg-white hover:bg-slate-50 border border-slate-200 shadow-sm flex items-center justify-center text-slate-600 hover:text-primary transition-all pointer-events-auto transform active:scale-95 cursor-pointer"
              aria-label="Next Testimonial"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Dots Indicators */}
        <div className="flex justify-center items-center gap-1.5 pt-4">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                i === index ? "bg-primary w-6" : "bg-slate-200 w-2.5"
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default VoiceOfOurLeaners;

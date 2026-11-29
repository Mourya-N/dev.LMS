import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";

const testimonials = [
  {
    quote:
      "The automated mock interviews and coding labs have been a game changer. Our students are more confident, engaged, and industry-ready.",
    name: "David John, Founder",
    role: "ABC Training Institute",
    image: "https://i.pravatar.cc/100?img=11",
  },
  {
    quote:
      "This platform helped our teachers deliver more personalized learning. The AI-powered labs are intuitive and effective.",
    name: "Sara Lee, Director",
    role: "Bright Minds Academy",
    image: "https://i.pravatar.cc/100?img=10",
  },
  {
    quote:
      "Students are loving the interactive assessments. It gives them a real-world feel even before they graduate.",
    name: "Michael Chan, Principal",
    role: "NextGen High School",
    image: "https://i.pravatar.cc/100?img=5",
  },
  {
    quote:
      "LMS has streamlined our exam process while keeping integrity at the core. The AI proctoring is top-notch!",
    name: "Priya Nair, Academic Dean",
    role: "FutureSkills University",
    image: "https://i.pravatar.cc/100?img=16",
  },
  {
    quote:
      "The seamless integration of learning content and coding labs has significantly improved student retention in our programs.",
    name: "Arjun Patel, Program Coordinator",
    role: "CodeCraft Institute",
    image: "https://i.pravatar.cc/100?img=12",
  },
  {
    quote:
      "With LMS, we’ve finally been able to give our remote learners a truly engaging, interactive classroom experience.",
    name: "David Gomez, Head of eLearning",
    role: "Open Horizons College",
    image: "https://i.pravatar.cc/100?img=17",
  },
  {
    quote:
      "The platform’s analytics help us track each student’s progress closely and intervene just at the right time.",
    name: "Rahul Mehta, Administrator",
    role: "SkillBridge Academy",
    image: "https://i.pravatar.cc/100?img=7",
  },
  {
    quote:
      "We saw a 30% improvement in placement rates after integrating LMS’s AI interview prep tools.",
    name: "Emily Chen, Career Coach",
    role: "LaunchPad Learning",
    image: "https://i.pravatar.cc/100?img=8",
  },
];

function EducatorsSaying() {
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
            From the LMS Community
          </h2>
          <p className="text-slate-655 text-sm sm:text-base leading-relaxed font-medium">
            ❤️ Trusted by thousands — see what educators and organizations have to say about Skyllx LMS.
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

export default EducatorsSaying;

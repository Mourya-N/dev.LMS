import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What kind of courses are available on this platform?",
    answer:
      "We offer handpicked, industry-relevant courses created and uploaded by our own team of experts. Topics include AI, business, technology, and career development — all designed to help you become job-ready.",
  },
  {
    question: "Can I upload my own courses or content?",
    answer:
      "Yes, organizations can fully configure their workspace, create courses, upload content, design quizzes, and generate customized certificates.",
  },
  {
    question: "Is the course content the same for all users globally?",
    answer:
      "No, course access depends on the specific tracks your organization enrolls you in, plus any public courses made available on the platform.",
  },
  {
    question: "Are the courses beginner-friendly?",
    answer:
      "Yes, our curriculum offers beginner paths that require no prior technical knowledge, building up to advanced engineering courses step-by-step.",
  },
  {
    question: "Will I get a certificate after completing a course?",
    answer:
      "Absolutely! Once you successfully complete all lessons, coding tasks, and quizzes in a course, a secure digital certificate will be instantly generated for you.",
  },
];

function HomeFaqSection() {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFAQ = (index) => {
    setActiveIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section className="px-6 py-20 bg-transparent font-inter">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-500 text-sm md:text-base max-w-2xl mx-auto font-semibold">
            Have questions? We’ve got answers to help you navigate Skyllx LMS.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = activeIndex === index;
            return (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full text-left px-6 py-5 flex justify-between items-center gap-4 hover:bg-slate-50/50 transition-colors cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-bold text-slate-800">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-500 transition-transform duration-300 shrink-0 ${
                      isOpen ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="answer"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                    >
                      <div className="px-6 pb-5 pt-1 text-sm text-slate-655 font-medium leading-relaxed border-t border-slate-100/80">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HomeFaqSection;

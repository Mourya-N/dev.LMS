import React, { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Autoplay } from "swiper/modules";
import { motion, AnimatePresence } from "framer-motion";
import "swiper/css";
import "swiper/css/pagination";

import bg1 from "../../assets/ai-image4.jpg";
import bg2 from "../../assets/ai-image1.jpg";
import bg3 from "../../assets/homebg.jpg";

const images = [bg1, bg2, bg3];
const infoCards = [
  {
    heading: "Track, manage, grow all from one place.",
    paragraph:
      "Our LMS dashboard helps you monitor student progress across courses in real-time, manage users, content, and assignments with ease, and generate detailed analytics.",
  },
  {
    heading: "Deliver personalized experiences using AI.",
    paragraph:
      "Use AI-driven recommendations to tailor content for each student. Empower learners with custom paths, quizzes, and instant feedback that adapts as they grow.",
  },
  {
    heading: "Automate from enrollments using AI.",
    paragraph:
      "Free up your admin time by automating repetitive tasks. Set workflows for enrollments, certification, reminders, and performance tracking with zero manual effort.",
  },
];

function ImageCarouselSwiper() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="relative w-full font-inter">
      <Swiper
        modules={[Pagination, Autoplay]}
        pagination={{ clickable: true }}
        autoplay={{ delay: 4000 }}
        loop={true}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        className="rounded-2xl overflow-hidden shadow-sm"
      >
        {images.map((img, index) => (
          <SwiperSlide key={index}>
            <img
              src={img}
              alt={`Slide ${index}`}
              className="w-full h-64 sm:h-80 md:h-96 lg:h-72 object-cover"
            />
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Floating Card (positioned layered on top) */}
      <div className="mt-4 md:mt-0 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-md w-full sm:w-[90%] mx-auto md:absolute md:transform md:-translate-x-1/2 md:left-1/3 md:bottom-6 md:w-[60%] lg:w-[55%] md:z-10">
        <AnimatePresence mode="wait">
          <motion.h3
            key={`heading-${activeIndex}`}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.3 }}
            className="font-bold text-slate-800 mb-1.5 text-sm sm:text-base leading-snug"
          >
            {infoCards[activeIndex]?.heading}
          </motion.h3>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.p
            key={`para-${activeIndex}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="text-slate-655 font-medium text-xs mb-3 leading-relaxed"
          >
            {infoCards[activeIndex]?.paragraph}
          </motion.p>
        </AnimatePresence>

        <button className="bg-primary hover:bg-primary/95 text-white font-bold text-xs px-4 py-2 rounded-xl active:scale-95 transition duration-200 cursor-pointer shadow-sm">
          View Plan
        </button>
      </div>
    </div>
  );
}

export default ImageCarouselSwiper;

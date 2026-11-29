import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function ProgressCard({ progress, course, courseId }) {
  const navigate = useNavigate();
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    const duration = 600; // in milliseconds
    const startTime = performance.now();

    const animate = (time) => {
      const elapsed = time - startTime;
      const newProgress = Math.min((elapsed / duration) * progress, progress);
      setAnimatedProgress(Math.floor(newProgress));

      if (newProgress < progress) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [progress]);

  return (
    <div className="w-full rounded-2xl text-xxs px-4 py-3 border border-slate-200 bg-slate-50/50 hover:bg-primary/5 hover:border-primary/20 transition-all duration-300 flex flex-col gap-2">
      <div className="flex justify-between items-center">
        <h2 className="text-xs font-bold text-gray-800 line-clamp-1">
          {course}
        </h2>
        <button
          onClick={() => courseId && navigate(`/student/courses/${courseId}/curriculam`)}
          className="px-3 py-1 text-xxs font-semibold text-primary border border-primary/20 bg-white hover:bg-primary hover:text-white rounded-xl transition-all duration-200 cursor-pointer shadow-sm"
        >
          Resume
        </button>
      </div>

      <div className="flex flex-col gap-1 mt-1">
        <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-[#BD8CFF] rounded-full transition-all duration-500 ease-out"
            style={{ width: `${animatedProgress}%` }}
          ></div>
        </div>
        <div className="flex justify-between items-center text-[10px] text-gray-500 font-medium px-0.5">
          <span>Progress</span>
          <span className="text-primary font-semibold">{animatedProgress}% Complete</span>
        </div>
      </div>
    </div>
  );
}

export default ProgressCard;

import React, { useEffect, useState } from 'react';
import {
  CircularProgressbarWithChildren,
  buildStyles,
} from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

function CircularProgressBar({ percentage }) {
  const validPercentage = isNaN(percentage) ? 0 : Math.max(0, Math.min(100, percentage));
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 600; // 0.6 seconds
    const startTime = performance.now();

    function animate(time) {
      const elapsed = time - startTime;
      const progressValue = Math.min((elapsed / duration) * validPercentage, validPercentage);
      setProgress(Math.floor(progressValue));

      if (progressValue < validPercentage) {
        requestAnimationFrame(animate);
      }
    }

    requestAnimationFrame(animate);
  }, [validPercentage]);

  return (
    <div style={{ width: 130, height: 130 }}>
      <CircularProgressbarWithChildren
        value={progress}
        strokeWidth={20}
        styles={buildStyles({
          pathColor: "#9D5CFF",      // pink-purple
          trailColor: "#E5E7EB",     // light gray (for smoother animation effect)
        })}
      >
        <div className="text-center text-black font-bold text-xl">
          {progress}%
        </div>
      </CircularProgressbarWithChildren>
    </div>
  );
}

export default CircularProgressBar;

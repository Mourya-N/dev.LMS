import React from "react";
import centerImage from "../../assets/demoDashboard.png";

function DashboardDemo() {
  return (
    <div className="w-full flex items-center justify-center relative font-inter py-8">


      {/* Centered Image Bento Container */}
      <div className="z-10 w-[85%] max-w-[960px] px-4">
        <div className="rounded-[32px] border border-slate-200 bg-white p-3 sm:p-4 shadow-md hover:shadow-lg transition-all duration-300">
          <img
            src={centerImage}
            alt="Skyllx LMS Organization Admin Dashboard Overview"
            className="w-full h-auto object-contain rounded-[24px]"
          />
        </div>
      </div>
    </div>
  );
}

export default DashboardDemo;

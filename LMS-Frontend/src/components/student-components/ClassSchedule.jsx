import React from "react";

// Single class card component
const ClassCard = ({ title, type, time, instructor, buttonText, buttonType, videoUrl }) => {
  const isPrimary = buttonType === "primary" || !buttonType;
  return (
    <div className="flex items-center justify-between rounded-2xl px-5 py-4 border border-slate-200 bg-white hover:border-primary/20 hover:bg-slate-50/50 transition-all duration-300 gap-4 select-none shadow-sm">
      {/* Time */}
      <div className="font-semibold text-sm sm:text-base text-slate-800 shrink-0 w-20">
        {time}
      </div>
      
      {/* Title & Instructor/Details */}
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-tight">
          {type === "Live Class" ? `Live Class: ${title}` : title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1 truncate">
          {instructor}
        </p>
      </div>
      
      {/* Action Button */}
      <button 
        onClick={() => {
          if (videoUrl) {
            window.open(videoUrl, "_blank");
          } else {
            console.log("No meeting link available");
          }
        }}
        className={`px-5 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap shrink-0 border outline-none duration-150 active:scale-95
          ${isPrimary 
            ? "bg-rose-500 hover:bg-rose-600 border-transparent text-white shadow-sm" 
            : "bg-white hover:bg-primary/5 border-primary/20 text-primary"
          }
        `}
      >
        {buttonText || "Join Now"}
      </button>
    </div>
  );
};

// Parent component that displays schedule list
const ClassSchedule = ({ selectedDate, classData }) => {
  const formattedDate = selectedDate.format("YYYY-MM-DD");
  const classes = classData[formattedDate] || [];

  return (
    <div className="mt-2 px-1 flex flex-col gap-3 h-full">
      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
        Classes & Events on <span className="font-bold text-slate-600">{formattedDate}</span> :
      </h2>
      <div className="flex flex-col gap-3 pb-4">
        {classes.length > 0 ? (
          classes.map((classItem, idx) => (
            <ClassCard key={idx} {...classItem} />
          ))
        ) : (
          <div className="flex flex-col justify-center items-center border border-dashed border-slate-200 rounded-2xl py-12 bg-slate-50/50">
            <p className="text-slate-400 text-center text-sm font-medium">
              No classes or events scheduled.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClassSchedule;

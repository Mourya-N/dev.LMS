import React from "react";

function SideOption({ text, Icon, onClick, isActive, isCollapsed }) {
  return (
    <div
      className={`group w-full flex items-center mb-1.5 rounded-xl cursor-pointer transition-all duration-300 relative text-[14px] font-medium
        ${
          isActive
            ? "bg-primary/10 text-primary font-semibold"
            : "text-slate-600 hover:bg-primary/5 hover:text-primary"
        }
        ${isCollapsed ? "justify-center p-3" : "justify-start gap-3 px-4 py-3"}
      `}
      onClick={onClick}
    >
      {/* Active Indicator on the side when collapsed */}
      {isActive && isCollapsed && (
        <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-primary rounded-r-md" />
      )}

      {Icon && (
        <Icon
          className={`w-5 h-5 shrink-0 transition-transform duration-300 group-hover:scale-110
            ${isActive ? "text-primary" : "text-slate-400 group-hover:text-primary"}
          `}
        />
      )}

      <span
        className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap
          ${isCollapsed ? "max-w-0 opacity-0 pointer-events-none ml-0" : "max-w-[200px] opacity-100"}
        `}
      >
        {text}
      </span>

      {/* Floating Tooltip when collapsed */}
      {isCollapsed && (
        <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-800/95 text-white text-[14px] rounded-xl shadow-sm opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-300 translate-x-2 group-hover:translate-x-0 whitespace-nowrap z-50 border border-slate-700/50 backdrop-blur-sm">
          {text}
          <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-1.5 h-1.5 bg-slate-800/95 rotate-45 border-l border-b border-slate-700/50" />
        </div>
      )}
    </div>
  );
}

export default SideOption;

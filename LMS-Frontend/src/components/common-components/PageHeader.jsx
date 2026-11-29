import React from "react";

export default function PageHeader({ title, subtitle, icon: Icon, extra }) {
  return (
    <div className="bento-animate delay-0 w-full font-inter flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6 px-5 sm:px-6 py-4 md:py-5 rounded-[32px] bg-white border border-slate-200/80 mb-6 shadow-sm overflow-hidden relative">
      {/* Subtle gradient accent in background */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/[0.03] via-transparent to-transparent pointer-events-none" />

      <div className="relative flex items-center gap-4">
        {Icon && (
          <div
            className="shrink-0 w-11 h-11 rounded-2xl flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, var(--primary) 0%, #7B3FE4 100%)" }}
          >
            <Icon size={20} className="text-white stroke-[2]" />
          </div>
        )}
        <div>
          <h1 className="font-bold text-slate-800 text-xl md:text-2xl tracking-tight leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-slate-500 font-medium text-xs sm:text-sm mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {extra && (
        <div className="relative w-full sm:w-auto flex-shrink-0 flex items-center">
          {extra}
        </div>
      )}
    </div>
  );
}

import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Building2 } from "lucide-react";

function AreYouAnOrganization() {
  const navigate = useNavigate();

  return (
    <section className="bg-transparent py-12 px-6 md:px-12 lg:px-20 font-inter">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-[32px] border border-slate-200 bg-white p-8 md:p-12 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/5 text-primary border border-primary/10 text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5" />
              <span>For Institutions</span>
            </div>
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
              Are You an Organization?
            </h2>
            <p className="text-slate-655 text-sm md:text-base leading-relaxed font-medium">
              Bring Skyllx LMS to your classrooms with your own branding, custom domain, course builder, and detailed user analytics.
            </p>
          </div>
          <button
            onClick={() => navigate("/orghome")}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary/95 text-white font-bold rounded-2xl px-6 py-3.5 shadow-sm active:scale-95 transition-all duration-200 cursor-pointer text-sm"
          >
            Explore LMS for Organizations
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default AreYouAnOrganization;

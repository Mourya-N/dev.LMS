import React, { useEffect } from "react";
 import HomeNavbarR from "../components/OrgHome-components/HomeNavbarR";
import HomeHeroR from "../components/OrgHome-components/HomeHeroR";
import DashboardDemo from "../components/OrgHome-components/DashboardDemo";
import WhyChooseLMS from "../components/OrgHome-components/WhyChooseLMS";
import EverythingYouNeed from "../components/OrgHome-components/EverythingYouNeed";
import EveryKindOfEducator from "../components/OrgHome-components/EveryKindOfEducator";
import EducatorsSaying from "../components/OrgHome-components/EducatorsSaying";
import LaunchLMS from "../components/OrgHome-components/LaunchLMS";
import FaqSection from "../components/OrgHome-components/FaqSection";
import HomeFooter from "../components/Home-components/HomeFooter";

function HomeForOrg() {

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="overflow-x-hidden relative min-h-screen bg-slate-50/20">
      {/* Dynamic 3rd Color Background Blobs */}
      <div className="absolute top-[8%] left-1/2 -translate-x-1/2 w-[75vw] h-[75vw] max-w-[800px] bg-primary/10 rounded-full blur-[130px] pointer-events-none -z-10" />
      <div className="absolute top-[25%] left-[5%] w-[45vw] h-[45vw] max-w-[550px] bg-rose-400/8 rounded-full blur-[110px] pointer-events-none -z-10" />
      <div className="absolute top-[32%] right-[5%] w-[45vw] h-[45vw] max-w-[550px] bg-amber-300/8 rounded-full blur-[110px] pointer-events-none -z-10" />
      <div className="absolute top-[52%] left-[20%] w-[65vw] h-[65vw] max-w-[700px] bg-primary/8 rounded-full blur-[130px] pointer-events-none -z-10" />
      <div className="absolute top-[72%] right-[10%] w-[50vw] h-[50vw] max-w-[550px] bg-rose-400/8 rounded-full blur-[110px] pointer-events-none -z-10" />
      <div className="absolute top-[88%] left-[10%] w-[45vw] h-[45vw] max-w-[550px] bg-amber-300/8 rounded-full blur-[110px] pointer-events-none -z-10" />

      <HomeNavbarR />
      <HomeHeroR />
      <DashboardDemo />
      <WhyChooseLMS />
      <EverythingYouNeed />
      <EveryKindOfEducator />
      <EducatorsSaying />
      <LaunchLMS />
      <FaqSection />
      <HomeFooter />
    </div>
  );
}

export default HomeForOrg;


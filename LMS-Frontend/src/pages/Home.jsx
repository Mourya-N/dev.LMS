import React, { useEffect } from "react";
import HomeNavbar from "../components/Home-components/HomeNavbar";
import HomeHero from "../components/Home-components/HomeHero";
import VoiceOfOurLeaners from "../components/Home-components/VoiceOfOurLeaners";
import CareerFeatures from "../components/Home-components/CareerFeatures";
import AreYouAnOrganization from "../components/Home-components/AreYouAnOrganization";
import HomeFaqSection from "../components/Home-components/HomeFaqSection";
import FeaturedCourses from "../components/Home-components/FeaturedCourses";
import WhatMakesLmsDifferent from "../components/Home-components/WhatMakesLmsDifferent";
import HomeFooter from "../components/Home-components/HomeFooter";

function Home() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="overflow-x-hidden relative min-h-screen bg-slate-50/20">
      {/* Dynamic 3rd Color Background Blobs */}
      <div className="absolute top-[8%] left-1/2 -translate-x-1/2 w-[75vw] h-[75vw] max-w-[800px] bg-primary/10 rounded-full blur-[130px] pointer-events-none -z-10" />
      <div className="absolute top-[28%] left-[5%] w-[45vw] h-[45vw] max-w-[550px] bg-rose-400/8 rounded-full blur-[110px] pointer-events-none -z-10" />
      <div className="absolute top-[35%] right-[5%] w-[45vw] h-[45vw] max-w-[550px] bg-amber-300/8 rounded-full blur-[110px] pointer-events-none -z-10" />
      <div className="absolute top-[58%] left-[20%] w-[65vw] h-[65vw] max-w-[700px] bg-primary/8 rounded-full blur-[130px] pointer-events-none -z-10" />
      <div className="absolute top-[78%] right-[10%] w-[50vw] h-[50vw] max-w-[550px] bg-rose-400/8 rounded-full blur-[110px] pointer-events-none -z-10" />
      <div className="absolute top-[90%] left-[10%] w-[45vw] h-[45vw] max-w-[550px] bg-amber-300/8 rounded-full blur-[110px] pointer-events-none -z-10" />

      <HomeNavbar />
      <HomeHero />
      <FeaturedCourses />
      <WhatMakesLmsDifferent />
      <VoiceOfOurLeaners />
      <CareerFeatures />
      <AreYouAnOrganization />
      <HomeFaqSection />
      <HomeFooter />
    </div>
  );
}


export default Home;

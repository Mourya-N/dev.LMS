import React from "react";
import StaticInfoPage from "./StaticInfoPage";

function ExplorePage() {
  return (
    <StaticInfoPage
      badge="Explore learning pathways"
      title="Discover Courses That Match Your Career Goals"
      subtitle="Browse curated tracks in software development, analytics, interview prep, and role-based skills with practical outcomes."
      primaryCta={{ label: "Start Exploring", to: "/signup" }}
      secondaryCta={{ label: "View Organizations", to: "/orghome" }}
      highlights={[
        "500+ curated courses and guided pathways",
        "Real projects and hands-on assessments",
        "Career-focused learning with mentor support",
        "Progress dashboards for measurable outcomes",
      ]}
      cards={[
        {
          title: "Software Engineering Tracks",
          desc: "From fundamentals to production-grade development skills using practical modules.",
        },
        {
          title: "Interview Preparation Labs",
          desc: "Prepare with mock interviews, coding rounds, and detailed feedback loops.",
        },
        {
          title: "Data & Analytics Programs",
          desc: "Build strong data foundations and analytics workflows for modern roles.",
        },
      ]}
    />
  );
}

export default ExplorePage;

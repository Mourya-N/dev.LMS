import React from "react";
import StaticInfoPage from "./StaticInfoPage";

function FeaturesPage() {
  return (
    <StaticInfoPage
      badge="Platform capabilities"
      title="Powerful Features Built for Learning Outcomes"
      subtitle="From AI evaluation to real-time analytics, LMS combines product depth with simple day-to-day workflows."
      primaryCta={{ label: "Try Feature Demo", to: "/login/admin" }}
      secondaryCta={{ label: "Create Learner Account", to: "/signup" }}
      highlights={[
        "AI-powered interview and coding evaluation",
        "Role-based dashboards for students and admins",
        "Secure exam and submission workflows",
        "Reports and analytics for continuous improvement",
      ]}
      cards={[
        {
          title: "AI Interview Engine",
          desc: "Simulate hiring-style rounds and measure communication and technical readiness.",
        },
        {
          title: "Smart Learning Analytics",
          desc: "Understand engagement patterns, completion trends, and weak areas quickly.",
        },
        {
          title: "Enterprise-ready Controls",
          desc: "Manage users, roles, and content with secure and reliable access policies.",
        },
      ]}
    />
  );
}

export default FeaturesPage;

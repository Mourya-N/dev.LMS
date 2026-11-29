import React from "react";
import StaticInfoPage from "./StaticInfoPage";

function CareersPage() {
  return (
    <StaticInfoPage
      badge="Career growth with LMS"
      title="Turn Learning Into Career Momentum"
      subtitle="LMS helps learners build job-ready confidence with practical training, mock interviews, and role-focused journeys."
      primaryCta={{ label: "Build Your Career Plan", to: "/signup" }}
      secondaryCta={{ label: "Go to Student Login", to: "/login/student" }}
      highlights={[
        "Mock interviews aligned to hiring expectations",
        "Coding labs and role-specific assignments",
        "Certificate-backed learning achievements",
        "Portfolio-ready projects and practice records",
      ]}
      cards={[
        {
          title: "Placement Readiness",
          desc: "Structured prep modules that help learners transition confidently from practice to interviews.",
        },
        {
          title: "Skill Validation",
          desc: "Track and present measurable outcomes across quizzes, projects, and certifications.",
        },
        {
          title: "Continuous Progress",
          desc: "Keep improving with personalized feedback and milestone-based recommendations.",
        },
      ]}
    />
  );
}

export default CareersPage;

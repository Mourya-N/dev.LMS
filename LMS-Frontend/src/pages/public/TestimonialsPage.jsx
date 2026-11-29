import React from "react";
import StaticInfoPage from "./StaticInfoPage";

function TestimonialsPage() {
  return (
    <StaticInfoPage
      badge="Community voices"
      title="What Learners and Organizations Say About LMS"
      subtitle="Real stories from teams and individuals who improved confidence, outcomes, and placement readiness with LMS."
      primaryCta={{ label: "Join the Community", to: "/signup" }}
      secondaryCta={{ label: "Organization Journey", to: "/orghome" }}
      highlights={[
        "Trusted by thousands of learners and growing teams",
        "Improved placement confidence through practical workflows",
        "Faster organizational onboarding and reporting",
        "Consistent quality across learning and assessment journeys",
      ]}
      cards={[
        {
          title: "Learner Story",
          desc: "\"The interview prep and coding tracks helped me move from uncertainty to confidence in real interviews.\"",
        },
        {
          title: "Organization Story",
          desc: "\"We launched quickly and now track learner growth and outcomes with clear, actionable insights.\"",
        },
        {
          title: "Instructor Story",
          desc: "\"The platform made assignment management and feedback loops far more efficient and effective.\"",
        },
      ]}
    />
  );
}

export default TestimonialsPage;

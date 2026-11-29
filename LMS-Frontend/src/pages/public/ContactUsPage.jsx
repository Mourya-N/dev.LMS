import React from "react";
import StaticInfoPage from "./StaticInfoPage";

function ContactUsPage() {
  return (
    <StaticInfoPage
      badge="Contact LMS team"
      title="Talk to Us About Learner Growth and LMS Transformation"
      subtitle="Whether you are a learner, educator, or organization team, we are here to help you launch and scale with confidence."
      primaryCta={{ label: "Book a Demo", to: "/login/admin" }}
      secondaryCta={{ label: "Sign Up as Learner", to: "/signup" }}
      highlights={[
        "Dedicated support for onboarding and rollout",
        "Guidance for course setup and user migration",
        "Fast help channels for product and operations",
        "Strategic assistance from the Skyllx-powered team",
      ]}
      cards={[
        {
          title: "Sales & Partnerships",
          desc: "Connect with our team to discuss enterprise onboarding, pilots, and long-term collaboration.",
        },
        {
          title: "Learner Support",
          desc: "Get help with account setup, login, learning progress, and platform navigation.",
        },
        {
          title: "Implementation Help",
          desc: "Work with us on launch planning, training setup, and rollout best practices.",
        },
      ]}
    />
  );
}

export default ContactUsPage;

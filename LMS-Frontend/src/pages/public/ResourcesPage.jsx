import React from "react";
import StaticInfoPage from "./StaticInfoPage";

function ResourcesPage() {
  return (
    <StaticInfoPage
      badge="Resource hub"
      title="Everything You Need to Learn and Deliver Better"
      subtitle="Access practical resources for students, instructors, and organization teams to accelerate onboarding and outcomes."
      primaryCta={{ label: "Open Resource Hub", to: "/login/student" }}
      secondaryCta={{ label: "Organization Resource Access", to: "/login/admin" }}
      highlights={[
        "Curriculum-ready templates and assessment workflows",
        "Playbooks for learner engagement and retention",
        "Admin-friendly onboarding checklists",
        "Guides for running mock interviews at scale",
      ]}
      cards={[
        {
          title: "Student Success Guides",
          desc: "Actionable frameworks to help learners plan and execute consistent growth.",
        },
        {
          title: "Instructor Toolkits",
          desc: "Reusable teaching, evaluation, and feedback assets for faster course delivery.",
        },
        {
          title: "Org Admin Blueprints",
          desc: "Operational best practices to launch and manage modern LMS environments.",
        },
      ]}
    />
  );
}

export default ResourcesPage;

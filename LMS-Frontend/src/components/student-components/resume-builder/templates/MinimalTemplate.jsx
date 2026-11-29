import React from "react";

export default function MinimalTemplate({ data, fontFamily }) {
  const { personalDetails = {}, workExperience = [], education = [], projects = [], skills = [], certifications = [], languages = [] } = data;

  return (
    <div 
      className="absolute inset-0 bg-white text-[11px] leading-[1.6] font-sans p-8 overflow-hidden"
      style={{ fontFamily: fontFamily || undefined }}
    >
      {/* Header — minimal and clean */}
      <div className="mb-6">
        <h1 className="text-3xl font-light text-gray-900 tracking-tight">
          {personalDetails.fullName || "Your Name"}
        </h1>
        <div className="flex flex-wrap gap-3 mt-2 text-[10px] text-gray-400">
          {personalDetails.email && <span>{personalDetails.email}</span>}
          {personalDetails.phone && <span>{personalDetails.phone}</span>}
          {personalDetails.location && <span>{personalDetails.location}</span>}
          {personalDetails.linkedin && <span>{personalDetails.linkedin}</span>}
          {personalDetails.portfolio && <span>{personalDetails.portfolio}</span>}
        </div>
      </div>

      {/* Summary */}
      {personalDetails.summary && (
        <div className="mb-6">
          <p className="text-gray-500 leading-relaxed">{personalDetails.summary}</p>
        </div>
      )}

      {/* Experience */}
      {workExperience.length > 0 && (
        <div className="mb-5">
          <h2 className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-3">Experience</h2>
          <div className="space-y-4">
            {workExperience.map((w, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="font-medium text-gray-900">{w.role}</span>
                    <span className="text-gray-400 ml-1.5">at {w.company}</span>
                  </div>
                  <span className="text-[9px] text-gray-300">{w.startDate} — {w.endDate || "Present"}</span>
                </div>
                {w.description && <p className="text-gray-500 mt-1">{w.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className="mb-5">
          <h2 className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-3">Education</h2>
          <div className="space-y-2">
            {education.map((e, i) => (
              <div key={i} className="flex justify-between items-baseline">
                <div>
                  <span className="font-medium text-gray-900">{e.degree}</span>
                  <span className="text-gray-400 ml-1.5">{e.institution}</span>
                  {e.gpa && <span className="text-gray-300 ml-1.5">GPA: {e.gpa}</span>}
                </div>
                <span className="text-[9px] text-gray-300">{e.startDate} — {e.endDate}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className="mb-5">
          <h2 className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-3">Projects</h2>
          <div className="space-y-2">
            {projects.map((p, i) => (
              <div key={i}>
                <span className="font-medium text-gray-900">{p.title}</span>
                {p.techStack && <span className="text-gray-300 ml-1.5">{p.techStack}</span>}
                {p.description && <p className="text-gray-500 mt-0.5">{p.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div className="mb-5">
          <h2 className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-3">Skills</h2>
          <p className="text-gray-600">
            {skills.map(s => s.name).join("  ·  ")}
          </p>
        </div>
      )}

      {/* Custom Section */}
      {data.custom?.items?.length > 0 && (
        <div className="mb-5">
          <h2 className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-3">{data.custom.sectionTitle || "Custom Section"}</h2>
          <div className="space-y-2">
            {data.custom.items.map((item, i) => (
              <div key={i}>
                <span className="font-medium text-gray-900">{item.title}</span>
                {item.subtitle && <span className="text-gray-400 ml-1.5 italic text-[10px]">{item.subtitle}</span>}
                {item.description && <p className="text-gray-500 mt-0.5">{item.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Extra */}
      <div className="flex gap-8">
        {certifications.length > 0 && (
          <div>
            <h2 className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-2">Certifications</h2>
            {certifications.map((c, i) => (
              <p key={i} className="text-gray-600 text-[10px]">{c.name}</p>
            ))}
          </div>
        )}
        {languages.length > 0 && (
          <div>
            <h2 className="text-[10px] font-medium text-gray-400 uppercase tracking-[0.2em] mb-2">Languages</h2>
            {languages.map((l, i) => (
              <p key={i} className="text-gray-600 text-[10px]">{l.name}{l.proficiency ? ` (${l.proficiency})` : ""}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import React from "react";

export default function ExecutiveTemplate({ data, fontFamily, accentColor }) {
  const { personalDetails = {}, workExperience = [], education = [], projects = [], skills = [], certifications = [], languages = [] } = data;

  return (
    <div 
      className="absolute inset-0 bg-white text-[11px] leading-relaxed font-sans overflow-hidden"
      style={{ fontFamily: fontFamily || undefined, '--accent-color': accentColor || '#1F2937' }}
    >
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b-4 border-[var(--accent-color)]">
        <h1 className="text-2xl font-bold text-[var(--accent-color)] uppercase tracking-wide">
          {personalDetails.fullName || "Your Name"}
        </h1>
        <div className="flex flex-wrap gap-4 mt-2 text-[10px] text-gray-500">
          {personalDetails.email && <span>{personalDetails.email}</span>}
          {personalDetails.phone && <span>{personalDetails.phone}</span>}
          {personalDetails.location && <span>{personalDetails.location}</span>}
          {personalDetails.linkedin && <span>{personalDetails.linkedin}</span>}
        </div>
      </div>

      <div className="px-6 py-4">
        {/* Summary */}
        {personalDetails.summary && (
          <div className="mb-5 text-gray-600">
            <p>{personalDetails.summary}</p>
          </div>
        )}

        {/* Work Experience */}
        {workExperience.length > 0 && (
          <div className="mb-5">
            <h2 className="text-xs font-bold text-[var(--accent-color)] uppercase tracking-wider pb-1 mb-3 border-b-2 border-[var(--accent-color)]">
              Work Experience
            </h2>
            {workExperience.map((w, i) => (
              <div key={i} className="mb-3">
                <div className="flex justify-between">
                  <div>
                    <span className="font-bold text-[var(--accent-color)]">{w.role}</span>
                    <span className="text-gray-400 mx-1.5">|</span>
                    <span className="text-gray-600">{w.company}</span>
                  </div>
                  <span className="text-[9px] text-gray-400 font-medium">{w.startDate} — {w.endDate || "Present"}</span>
                </div>
                {w.description && <p className="text-gray-500 mt-1">{w.description}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div className="mb-5">
            <h2 className="text-xs font-bold text-[var(--accent-color)] uppercase tracking-wider pb-1 mb-3 border-b-2 border-[var(--accent-color)]">
              Education
            </h2>
            {education.map((e, i) => (
              <div key={i} className="mb-2 flex justify-between">
                <div>
                  <span className="font-bold">{e.degree}</span>
                  <span className="text-gray-400 mx-1.5">|</span>
                  <span className="text-gray-600">{e.institution}</span>
                  {e.gpa && <span className="text-gray-400 text-[10px] ml-2">GPA: {e.gpa}</span>}
                </div>
                <span className="text-[9px] text-gray-400">{e.startDate} — {e.endDate}</span>
              </div>
            ))}
          </div>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <div className="mb-5">
            <h2 className="text-xs font-bold text-[var(--accent-color)] uppercase tracking-wider pb-1 mb-3 border-b-2 border-[var(--accent-color)]">
              Projects
            </h2>
            {projects.map((p, i) => (
              <div key={i} className="mb-2">
                <span className="font-bold">{p.title}</span>
                {p.techStack && <span className="text-gray-400 text-[10px] mx-1.5">| {p.techStack}</span>}
                {p.description && <p className="text-gray-500 mt-0.5">{p.description}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div className="mb-5">
            <h2 className="text-xs font-bold text-[var(--accent-color)] uppercase tracking-wider pb-1 mb-3 border-b-2 border-[var(--accent-color)]">
              Skills
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s, i) => (
                <span key={i} className="bg-[var(--accent-color)] text-white px-2.5 py-0.5 rounded text-[10px] font-medium">
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Custom Section */}
        {data.custom?.items?.length > 0 && (
          <div className="mb-5">
            <h2 className="text-xs font-bold text-[var(--accent-color)] uppercase tracking-wider pb-1 mb-3 border-b-2 border-[var(--accent-color)]">
              {data.custom.sectionTitle || "Custom Section"}
            </h2>
            <div className="space-y-3">
              {data.custom.items.map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between items-baseline mb-0.5">
                    <span className="font-bold">{item.title}</span>
                    <span className="text-[var(--accent-color)] text-[10px] font-medium">{item.subtitle}</span>
                  </div>
                  {item.description && <p className="text-gray-500 mt-0.5">{item.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {certifications.length > 0 && (
            <div>
              <h2 className="text-xs font-bold text-[var(--accent-color)] uppercase tracking-wider pb-1 mb-2 border-b-2 border-[var(--accent-color)]">
                Certifications
              </h2>
              {certifications.map((c, i) => (
                <p key={i} className="text-gray-600 text-[10px]">{c.name}{c.issuer ? ` — ${c.issuer}` : ""}</p>
              ))}
            </div>
          )}
          {languages.length > 0 && (
            <div>
              <h2 className="text-xs font-bold text-[var(--accent-color)] uppercase tracking-wider pb-1 mb-2 border-b-2 border-[var(--accent-color)]">
                Languages
              </h2>
              {languages.map((l, i) => (
                <p key={i} className="text-gray-600 text-[10px]">{l.name}{l.proficiency ? ` (${l.proficiency})` : ""}</p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

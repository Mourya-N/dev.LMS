import React from "react";

export default function AcademicTemplate({ data, fontFamily, accentColor }) {
  const { personalDetails = {}, workExperience = [], education = [], projects = [], skills = [], certifications = [], languages = [] } = data;

  // Group skills by category-like structure if available, otherwise show flat
  const skillNames = skills.map(s => s.name).filter(Boolean);

  return (
    <div 
      className="absolute inset-0 bg-white text-[10.5px] leading-[1.65] overflow-hidden px-10 py-7"
      style={{ fontFamily: fontFamily || "'Times New Roman', serif", '--accent-color': accentColor || '#000000' }}
    >
      {/* Name - large centered */}
      <div className="text-center mb-1">
        <h1 className="text-[22px] font-bold tracking-[0.08em] uppercase" style={{ color: 'var(--accent-color)' }}>
          {personalDetails.fullName || "YOUR NAME"}
        </h1>
      </div>

      {/* Contact info - centered */}
      <div className="text-center text-[9.5px] text-gray-700 mb-0.5">
        {[
          personalDetails.email,
          personalDetails.phone,
          personalDetails.linkedin,
          personalDetails.portfolio,
        ].filter(Boolean).join(" | ")}
      </div>
      {personalDetails.location && (
        <div className="text-center text-[9.5px] text-gray-600 mb-3">
          {personalDetails.location}
        </div>
      )}

      {/* Summary */}
      {personalDetails.summary && (
        <div className="mb-3">
          <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] border-b border-gray-800 pb-0.5 mb-1.5" style={{ color: 'var(--accent-color)' }}>
            Summary
          </h2>
          <p className="text-gray-700 text-justify">{personalDetails.summary}</p>
        </div>
      )}

      {/* Technical Skills */}
      {skillNames.length > 0 && (
        <div className="mb-3">
          <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] border-b border-gray-800 pb-0.5 mb-1.5" style={{ color: 'var(--accent-color)' }}>
            Technical Skills
          </h2>
          <p className="text-gray-700">
            <span className="font-bold">Skills: </span>{skillNames.join(", ")}
          </p>
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className="mb-3">
          <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] border-b border-gray-800 pb-0.5 mb-1.5" style={{ color: 'var(--accent-color)' }}>
            Education
          </h2>
          {education.map((e, i) => (
            <div key={i} className="mb-1.5">
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-gray-900">{e.degree}</span>
                <span className="text-[9.5px] text-gray-600 italic">{e.startDate}{e.endDate ? ` — ${e.endDate}` : ""}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-gray-700 italic">{e.institution}</span>
                {e.gpa && <span className="text-gray-600 text-[9.5px]">CGPA: {e.gpa}</span>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Experience */}
      {workExperience.length > 0 && (
        <div className="mb-3">
          <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] border-b border-gray-800 pb-0.5 mb-1.5" style={{ color: 'var(--accent-color)' }}>
            Experience
          </h2>
          {workExperience.map((w, i) => (
            <div key={i} className="mb-2">
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-gray-900 italic">{w.role}</span>
                <span className="text-[9.5px] text-gray-600 italic">{w.startDate}{w.endDate ? ` — ${w.endDate}` : ""}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-gray-700 italic">{w.company}</span>
              </div>
              {w.description && (
                <ul className="mt-0.5 ml-3 list-disc text-gray-700">
                  {w.description.split(/\n|(?:\. )/).filter(s => s.trim()).map((line, j) => (
                    <li key={j}>{line.trim().replace(/\.$/, "")}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className="mb-3">
          <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] border-b border-gray-800 pb-0.5 mb-1.5" style={{ color: 'var(--accent-color)' }}>
            Projects
          </h2>
          {projects.map((p, i) => (
            <div key={i} className="mb-2">
              <div>
                <span className="font-bold text-gray-900">{p.title}</span>
              </div>
              {p.techStack && (
                <div className="text-gray-600 italic text-[9.5px]">{p.techStack}</div>
              )}
              {p.description && (
                <ul className="mt-0.5 ml-3 list-disc text-gray-700">
                  {p.description.split(/\n|(?:\. )/).filter(s => s.trim()).map((line, j) => (
                    <li key={j}>{line.trim().replace(/\.$/, "")}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Certifications & Achievements */}
      {certifications.length > 0 && (
        <div className="mb-3">
          <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] border-b border-gray-800 pb-0.5 mb-1.5" style={{ color: 'var(--accent-color)' }}>
            Certifications & Achievements
          </h2>
          <ul className="ml-3 list-disc text-gray-700">
            {certifications.map((c, i) => (
              <li key={i}>
                {c.name}{c.issuer ? ` — ${c.issuer}` : ""}{c.date ? ` (${c.date})` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Languages */}
      {languages.length > 0 && (
        <div className="mb-3">
          <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] border-b border-gray-800 pb-0.5 mb-1.5" style={{ color: 'var(--accent-color)' }}>
            Languages
          </h2>
          <p className="text-gray-700">
            {languages.map(l => `${l.name}${l.proficiency ? ` (${l.proficiency})` : ""}`).join(", ")}
          </p>
        </div>
      )}

      {/* Custom Section */}
      {data.custom?.items?.length > 0 && (
        <div className="mb-3">
          <h2 className="text-[11.5px] font-bold uppercase tracking-[0.06em] border-b border-gray-800 pb-0.5 mb-1.5" style={{ color: 'var(--accent-color)' }}>
            {data.custom.sectionTitle || "Custom Section"}
          </h2>
          <ul className="ml-3 list-disc text-gray-700">
            {data.custom.items.map((item, i) => (
              <li key={i}>
                <span className="font-bold">{item.title}</span>
                {item.subtitle && <span className="italic text-[9.5px]"> — {item.subtitle}</span>}
                {item.description && <span>: {item.description}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

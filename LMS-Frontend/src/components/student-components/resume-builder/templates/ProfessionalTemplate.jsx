import React from "react";

export default function ProfessionalTemplate({ data, fontFamily, accentColor }) {
  const { personalDetails = {}, workExperience = [], education = [], projects = [], skills = [], certifications = [], languages = [] } = data;

  return (
    <div 
      className="absolute inset-0 bg-white text-[11px] leading-relaxed font-sans overflow-hidden"
      style={{ fontFamily: fontFamily || undefined, '--accent-color': accentColor || '#1A56DB' }}
    >
      {/* Blue header */}
      <div className="bg-[var(--accent-color)] text-white px-6 py-5">
        <h1 className="text-2xl font-bold">{personalDetails.fullName || "Your Name"}</h1>
        <div className="flex flex-wrap gap-3 mt-1.5 text-blue-100 text-[10px]">
          {personalDetails.email && <span>✉ {personalDetails.email}</span>}
          {personalDetails.phone && <span>☎ {personalDetails.phone}</span>}
          {personalDetails.location && <span>📍 {personalDetails.location}</span>}
        </div>
        <div className="flex flex-wrap gap-3 mt-1 text-blue-200 text-[9px]">
          {personalDetails.linkedin && <span>{personalDetails.linkedin}</span>}
          {personalDetails.portfolio && <span>{personalDetails.portfolio}</span>}
        </div>
      </div>

      <div className="px-6 py-4">
        {/* Summary */}
        {personalDetails.summary && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg border-l-4 border-[var(--accent-color)]">
            <p className="text-gray-700">{personalDetails.summary}</p>
          </div>
        )}

        {/* Work Experience */}
        {workExperience.length > 0 && (
          <div className="mb-4">
            <h2 className="text-sm font-bold text-[var(--accent-color)] pb-1 mb-2 flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-color)]"></div>
              WORK EXPERIENCE
            </h2>
            {workExperience.map((w, i) => (
              <div key={i} className="mb-3 ml-3 pl-3 border-l-2 border-blue-100">
                <div className="flex justify-between">
                  <span className="font-bold text-gray-800">{w.role}</span>
                  <span className="text-[9px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded">{w.startDate} — {w.endDate || "Present"}</span>
                </div>
                <p className="text-[var(--accent-color)] text-[10px] font-medium">{w.company}</p>
                {w.description && <p className="text-gray-600 mt-0.5">{w.description}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div className="mb-4">
            <h2 className="text-sm font-bold text-[var(--accent-color)] pb-1 mb-2 flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-color)]"></div>
              EDUCATION
            </h2>
            {education.map((e, i) => (
              <div key={i} className="mb-2 ml-3 pl-3 border-l-2 border-blue-100">
                <div className="flex justify-between">
                  <span className="font-bold">{e.degree}</span>
                  <span className="text-[9px] text-gray-400">{e.startDate} — {e.endDate}</span>
                </div>
                <p className="text-gray-500 text-[10px]">{e.institution}{e.gpa ? ` | GPA: ${e.gpa}` : ""}</p>
              </div>
            ))}
          </div>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <div className="mb-4">
            <h2 className="text-sm font-bold text-[var(--accent-color)] pb-1 mb-2 flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-color)]"></div>
              PROJECTS
            </h2>
            {projects.map((p, i) => (
              <div key={i} className="mb-2 ml-3 pl-3 border-l-2 border-blue-100">
                <span className="font-bold">{p.title}</span>
                {p.techStack && <span className="text-blue-500 text-[10px] ml-1">• {p.techStack}</span>}
                {p.description && <p className="text-gray-600 mt-0.5">{p.description}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div className="mb-4">
            <h2 className="text-sm font-bold text-[var(--accent-color)] pb-1 mb-2 flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-color)]"></div>
              SKILLS
            </h2>
            <div className="flex flex-wrap gap-1.5 ml-3">
              {skills.map((s, i) => (
                <span key={i} className="bg-blue-50 text-[var(--accent-color)] px-2 py-0.5 rounded text-[10px] font-medium">
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {/* Certifications */}
          {certifications.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-[var(--accent-color)] pb-1 mb-1.5 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-color)]"></div>
                CERTIFICATIONS
              </h2>
              {certifications.map((c, i) => (
                <p key={i} className="text-gray-600 text-[10px] ml-3">{c.name}{c.issuer ? ` — ${c.issuer}` : ""}</p>
              ))}
            </div>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <div>
              <h2 className="text-sm font-bold text-[var(--accent-color)] pb-1 mb-1.5 flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-color)]"></div>
                LANGUAGES
              </h2>
              {languages.map((l, i) => (
                <p key={i} className="text-gray-600 text-[10px] ml-3">{l.name}{l.proficiency ? ` (${l.proficiency})` : ""}</p>
              ))}
            </div>
          )}
        </div>

        {/* Custom Section */}
        {data.custom?.items?.length > 0 && (
          <div className="mt-4">
            <h2 className="text-sm font-bold text-[var(--accent-color)] pb-1 mb-2 flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-color)]"></div>
              {data.custom.sectionTitle?.toUpperCase() || "CUSTOM SECTION"}
            </h2>
            <div className="ml-3 space-y-2">
              {data.custom.items.map((item, i) => (
                <div key={i} className="pl-3 border-l-2 border-blue-100">
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold">{item.title}</span>
                    <span className="text-[var(--accent-color)] text-[10px] font-medium">{item.subtitle}</span>
                  </div>
                  {item.description && <p className="text-gray-600 mt-0.5">{item.description}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

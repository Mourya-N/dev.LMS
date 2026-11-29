import React from "react";

export default function CreativeTemplate({ data, fontFamily, accentColor }) {
  const { personalDetails = {}, workExperience = [], education = [], projects = [], skills = [], certifications = [], languages = [] } = data;

  return (
    <div 
      className="absolute inset-0 bg-white text-[11px] leading-relaxed font-sans overflow-hidden"
      style={{ fontFamily: fontFamily || undefined, '--accent-color': accentColor || '#9D5CFF' }}
    >
      {/* Gradient Header */}
      <div className="bg-gradient-to-r from-[var(--accent-color)] to-primary/80 text-white px-6 py-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-8 translate-x-8"></div>
        <div className="absolute bottom-0 left-12 w-16 h-16 bg-white/5 rounded-full translate-y-6"></div>
        <h1 className="text-2xl font-bold relative z-10">{personalDetails.fullName || "Your Name"}</h1>
        {personalDetails.summary && (
          <p className="text-white/80 mt-1.5 text-[10px] max-w-[80%] relative z-10">{personalDetails.summary}</p>
        )}
      </div>

      {/* Contact bar */}
      <div className="bg-gray-50 px-6 py-2 flex flex-wrap gap-4 text-[9px] text-gray-500 border-b border-gray-100">
        {personalDetails.email && <span>✉ {personalDetails.email}</span>}
        {personalDetails.phone && <span>☎ {personalDetails.phone}</span>}
        {personalDetails.location && <span>📍 {personalDetails.location}</span>}
        {personalDetails.linkedin && <span>🔗 {personalDetails.linkedin}</span>}
      </div>

      <div className="px-6 py-4 grid grid-cols-3 gap-4">
        {/* Main column */}
        <div className="col-span-2 space-y-4">
          {/* Work */}
          {workExperience.length > 0 && (
            <div>
              <h2 className="text-xs font-bold text-[var(--accent-color)] mb-2 flex items-center gap-1">
                <span className="w-6 h-0.5 bg-[var(--accent-color)] rounded"></span> EXPERIENCE
              </h2>
              {workExperience.map((w, i) => (
                <div key={i} className="mb-3">
                  <div className="flex justify-between">
                    <span className="font-bold text-gray-800">{w.role}</span>
                    <span className="text-[9px] text-[var(--accent-color)] bg-[var(--accent-color)]/10 px-1.5 py-0.5 rounded-full">{w.startDate} — {w.endDate || "Present"}</span>
                  </div>
                  <p className="text-[#6366F1] text-[10px] font-medium">{w.company}</p>
                  {w.description && <p className="text-gray-600 mt-0.5">{w.description}</p>}
                </div>
              ))}
            </div>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <div>
              <h2 className="text-xs font-bold text-[var(--accent-color)] mb-2 flex items-center gap-1">
                <span className="w-6 h-0.5 bg-[var(--accent-color)] rounded"></span> PROJECTS
              </h2>
              {projects.map((p, i) => (
                <div key={i} className="mb-2 p-2 bg-gray-50 rounded-lg">
                  <span className="font-bold">{p.title}</span>
                  {p.techStack && <span className="text-[#6366F1] text-[10px] ml-1">• {p.techStack}</span>}
                  {p.description && <p className="text-gray-600 mt-0.5">{p.description}</p>}
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div>
              <h2 className="text-xs font-bold text-[var(--accent-color)] mb-2 flex items-center gap-1">
                <span className="w-6 h-0.5 bg-[var(--accent-color)] rounded"></span> EDUCATION
              </h2>
              {education.map((e, i) => (
                <div key={i} className="mb-2">
                  <div className="flex justify-between">
                    <span className="font-bold">{e.degree}</span>
                    <span className="text-[9px] text-gray-400">{e.startDate} — {e.endDate}</span>
                  </div>
                  <p className="text-gray-500 text-[10px]">{e.institution}{e.gpa ? ` | GPA: ${e.gpa}` : ""}</p>
                </div>
              ))}
            </div>
          )}

          {/* Custom Section */}
          {data.custom?.items?.length > 0 && (
            <div>
              <h2 className="text-xs font-bold text-[var(--accent-color)] mb-2 flex items-center gap-1">
                <span className="w-6 h-0.5 bg-[var(--accent-color)] rounded"></span> {data.custom.sectionTitle?.toUpperCase() || "CUSTOM SECTION"}
              </h2>
              {data.custom.items.map((item, i) => (
                <div key={i} className="mb-2">
                  <div className="flex justify-between">
                    <span className="font-bold">{item.title}</span>
                    <span className="text-[9px] text-[var(--accent-color)] bg-[var(--accent-color)]/10 px-1.5 py-0.5 rounded-full">{item.subtitle}</span>
                  </div>
                  {item.description && <p className="text-gray-500 text-[10px] mt-1">{item.description}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Skills */}
          {skills.length > 0 && (
            <div>
              <h2 className="text-xs font-bold text-[var(--accent-color)] mb-2">SKILLS</h2>
              <div className="space-y-1">
                {skills.map((s, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <div className="w-1 h-1 rounded-full bg-[var(--accent-color)]"></div>
                    <span className="text-[10px] text-gray-700">{s.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {certifications.length > 0 && (
            <div>
              <h2 className="text-xs font-bold text-[var(--accent-color)] mb-2">CERTIFICATIONS</h2>
              {certifications.map((c, i) => (
                <p key={i} className="text-[10px] text-gray-600 mb-1">
                  {c.name}
                </p>
              ))}
            </div>
          )}

          {/* Languages */}
          {languages.length > 0 && (
            <div>
              <h2 className="text-xs font-bold text-[var(--accent-color)] mb-2">LANGUAGES</h2>
              {languages.map((l, i) => (
                <p key={i} className="text-[10px] text-gray-600">
                  {l.name}{l.proficiency ? ` — ${l.proficiency}` : ""}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

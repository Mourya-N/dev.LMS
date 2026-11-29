import React from "react";

export default function ModernTemplate({ data, fontFamily, accentColor }) {
  const { personalDetails = {}, workExperience = [], education = [], projects = [], skills = [], certifications = [], languages = [] } = data;

  return (
    <div 
      className="absolute inset-0 bg-white flex text-[11px] leading-relaxed font-sans"
      style={{ fontFamily: fontFamily || undefined, '--accent-color': accentColor || '#9D5CFF' }}
    >
      {/* Left Sidebar */}
      <div className="w-[35%] bg-[#2D3748] text-white p-5 flex flex-col gap-4">
        {/* Avatar placeholder */}
        <div className="w-16 h-16 mx-auto rounded-full bg-[var(--accent-color)] flex items-center justify-center text-xl font-bold text-white">
          {(personalDetails.fullName || "U").charAt(0).toUpperCase()}
        </div>

        <h1 className="text-center text-lg font-bold leading-tight">
          {personalDetails.fullName || "Your Name"}
        </h1>

        {/* Contact */}
        <div className="space-y-1.5 text-[10px]">
          <h3 className="text-[var(--accent-color)] uppercase font-bold text-[10px] tracking-wider">Contact</h3>
          {personalDetails.email && <p className="break-all">{personalDetails.email}</p>}
          {personalDetails.phone && <p>{personalDetails.phone}</p>}
          {personalDetails.location && <p>{personalDetails.location}</p>}
          {personalDetails.linkedin && <p className="break-all">{personalDetails.linkedin}</p>}
          {personalDetails.portfolio && <p className="break-all">{personalDetails.portfolio}</p>}
        </div>

        {/* Skills */}
        {skills.length > 0 && (
          <div>
            <h3 className="text-[var(--accent-color)] uppercase font-bold text-[10px] tracking-wider mb-1.5">Skills</h3>
            <div className="flex flex-wrap gap-1">
              {skills.map((s, i) => (
                <span key={i} className="bg-white/10 text-white/90 px-2 py-0.5 rounded text-[9px]">
                  {s.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Languages */}
        {languages.length > 0 && (
          <div>
            <h3 className="text-[var(--accent-color)] uppercase font-bold text-[10px] tracking-wider mb-1.5">Languages</h3>
            {languages.map((l, i) => (
              <p key={i} className="text-white/80 text-[10px]">
                {l.name}{l.proficiency ? ` — ${l.proficiency}` : ""}
              </p>
            ))}
          </div>
        )}

        {/* Certifications */}
        {certifications.length > 0 && (
          <div>
            <h3 className="text-[var(--accent-color)] uppercase font-bold text-[10px] tracking-wider mb-1.5">Certifications</h3>
            {certifications.map((c, i) => (
              <p key={i} className="text-white/80 text-[10px] mb-1">
                {c.name}{c.issuer ? ` — ${c.issuer}` : ""}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* Right Content */}
      <div className="w-[65%] p-6 text-gray-800">
        {/* Summary */}
        {personalDetails.summary && (
          <div className="mb-4">
            <h2 className="text-[var(--accent-color)] uppercase font-bold text-xs tracking-wider border-b-2 border-[var(--accent-color)] pb-1 mb-2">
              Profile
            </h2>
            <p className="text-gray-600">{personalDetails.summary}</p>
          </div>
        )}

        {/* Work Experience */}
        {workExperience.length > 0 && (
          <div className="mb-4">
            <h2 className="text-[var(--accent-color)] uppercase font-bold text-xs tracking-wider border-b-2 border-[var(--accent-color)] pb-1 mb-2">
              Work Experience
            </h2>
            {workExperience.map((w, i) => (
              <div key={i} className="mb-3">
                <div className="flex justify-between">
                  <span className="font-bold text-gray-800">{w.role}</span>
                  <span className="text-[9px] text-gray-400">{w.startDate} — {w.endDate || "Present"}</span>
                </div>
                <p className="text-[10px] text-[var(--accent-color)]">{w.company}</p>
                {w.description && <p className="text-gray-600 mt-0.5">{w.description}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {education.length > 0 && (
          <div className="mb-4">
            <h2 className="text-[var(--accent-color)] uppercase font-bold text-xs tracking-wider border-b-2 border-[var(--accent-color)] pb-1 mb-2">
              Education
            </h2>
            {education.map((e, i) => (
              <div key={i} className="mb-2">
                <div className="flex justify-between">
                  <span className="font-bold">{e.degree}</span>
                  <span className="text-[9px] text-gray-400">{e.startDate} — {e.endDate}</span>
                </div>
                <p className="text-[10px] text-gray-500">{e.institution}{e.gpa ? ` | GPA: ${e.gpa}` : ""}</p>
              </div>
            ))}
          </div>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <div className="mb-4">
            <h2 className="text-[var(--accent-color)] uppercase font-bold text-xs tracking-wider border-b-2 border-[var(--accent-color)] pb-1 mb-2">
              Projects
            </h2>
            {projects.map((p, i) => (
              <div key={i} className="mb-2">
                <span className="font-bold">{p.title}</span>
                {p.techStack && <span className="text-gray-400 text-[10px] ml-1">({p.techStack})</span>}
                {p.description && <p className="text-gray-600 mt-0.5">{p.description}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Custom Section */}
        {data.custom?.items?.length > 0 && (
          <div className="mb-4">
            <h2 className="text-[var(--accent-color)] uppercase font-bold text-xs tracking-wider border-b-2 border-[var(--accent-color)] pb-1 mb-2">
              {data.custom.sectionTitle || "Custom Section"}
            </h2>
            {data.custom.items.map((item, i) => (
              <div key={i} className="mb-2">
                <div className="flex justify-between items-baseline mb-0.5">
                  <span className="font-bold">{item.title}</span>
                  <span className="text-[var(--accent-color)] text-[10px]">{item.subtitle}</span>
                </div>
                {item.description && <p className="text-gray-600 mt-0.5">{item.description}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

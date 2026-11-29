import React from "react";

export default function ClassicTemplate({ data, fontFamily }) {
  const { personalDetails = {}, workExperience = [], education = [], projects = [], skills = [], certifications = [], languages = [] } = data;

  return (
    <div 
      className="absolute inset-0 bg-white text-gray-800 p-8 font-['Georgia',serif] text-[11px] leading-relaxed overflow-hidden"
      style={{ fontFamily: fontFamily || undefined }}
    >
      {/* Header */}
      <div className="text-center border-b-2 border-gray-300 pb-4 mb-4">
        <h1 className="text-2xl font-bold tracking-wide text-gray-900">
          {personalDetails.fullName || "Your Name"}
        </h1>
        <div className="flex items-center justify-center gap-2 mt-1.5 text-gray-500 text-[10px] flex-wrap">
          {personalDetails.email && <span>{personalDetails.email}</span>}
          {personalDetails.phone && <><span>•</span><span>{personalDetails.phone}</span></>}
          {personalDetails.location && <><span>•</span><span>{personalDetails.location}</span></>}
        </div>
        <div className="flex items-center justify-center gap-2 mt-1 text-gray-400 text-[9px] flex-wrap">
          {personalDetails.linkedin && <span>{personalDetails.linkedin}</span>}
          {personalDetails.portfolio && <><span>•</span><span>{personalDetails.portfolio}</span></>}
        </div>
      </div>

      {/* Summary */}
      {personalDetails.summary && (
        <div className="mb-4">
          <p className="text-gray-600 italic">{personalDetails.summary}</p>
        </div>
      )}

      {/* Work Experience */}
      {workExperience.length > 0 && (
        <div className="mb-4">
          <h2 className="text-sm font-bold text-gray-800 border-b border-gray-200 pb-1 mb-2 uppercase tracking-widest">
            Work Experience
          </h2>
          {workExperience.map((w, i) => (
            <div key={i} className="mb-3">
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-gray-800">{w.role || "Role"}</span>
                <span className="text-[9px] text-gray-400">{w.startDate} — {w.endDate || "Present"}</span>
              </div>
              <p className="text-gray-500 text-[10px]">{w.company}</p>
              {w.description && <p className="mt-1 text-gray-600">{w.description}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className="mb-4">
          <h2 className="text-sm font-bold text-gray-800 border-b border-gray-200 pb-1 mb-2 uppercase tracking-widest">
            Education
          </h2>
          {education.map((e, i) => (
            <div key={i} className="mb-2">
              <div className="flex justify-between items-baseline">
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
          <h2 className="text-sm font-bold text-gray-800 border-b border-gray-200 pb-1 mb-2 uppercase tracking-widest">
            Projects
          </h2>
          {projects.map((p, i) => (
            <div key={i} className="mb-2">
              <span className="font-bold">{p.title}</span>
              {p.techStack && <span className="text-gray-400 ml-1 text-[10px]">— {p.techStack}</span>}
              {p.description && <p className="text-gray-600 mt-0.5">{p.description}</p>}
              {p.link && <p className="text-blue-500 text-[9px]">{p.link}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div className="mb-4">
          <h2 className="text-sm font-bold text-gray-800 border-b border-gray-200 pb-1 mb-2 uppercase tracking-widest">
            Skills
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {skills.map((s, i) => (
              <span key={i} className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded text-[10px]">
                {s.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Certifications */}
      {certifications.length > 0 && (
        <div className="mb-4">
          <h2 className="text-sm font-bold text-gray-800 border-b border-gray-200 pb-1 mb-2 uppercase tracking-widest">
            Certifications
          </h2>
          {certifications.map((c, i) => (
            <p key={i} className="text-gray-600">
              {c.name}{c.issuer ? ` — ${c.issuer}` : ""}{c.date ? ` (${c.date})` : ""}
            </p>
          ))}
        </div>
      )}

      {/* Languages */}
      {languages.length > 0 && (
        <div className="mb-4">
          <h2 className="text-sm font-bold text-gray-800 border-b border-gray-200 pb-1 mb-2 uppercase tracking-widest">
            Languages
          </h2>
          <div className="flex flex-wrap gap-2">
            {languages.map((l, i) => (
              <span key={i} className="text-gray-600">
                {l.name}{l.proficiency ? ` (${l.proficiency})` : ""}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Custom Section */}
      {data.custom?.items?.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-gray-800 border-b border-gray-200 pb-1 mb-2 uppercase tracking-widest">
            {data.custom.sectionTitle || "Custom Section"}
          </h2>
          <div className="space-y-3">
            {data.custom.items.map((item, i) => (
              <div key={i}>
                <div className="flex justify-between items-baseline mb-0.5">
                  <span className="font-semibold text-gray-800">{item.title}</span>
                  <span className="text-gray-500 italic text-[10px]">{item.subtitle}</span>
                </div>
                {item.description && <p className="text-gray-600">{item.description}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

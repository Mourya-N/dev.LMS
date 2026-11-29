import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

const inputClass =
  "w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors bg-white";
const labelClass = "block text-xs font-medium text-gray-600 mb-1";

export default function ResumeEditor({ section, data, onChange }) {
  if (section === "personalDetails") return <PersonalDetailsEditor data={data.personalDetails || {}} onChange={(val) => onChange("personalDetails", val)} />;
  if (section === "workExperience") return <ArrayEditor title="Work Experience" fields={WORK_FIELDS} data={data.workExperience || []} onChange={(val) => onChange("workExperience", val)} />;
  if (section === "education") return <ArrayEditor title="Education" fields={EDU_FIELDS} data={data.education || []} onChange={(val) => onChange("education", val)} />;
  if (section === "projects") return <ArrayEditor title="Projects" fields={PROJECT_FIELDS} data={data.projects || []} onChange={(val) => onChange("projects", val)} />;
  if (section === "skills") return <SkillsEditor data={data.skills || []} onChange={(val) => onChange("skills", val)} />;
  if (section === "certifications") return <ArrayEditor title="Certifications" fields={CERT_FIELDS} data={data.certifications || []} onChange={(val) => onChange("certifications", val)} />;
  if (section === "languages") return <ArrayEditor title="Languages" fields={LANG_FIELDS} data={data.languages || []} onChange={(val) => onChange("languages", val)} />;
  if (section === "custom") return <CustomSectionEditor data={data.custom || { sectionTitle: "Custom Section", items: [] }} onChange={(val) => onChange("custom", val)} />;
  return null;
}

// --- Personal Details ---
function PersonalDetailsEditor({ data, onChange }) {
  const update = (key, val) => onChange({ ...data, [key]: val });

  return (
    <div className="space-y-4 p-4">
      <h3 className="font-semibold text-base text-gray-800">Personal Details</h3>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className={labelClass}>Full Name</label>
          <input className={inputClass} value={data.fullName || ""} onChange={(e) => update("fullName", e.target.value)} placeholder="Amit Sharma" />
        </div>
        <div>
          <label className={labelClass}>Email</label>
          <input className={inputClass} type="email" value={data.email || ""} onChange={(e) => update("email", e.target.value)} placeholder="amit@email.com" />
        </div>
        <div>
          <label className={labelClass}>Phone</label>
          <input className={inputClass} value={data.phone || ""} onChange={(e) => update("phone", e.target.value)} placeholder="+91 9876543210" />
        </div>
        <div>
          <label className={labelClass}>Location</label>
          <input className={inputClass} value={data.location || ""} onChange={(e) => update("location", e.target.value)} placeholder="Bangalore, India" />
        </div>
        <div>
          <label className={labelClass}>LinkedIn</label>
          <input className={inputClass} value={data.linkedin || ""} onChange={(e) => update("linkedin", e.target.value)} placeholder="linkedin.com/in/amitsharma" />
        </div>
        <div className="col-span-2">
          <label className={labelClass}>Portfolio / Website</label>
          <input className={inputClass} value={data.portfolio || ""} onChange={(e) => update("portfolio", e.target.value)} placeholder="https://amitsharma.dev" />
        </div>
        <div className="col-span-2">
          <label className={labelClass}>Professional Summary</label>
          <textarea
            className={`${inputClass} min-h-[80px] resize-y`}
            value={data.summary || ""}
            onChange={(e) => update("summary", e.target.value)}
            placeholder="A brief professional summary..."
            rows={3}
          />
        </div>
      </div>
    </div>
  );
}

// --- Generic Array Editor ---
function ArrayEditor({ title, fields, data, onChange }) {
  const addItem = () => {
    const newItem = { _id: uuidv4() };
    fields.forEach((f) => (newItem[f.key] = ""));
    onChange([...data, newItem]);
  };

  const updateItem = (index, key, value) => {
    const updated = [...data];
    updated[index] = { ...updated[index], [key]: value };
    onChange(updated);
  };

  const removeItem = (index) => {
    onChange(data.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-base text-gray-800">{title}</h3>
        <button
          onClick={addItem}
          className="flex items-center gap-1 text-xs text-primary hover:text-[#8a4de6] font-medium px-2 py-1 rounded-lg hover:bg-primary/5 transition-colors"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {data.length === 0 && (
        <div className="text-center py-8 text-gray-400 text-sm">
          <p>No entries yet. Click "Add" to get started.</p>
        </div>
      )}

      {data.map((item, index) => (
        <div key={item._id || index} className="relative border border-gray-100 rounded-xl p-4 bg-gray-50/50 group">
          <button
            onClick={() => removeItem(index)}
            className="absolute top-2 right-2 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
          >
            <Trash2 size={14} />
          </button>
          <div className="grid grid-cols-2 gap-3">
            {fields.map((field) => (
              <div key={field.key} className={field.fullWidth ? "col-span-2" : ""}>
                <label className={labelClass}>{field.label}</label>
                {field.type === "textarea" ? (
                  <textarea
                    className={`${inputClass} min-h-[60px] resize-y`}
                    value={item[field.key] || ""}
                    onChange={(e) => updateItem(index, field.key, e.target.value)}
                    placeholder={field.placeholder || ""}
                    rows={2}
                  />
                ) : (
                  <input
                    className={inputClass}
                    type={field.type || "text"}
                    value={item[field.key] || ""}
                    onChange={(e) => updateItem(index, field.key, e.target.value)}
                    placeholder={field.placeholder || ""}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// --- Skills Editor ---
function SkillsEditor({ data, onChange }) {
  const [newSkill, setNewSkill] = React.useState("");

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (trimmed && !data.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...data, { name: trimmed, _id: uuidv4() }]);
      setNewSkill("");
    }
  };

  const removeSkill = (index) => {
    onChange(data.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4 p-4">
      <h3 className="font-semibold text-base text-gray-800">Skills</h3>

      <div className="flex gap-2">
        <input
          className={inputClass}
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addSkill()}
          placeholder="Type a skill and press Enter..."
        />
        <button
          onClick={addSkill}
          className="flex items-center gap-1 bg-primary text-white text-xs font-medium px-4 py-2 rounded-lg hover:bg-[#8a4de6] transition-colors shrink-0"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {data.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {data.map((skill, index) => (
            <span
              key={skill._id || index}
              className="flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-full text-xs font-medium group"
            >
              {skill.name}
              <button
                onClick={() => removeSkill(index)}
                className="text-primary/40 hover:text-red-500 transition-colors"
              >
                <Trash2 size={11} />
              </button>
            </span>
          ))}
        </div>
      )}

      {data.length === 0 && (
        <p className="text-center text-gray-400 text-sm py-4">
          Add your technical and soft skills
        </p>
      )}
    </div>
  );
}

// --- Field Definitions ---
const WORK_FIELDS = [
  { key: "role", label: "Job Title", placeholder: "Software Engineer" },
  { key: "company", label: "Company", placeholder: "Google" },
  { key: "startDate", label: "Start Date", placeholder: "Jan 2023" },
  { key: "endDate", label: "End Date", placeholder: "Present" },
  { key: "description", label: "Description", type: "textarea", fullWidth: true, placeholder: "Describe your responsibilities and achievements..." },
];

const EDU_FIELDS = [
  { key: "degree", label: "Degree", placeholder: "B.Tech in Computer Science" },
  { key: "institution", label: "Institution", placeholder: "IIT Bangalore" },
  { key: "startDate", label: "Start Date", placeholder: "Aug 2019" },
  { key: "endDate", label: "End Date", placeholder: "May 2023" },
  { key: "gpa", label: "GPA / Percentage", placeholder: "9.2 / 10" },
];

const PROJECT_FIELDS = [
  { key: "title", label: "Project Title", placeholder: "E-Commerce Platform" },
  { key: "techStack", label: "Tech Stack", placeholder: "React, Node.js, MongoDB" },
  { key: "link", label: "Project Link", placeholder: "https://github.com/..." },
  { key: "description", label: "Description", type: "textarea", fullWidth: true, placeholder: "Brief description of the project..." },
];

const CERT_FIELDS = [
  { key: "name", label: "Certification Name", placeholder: "AWS Solutions Architect" },
  { key: "issuer", label: "Issuing Organization", placeholder: "Amazon Web Services" },
  { key: "date", label: "Date", placeholder: "Mar 2024" },
];

const LANG_FIELDS = [
  { key: "name", label: "Language", placeholder: "English" },
  { key: "proficiency", label: "Proficiency", placeholder: "Native / Fluent / Intermediate" },
];

const CUSTOM_FIELDS = [
  { key: "title", label: "Title", placeholder: "E.g. First Place Hackathon" },
  { key: "subtitle", label: "Subtitle / Date", placeholder: "E.g. Nov 2023" },
  { key: "description", label: "Description", type: "textarea", fullWidth: true, placeholder: "Description or details..." },
];

// --- Custom Section Editor ---
function CustomSectionEditor({ data, onChange }) {
  const handleTitleChange = (e) => {
    onChange({ ...data, sectionTitle: e.target.value });
  };

  const handleItemsChange = (newItems) => {
    onChange({ ...data, items: newItems });
  };

  return (
    <div className="flex flex-col">
      <div className="p-4 border-b border-gray-100 bg-white sticky top-0 z-10">
        <label className={labelClass}>Section Title</label>
        <input 
          className={inputClass} 
          value={data.sectionTitle || "Custom Section"} 
          onChange={handleTitleChange} 
          placeholder="e.g. Volunteer Work, Extra Curriculars" 
        />
        <p className="text-[10px] text-gray-400 mt-1">This title will be displayed as the section header on your resume.</p>
      </div>
      <ArrayEditor 
        title="Items" 
        fields={CUSTOM_FIELDS} 
        data={data.items || []} 
        onChange={handleItemsChange} 
      />
    </div>
  );
}

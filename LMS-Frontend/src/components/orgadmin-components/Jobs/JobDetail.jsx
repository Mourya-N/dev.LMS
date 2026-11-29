import React, { useState } from 'react';
import { statusColors, locationColors, CURRENT_ADMIN_ID } from '../../../data/mockData';
import { useAuth } from '../../../context/AuthContext';
import axiosInstance from '../../../utils/axiosInstance';

const fmt = (n) => n >= 1000 ? `₹${(n / 1000).toFixed(0)}k` : `₹${n}`;
const fmtDate = (s) => new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const parseManualNote = (noteText) => {
  if (!noteText) return null;
  const normalizedText = noteText.replace(/\r\n/g, "\n");
  if (!normalizedText.includes("--- MANUAL APPLICATION WIZARD DETAILS ---")) {
    return null;
  }
  
  const getSection = (startKeyword, endKeyword) => {
    const startIdx = normalizedText.indexOf(startKeyword);
    if (startIdx === -1) return "N/A";
    const startOffset = startIdx + startKeyword.length;
    if (endKeyword) {
      const endIdx = normalizedText.indexOf(endKeyword, startOffset);
      if (endIdx !== -1) {
        return normalizedText.substring(startOffset, endIdx).trim();
      }
    }
    return normalizedText.substring(startOffset).trim();
  };

  const hasAdminComments = normalizedText.includes("--- ADMIN COMMENTS ---");
  const disclosuresEnd = hasAdminComments ? "\n\n--- ADMIN COMMENTS ---" : null;

  const address = getSection("ADDRESS DETAILS:\n", "\n\nWORK EXPERIENCE:");
  const experience = getSection("WORK EXPERIENCE:\n", "\n\nEDUCATION DETAILS:");
  const education = getSection("EDUCATION DETAILS:\n", "\n\nAPPLICATION QUESTIONS:");
  const questions = getSection("APPLICATION QUESTIONS:\n", "\n\nVOLUNTARY DISCLOSURES:");
  const disclosures = getSection("VOLUNTARY DISCLOSURES:\n", disclosuresEnd);
  const adminComments = hasAdminComments 
    ? getSection("--- ADMIN COMMENTS ---\n", null) 
    : "";

  return { address, experience, education, questions, disclosures, adminComments };
};

const StatusDropdown = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const options = ['Pending', 'Under Review', 'Accepted', 'Rejected'];
  const style = statusColors[value] || statusColors.Pending;
  return (
    <div style={{ position: 'relative' }}>
      <button onClick={() => setOpen(!open)} style={{ background: style.bg, color: style.text, border: 'none', borderRadius: 99, padding: '4px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
        {value}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9" /></svg>
      </button>
      {open && (
        <div style={{ position: 'absolute', top: '110%', left: 0, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.12)', zIndex: 200, minWidth: 150 }}>
          {options.map(o => {
            const s = statusColors[o];
            return (
              <div key={o} onClick={() => { onChange(o); setOpen(false); }} style={{ padding: '8px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ background: s.bg, color: s.text, borderRadius: 99, padding: '2px 8px', fontSize: 12, fontWeight: 500 }}>{o}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const FilterDropdown = ({ label, options, value, onChange }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <button onClick={() => setOpen(!open)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', border: '1px solid #d1d5db', borderRadius: 8, background: '#fff', fontSize: 14, color: '#374151', cursor: 'pointer' }}>
        {value || label}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9" /></svg>
      </button>
      {open && (
        <div style={{ position: 'absolute', top: '110%', right: 0, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 100, minWidth: 160 }}>
          <div onClick={() => { onChange(''); setOpen(false); }} style={{ padding: '9px 14px', fontSize: 13, color: '#6b7280', cursor: 'pointer' }}>All</div>
          {options.map(o => (
            <div key={o} onClick={() => { onChange(o); setOpen(false); }} style={{ padding: '9px 14px', fontSize: 13, color: '#374151', cursor: 'pointer', background: value === o ? '#f5f3ff' : 'transparent' }}>{o}</div>
          ))}
        </div>
      )}
    </div>
  );
};
const NonOwnerView = ({ job, savedJobs, onSave, jobs, onViewDetails, fmt, fmtDate }) => {
  const [activeTab, setActiveTab] = React.useState('Job Description');
  const similarJobs = jobs ? jobs.filter(j => j.id !== job.id && (j.jobType === job.jobType || j.locationType === job.locationType)).slice(0, 3) : [];
  const isSaved = savedJobs && savedJobs.includes(job.id);
  return (
    <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
      <div style={{ flex: 1 }}>
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb' }}>
            {['Job Description', 'About Company'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: '14px 24px', border: 'none', background: 'none', fontSize: 14, fontWeight: 500, cursor: 'pointer', color: activeTab === tab ? '#8b5cf6' : '#6b7280', borderBottom: activeTab === tab ? '2px solid #8b5cf6' : '2px solid transparent', marginBottom: -1 }}>
                {tab}
              </button>
            ))}
          </div>
          <div style={{ padding: 24 }}>
            {activeTab === 'Job Description' ? (
              <div style={{ columnCount: 2, columnGap: '40px' }}>
                <div style={{ marginBottom: 20 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 8, breakAfter: 'avoid' }}>About the Role</div>
                  <div style={{ fontSize: 14, color: '#374151', lineHeight: 1.7, whiteSpace: 'pre-line' }}>{job.description}</div>
                </div>
                {job.responsibilities && (
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 8, breakAfter: 'avoid' }}>Responsibilities</div>
                    <div style={{ fontSize: 14, color: '#374151', lineHeight: 1.7, whiteSpace: 'pre-line' }}>{job.responsibilities}</div>
                  </div>
                )}
                {job.requirements && (
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 8, breakAfter: 'avoid' }}>Requirements</div>
                    <div style={{ fontSize: 14, color: '#374151', lineHeight: 1.7, whiteSpace: 'pre-line' }}>{job.requirements}</div>
                  </div>
                )}
                <div style={{ breakInside: 'avoid' }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 10 }}>Skills Required</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {job.skills.map(s => <span key={s} style={{ background: '#ede9fe', color: '#6d28d9', borderRadius: 99, padding: '5px 14px', fontSize: 13, fontWeight: 500 }}>{s}</span>)}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, padding: 16, background: '#f9fafb', borderRadius: 10 }}>
                  <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#ede9fe', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 22 }}>{job.companyInitial}</div>
                  <div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#111827' }}>{job.company}</div>
                    <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>{job.location}</div>
                    <span style={{ background: '#d1fae5', color: '#065f46', borderRadius: 99, padding: '2px 10px', fontSize: 12, fontWeight: 500, display: 'inline-block', marginTop: 6 }}>✓ Verified</span>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {[
                    ['Industry', job.industry || 'N/A'],
                    ['Company size', job.companySize || 'N/A'],
                    ['Founded', job.founded || 'N/A'],
                    ['Headquarters', job.location || 'Remote']
                  ].map(([k, v]) => (
                    <div key={k} style={{ background: '#f9fafb', borderRadius: 8, padding: 12 }}>
                      <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>{k}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div style={{ width: 300, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 4 }}>Salary</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: '#8b5cf6', marginBottom: 4 }}>{job.salary ? `₹${job.salary} LPA` : (job.salaryMin ? `${fmt(job.salaryMin)} – ${fmt(job.salaryMax)}` : 'N/A')}</div>
          <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 20 }}>{job.salary ? 'Lakhs Per Annum' : 'per year'}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
            {[['Deadline', fmtDate(job.deadline)], ['Openings', `${job.openings} position${job.openings !== 1 ? 's' : ''}`], ['Job Type', job.jobType], ['Applicants', `${job.applicants?.length || job.applicantCount || 0} applied`]].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: '#6b7280' }}>{k}</span>
                <span style={{ fontWeight: 600, color: '#111827' }}>{v}</span>
              </div>
            ))}
          </div>
          <button onClick={() => onSave && onSave(job.id)} style={{ width: '100%', padding: '10px 0', border: '2px solid #8b5cf6', borderRadius: 8, background: isSaved ? '#8b5cf6' : '#fff', color: isSaved ? '#fff' : '#8b5cf6', fontWeight: 600, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
            {isSaved ? 'Saved' : 'Save Job'}
          </button>
        </div>
        {similarJobs.length > 0 && (
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 16 }}>Similar Jobs</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {similarJobs.map(j => (
                <div key={j.id} onClick={() => onViewDetails && onViewDetails(j.id)} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', paddingBottom: 12, borderBottom: '1px solid #f3f4f6' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#ede9fe', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0 }}>{j.companyInitial}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{j.title}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>{j.company}</div>
                    <div style={{ fontSize: 12, color: '#8b5cf6', fontWeight: 500 }}>{j.salary ? `₹${j.salary} LPA` : (j.salaryMin ? `${fmt(j.salaryMin)}–${fmt(j.salaryMax)}` : 'N/A')} · {j.locationType}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default function JobDetail({ job, onBack, onEdit, onClose, jobs, setJobs, savedJobs, onSave, onViewDetails }) {
  const { auth } = useAuth();
  const adminId = auth?.adminId || CURRENT_ADMIN_ID;

  const [expandedRow, setExpandedRow] = useState(null);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [descExpanded, setDescExpanded] = useState(false);
  const [applicants, setApplicants] = useState(job.applicants || []);
  const [notes, setNotes] = useState({});
  const [selectedStudentForModal, setSelectedStudentForModal] = useState(null);

  const isOwner = job.adminId === adminId;

  const downloadResume = async (applicant) => {
    if (!applicant.resumeUrl) {
      alert("No resume available for this applicant.");
      return;
    }
    // If the resume is hosted externally (Cloudinary, S3, etc.), open directly
    if (applicant.resumeUrl.startsWith("http://") || applicant.resumeUrl.startsWith("https://")) {
      window.open(applicant.resumeUrl, '_blank');
      return;
    }
    // For local file paths, download via the backend API
    try {
      const response = await axiosInstance.get(`/jobs/applicants/${applicant.id}/download-resume`, {
        responseType: 'blob'
      });
      // Ensure we create the blob with the correct MIME type for PDF
      const contentType = response.headers['content-type'] || 'application/pdf';
      const file = new Blob([response.data], { type: contentType });
      // Validate the blob has actual content
      if (file.size < 50) {
        alert("Resume file appears to be empty or corrupted.");
        return;
      }
      const fileURL = URL.createObjectURL(file);
      window.open(fileURL, '_blank');
    } catch (err) {
      console.error("Failed to download resume:", err);
      alert("Resume not found or failed to load.");
    }
  };

  const updateApplicantStatus = async (id, status) => {
    try {
      await axiosInstance.put(`/jobs/applicants/${id}/status`, { status });
      setApplicants(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    } catch (err) {
      console.error("Failed to update status:", err);
      alert("Failed to update status");
    }
  };

  const saveNote = async (id) => {
    try {
      const applicant = applicants.find(a => a.id === id);
      const noteText = notes[id] !== undefined ? notes[id] : '';
      
      let finalNoteText = noteText;
      
      if (applicant.note && applicant.note.includes("--- MANUAL APPLICATION WIZARD DETAILS ---")) {
        const manualDetailsPart = applicant.note.split("--- ADMIN COMMENTS ---")[0].trim();
        finalNoteText = `${manualDetailsPart}\n\n--- ADMIN COMMENTS ---\n${noteText}`;
      }
      
      await axiosInstance.put(`/jobs/applicants/${id}/note`, { note: finalNoteText });
      
      // Update local state with the combined note
      setApplicants(prev => prev.map(a => a.id === id ? { ...a, note: finalNoteText } : a));
      alert('Note saved!');
    } catch (err) {
      console.error("Failed to save note:", err);
      alert("Failed to save note");
    }
  };

  const filtered = applicants.filter(a => {
    const matchSearch = a.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const toggleSelect = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const toggleAll = () => setSelected(prev => prev.length === filtered.length ? [] : filtered.map(a => a.id));

  const bulkAccept = async () => {
    try {
      await Promise.all(selected.map(id => axiosInstance.put(`/jobs/applicants/${id}/status`, { status: 'Accepted' })));
      setApplicants(prev => prev.map(a => selected.includes(a.id) ? { ...a, status: 'Accepted' } : a));
      setSelected([]);
    } catch (err) {
      console.error("Failed to bulk accept:", err);
      alert("Failed to update status for some applicants");
    }
  };

  const bulkReject = async () => {
    try {
      await Promise.all(selected.map(id => axiosInstance.put(`/jobs/applicants/${id}/status`, { status: 'Rejected' })));
      setApplicants(prev => prev.map(a => selected.includes(a.id) ? { ...a, status: 'Rejected' } : a));
      setSelected([]);
    } catch (err) {
      console.error("Failed to bulk reject:", err);
      alert("Failed to update status for some applicants");
    }
  };

  const exportCSV = () => {
    const rows = [['Name', 'Email', 'Applied', 'Skills', 'Status']];
    applicants.forEach(a => rows.push([a.name, a.email, a.appliedDate || a.applied, a.skills.join(';'), a.status]));
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'applicants.csv'; a.click();
  };

  const locationStyle = locationColors[job.locationType] || locationColors.Remote;

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#6b7280', marginBottom: 16 }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', fontSize: 13, padding: 0 }}>Jobs</button>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
        <span style={{ color: '#374151', fontWeight: 500 }}>{job.title}</span>
      </div>

      {/* Job Detail Card */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16, marginBottom: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', margin: 0 }}>{job.title}</h2>
              <span style={{
                background: job.status === 'Closed' ? '#fee2e2' : '#d1fae5',
                color: job.status === 'Closed' ? '#991b1b' : '#065f46',
                borderRadius: 99,
                padding: '2px 10px',
                fontSize: 12,
                fontWeight: 600
              }}>
                {job.status || 'Active'}
              </span>
            </div>
            <div style={{ fontSize: 14, color: '#6b7280' }}>{job.company} · {job.location}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: '#111827', marginBottom: 6 }}>{job.salary ? `₹${job.salary} LPA` : (job.salaryMin ? `${fmt(job.salaryMin)} – ${fmt(job.salaryMax)}/year` : 'Not specified')}</div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#6b7280' }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                {fmtDate(job.deadline)}
              </div>
              <span style={{ background: '#ede9fe', color: '#6d28d9', borderRadius: 99, padding: '3px 12px', fontSize: 13, fontWeight: 500 }}>{applicants.length} applicants</span>
              {isOwner && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => onEdit(job.id)} style={{ padding: '7px 16px', background: '#fff', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 13, color: '#374151', cursor: 'pointer', fontWeight: 500 }}>Edit job</button>
                  {job.status !== 'Closed' ? (
                    <button onClick={() => onClose(job.id)} style={{ padding: '7px 16px', background: '#fff', border: '1px solid #fca5a5', borderRadius: 8, fontSize: 13, color: '#dc2626', cursor: 'pointer', fontWeight: 500 }}>Close job</button>
                  ) : (
                    <button disabled style={{ padding: '7px 16px', background: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 13, color: '#9ca3af', cursor: 'not-allowed', fontWeight: 500 }}>Closed</button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          <span style={{ background: locationStyle.bg, color: locationStyle.text, borderRadius: 99, padding: '4px 12px', fontSize: 13, fontWeight: 500 }}>{job.locationType}</span>
          <span style={{ background: '#f3f4f6', color: '#374151', borderRadius: 99, padding: '4px 12px', fontSize: 13 }}>{job.jobType}</span>
          <span style={{ background: '#f3f4f6', color: '#374151', borderRadius: 99, padding: '4px 12px', fontSize: 13 }}>{job.experience}</span>
        </div>

        <div style={{ fontSize: 14, color: '#374151', lineHeight: 1.7, margin: 0 }}>
          {descExpanded ? (
            <div style={{ columnCount: 2, columnGap: '40px' }}>
              <div style={{ whiteSpace: 'pre-line', marginBottom: '16px' }}>
                {job.description}
              </div>
              {job.responsibilities && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontWeight: 700, color: '#111827', marginBottom: 8, breakAfter: 'avoid' }}>Responsibilities</div>
                  <div style={{ whiteSpace: 'pre-line' }}>{job.responsibilities}</div>
                </div>
              )}
              {job.requirements && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontWeight: 700, color: '#111827', marginBottom: 8, breakAfter: 'avoid' }}>Requirements</div>
                  <div style={{ whiteSpace: 'pre-line' }}>{job.requirements}</div>
                </div>
              )}
            </div>
          ) : (
            <p style={{ margin: 0 }}>{`${job.description.slice(0, 180)}...`}</p>
          )}
          <button onClick={() => setDescExpanded(!descExpanded)} style={{ background: 'none', border: 'none', color: '#8b5cf6', fontSize: 14, cursor: 'pointer', fontWeight: 500, padding: '0 4px', marginTop: 4 }}>
            {descExpanded ? 'Show less' : 'Read more'}
          </button>
        </div>
      </div>
      {!isOwner && (
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <NonOwnerView job={job} savedJobs={savedJobs} onSave={onSave} jobs={jobs} onViewDetails={onViewDetails} fmt={fmt} fmtDate={fmtDate} />
          </div>
        </div>
      )}
      {/* Applicants Table */}
      {isOwner && (
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden' }}>
          {/* Table Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', flexWrap: 'wrap', gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#111827' }}>Applicants ({applicants.length})</h3>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search applicants..." style={{ padding: '8px 12px 8px 32px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 13, outline: 'none', width: 200 }} />
              </div>
              <FilterDropdown label="Status" options={['Pending', 'Under Review', 'Accepted', 'Rejected']} value={statusFilter} onChange={setStatusFilter} />
              <button onClick={exportCSV} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', border: '1px solid #d1d5db', borderRadius: 8, background: '#fff', fontSize: 13, color: '#374151', cursor: 'pointer' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                Download Applicants List
              </button>
            </div>
          </div>

          {/* Bulk action bar */}
          {selected.length > 0 && (
            <div style={{ background: '#ede9fe', padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#374151' }}>{selected.length} selected</span>
              <button onClick={bulkAccept} style={{ padding: '5px 14px', border: '1px solid #059669', borderRadius: 6, background: '#fff', color: '#059669', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>Accept all</button>
              <button onClick={bulkReject} style={{ padding: '5px 14px', border: '1px solid #dc2626', borderRadius: 6, background: '#fff', color: '#dc2626', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>Reject all</button>
              <button onClick={() => setSelected([])} style={{ background: 'none', border: 'none', color: '#8b5cf6', fontSize: 13, cursor: 'pointer', fontWeight: 500 }}>Clear</button>
            </div>
          )}

          {/* Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                  <th style={{ padding: '12px 16px', width: 40 }}>
                    <input type="checkbox" checked={selected.length === filtered.length && filtered.length > 0} onChange={toggleAll} style={{ accentColor: '#8b5cf6', width: 16, height: 16, cursor: 'pointer' }} />
                  </th>
                  {['Name', 'Applied', 'Skills', 'Resume', 'LinkedIn', 'Status', 'Actions'].map(col => (
                    <th key={col} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 13, fontWeight: 500, color: '#6b7280', whiteSpace: 'nowrap' }}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((applicant) => (
                  <React.Fragment key={applicant.id}>
                    <tr style={{ borderBottom: '1px solid #f3f4f6', cursor: 'pointer' }} onClick={() => setExpandedRow(expandedRow === applicant.id ? null : applicant.id)}>
                      <td style={{ padding: '14px 16px' }} onClick={e => e.stopPropagation()}>
                        <input type="checkbox" checked={selected.includes(applicant.id)} onChange={() => toggleSelect(applicant.id)} style={{ accentColor: '#8b5cf6', width: 16, height: 16, cursor: 'pointer' }} />
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#ede9fe', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 12, flexShrink: 0 }}>
                            {applicant.initials || (applicant.name ? applicant.name.split(" ").map(n => n[0]).join("").toUpperCase() : "ST")}
                          </div>
                          {applicant.note && applicant.note.includes("--- MANUAL APPLICATION WIZARD DETAILS ---") ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedStudentForModal(applicant);
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                margin: 0,
                                textAlign: 'left',
                                cursor: 'pointer',
                                fontSize: 14,
                                fontWeight: 600,
                                color: '#8b5cf6',
                                textDecoration: 'underline',
                                display: 'inline-block'
                              }}
                            >
                              {applicant.name}
                            </button>
                          ) : (
                            <span style={{ fontSize: 14, fontWeight: 500, color: '#111827' }}>{applicant.name}</span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px', fontSize: 13, color: '#6b7280', whiteSpace: 'nowrap' }}>{fmtDate(applicant.appliedDate || applicant.applied)}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {applicant.skills.map(s => <span key={s} style={{ background: '#f3f4f6', color: '#374151', borderRadius: 99, padding: '2px 8px', fontSize: 12 }}>{s}</span>)}
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        {applicant.resumeUrl ? (
                          <button onClick={e => { e.stopPropagation(); downloadResume(applicant); }} style={{ background: 'none', border: 'none', color: '#8b5cf6', fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 500 }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                            View
                          </button>
                        ) : (
                          <span style={{ fontSize: 13, color: '#9ca3af' }}>No Resume</span>
                        )}
                      </td>
                      <td style={{ padding: '14px 16px' }} onClick={e => e.stopPropagation()}>
                        {applicant.linkedin && applicant.linkedin.trim() !== "" && applicant.linkedin !== "linkedin.com/in/student" ? (
                          <a href={applicant.linkedin.startsWith("http") ? applicant.linkedin : `https://${applicant.linkedin}`} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#8b5cf6', fontSize: 13, textDecoration: 'none', fontWeight: 500 }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
                            Profile
                          </a>
                        ) : (
                          <span style={{ fontSize: 13, color: '#9ca3af' }}>N/A</span>
                        )}
                      </td>
                      <td style={{ padding: '14px 16px' }} onClick={e => e.stopPropagation()}>
                        <StatusDropdown value={applicant.status} onChange={(s) => updateApplicantStatus(applicant.id, s)} />
                      </td>
                      <td style={{ padding: '14px 16px' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button onClick={() => updateApplicantStatus(applicant.id, 'Accepted')} style={{ width: 30, height: 30, border: '1px solid #e5e7eb', borderRadius: 6, background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280' }} title="Accept">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                          </button>
                          <button onClick={() => updateApplicantStatus(applicant.id, 'Rejected')} style={{ width: 30, height: 30, border: '1px solid #e5e7eb', borderRadius: 6, background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280' }} title="Reject">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                          </button>
                          <button onClick={() => setExpandedRow(expandedRow === applicant.id ? null : applicant.id)} style={{ width: 30, height: 30, border: '1px solid #e5e7eb', borderRadius: 6, background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280' }} title="More">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                    {(() => {
                      const parsed = parseManualNote(applicant.note);
                      const displayNote = parsed ? parsed.adminComments : (applicant.note || "");
                      
                      return expandedRow === applicant.id && (
                        <tr>
                          <td colSpan={8} style={{ padding: 0 }}>
                            <div style={{ background: '#f5f3ff', borderLeft: '3px solid #8b5cf6', padding: '20px 24px', display: 'flex', gap: 40, flexWrap: 'wrap' }}>
                              <div style={{ flex: 1, minWidth: 280 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#ede9fe', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 16 }}>{applicant.initials}</div>
                                  <div>
                                    <div style={{ fontWeight: 600, fontSize: 15, color: '#111827' }}>{applicant.name}</div>
                                    <div style={{ fontSize: 13, color: '#6b7280' }}>Applied {fmtDate(applicant.applied || applicant.appliedDate)}</div>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#374151' }}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
                                    {applicant.email}
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#374151' }}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.23a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                                    {applicant.phone}
                                  </div>
                                  <a href={applicant.linkedin} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#8b5cf6', textDecoration: 'none' }}>
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
                                    LinkedIn profile
                                  </a>
                                </div>

                                {parsed && (
                                  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f3f4f6', paddingBottom: 6 }}>
                                      <div style={{ fontSize: 14, fontWeight: 700, color: '#4b5563' }}>Manually Applied Details</div>
                                      <button
                                        onClick={() => setSelectedStudentForModal(applicant)}
                                        style={{
                                          background: '#ede9fe',
                                          color: '#7c3aed',
                                          border: 'none',
                                          borderRadius: 6,
                                          padding: '4px 10px',
                                          fontSize: 12,
                                          fontWeight: 600,
                                          cursor: 'pointer'
                                        }}
                                      >
                                        View Full Form
                                      </button>
                                    </div>
                                    
                                    <div>
                                      <span style={{ fontSize: 10, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>Address</span>
                                      <div style={{ fontSize: 12, color: '#374151', marginTop: 2, whiteSpace: 'pre-line' }}>{parsed.address}</div>
                                    </div>
                                    
                                    <div>
                                      <span style={{ fontSize: 10, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>Experience</span>
                                      <div style={{ fontSize: 12, color: '#374151', marginTop: 2, whiteSpace: 'pre-line' }}>{parsed.experience}</div>
                                    </div>
                                    
                                    <div>
                                      <span style={{ fontSize: 10, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>Education</span>
                                      <div style={{ fontSize: 12, color: '#374151', marginTop: 2, whiteSpace: 'pre-line' }}>{parsed.education}</div>
                                    </div>
                                    
                                    <div>
                                      <span style={{ fontSize: 10, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>Questions</span>
                                      <div style={{ fontSize: 12, color: '#374151', marginTop: 2, whiteSpace: 'pre-line' }}>{parsed.questions}</div>
                                    </div>
                                    
                                    <div>
                                      <span style={{ fontSize: 10, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase' }}>Disclosures</span>
                                      <div style={{ fontSize: 12, color: '#374151', marginTop: 2, whiteSpace: 'pre-line' }}>{parsed.disclosures}</div>
                                    </div>
                                  </div>
                                )}
                              </div>
                              <div style={{ flex: 2, minWidth: 240 }}>
                                <div style={{ marginBottom: 12 }}>
                                  <div style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Skills</div>
                                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                    {applicant.skills.map(s => <span key={s} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 99, padding: '3px 10px', fontSize: 12 }}>{s}</span>)}
                                  </div>
                                </div>
                                <div>
                                  <div style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>Internal notes</div>
                                  <textarea
                                    value={notes[applicant.id] !== undefined ? notes[applicant.id] : displayNote}
                                    onChange={e => setNotes(prev => ({ ...prev, [applicant.id]: e.target.value }))}
                                    placeholder="Add a private note about this applicant..."
                                    style={{ width: '100%', minHeight: 90, padding: 10, border: '1px solid #d1d5db', borderRadius: 8, fontSize: 13, resize: 'vertical', outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
                                  />
                                  <button onClick={() => saveNote(applicant.id)} style={{ marginTop: 8, background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                                    Save note
                                  </button>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })()}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: '#6b7280', fontSize: 14 }}>No applicants found.</div>
            )}
          </div>
        </div>
      )}

      {selectedStudentForModal && (() => {
        const parsedData = parseManualNote(selectedStudentForModal.note);
        if (!parsedData) return null;
        
        return (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1100,
            padding: 20
          }} onClick={() => setSelectedStudentForModal(null)}>
            <div style={{
              background: '#fff',
              borderRadius: 16,
              width: '100%',
              maxWidth: 850,
              maxHeight: '85vh',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }} onClick={e => e.stopPropagation()}>
              {/* Header */}
              <div style={{
                background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
                color: '#fff',
                padding: '24px 32px',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', color: '#c7d2fe', textTransform: 'uppercase', marginBottom: 4 }}>Manual Application Form</div>
                  <h3 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{selectedStudentForModal.name}</h3>
                  <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 13, flexWrap: 'wrap', color: '#e0e7ff' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
                      {selectedStudentForModal.email}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.23a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                      {selectedStudentForModal.phone}
                    </span>
                    {selectedStudentForModal.linkedin && (
                      <a href={selectedStudentForModal.linkedin} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#a5b4fc', textDecoration: 'none', fontWeight: 500 }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
                        LinkedIn
                      </a>
                    )}
                  </div>
                </div>
                <button onClick={() => setSelectedStudentForModal(null)} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'background 0.2s' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                </button>
              </div>

              {/* Body */}
              <div style={{
                padding: '32px',
                overflowY: 'auto',
                background: '#f8fafc',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 24,
                boxSizing: 'border-box'
              }}>
                {/* Left Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                  {/* Address Details Card */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f1f5f9', paddingBottom: 10, marginBottom: 14 }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Address Details</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13, color: '#475569', lineHeight: 1.5 }}>
                      <div style={{ whiteSpace: 'pre-line' }}>{parsedData.address}</div>
                    </div>
                  </div>

                  {/* Education Details Card */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f1f5f9', paddingBottom: 10, marginBottom: 14 }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" /></svg>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Education</span>
                    </div>
                    <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                      {parsedData.education}
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                  {/* Work Experience Card */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f1f5f9', paddingBottom: 10, marginBottom: 14 }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /></svg>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Work Experience</span>
                    </div>
                    <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                      {parsedData.experience}
                    </div>
                  </div>

                  {/* Questions & Disclosures Card */}
                  <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #f1f5f9', paddingBottom: 10, marginBottom: 14 }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Questions & Disclosures</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: 13, color: '#475569', lineHeight: 1.5 }}>
                      <div>
                        <div style={{ fontWeight: 600, color: '#334155', marginBottom: 4 }}>Application Questions:</div>
                        <div style={{ whiteSpace: 'pre-line' }}>{parsedData.questions}</div>
                      </div>
                      <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 10 }}>
                        <div style={{ fontWeight: 600, color: '#334155', marginBottom: 4 }}>Voluntary Disclosures:</div>
                        <div style={{ whiteSpace: 'pre-line' }}>{parsedData.disclosures}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div style={{
                padding: '16px 32px',
                borderTop: '1px solid #e2e8f0',
                background: '#fff',
                display: 'flex',
                justifyContent: 'flex-end',
                boxSizing: 'border-box'
              }}>
                <button
                  onClick={() => setSelectedStudentForModal(null)}
                  style={{
                    background: '#8b5cf6',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 8,
                    padding: '10px 24px',
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 4px 6px -1px rgba(139, 92, 246, 0.2)',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#7c3aed'}
                  onMouseLeave={e => e.currentTarget.style.background = '#8b5cf6'}
                >
                  Close
                </button>
              </div>
            </div>
            <style>{`
              @keyframes slideUp {
                from { transform: translateY(20px); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
              }
            `}</style>
          </div>
        );
      })()}
    </div>
  );
}

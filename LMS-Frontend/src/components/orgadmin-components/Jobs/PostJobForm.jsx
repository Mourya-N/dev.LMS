import React, { useState } from 'react';
import { locationColors } from '../../../data/mockData';
import * as JobService from '../../../services/JobService';

const fmt = (n) => n >= 1000 ? `₹${(n / 1000).toFixed(0)}k` : n ? `₹${n}` : '';
const fmtDeadline = (s) => s ? new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Jul 30, 2026';

const FormInput = ({ label, children }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6 }}>{label}</label>
    {children}
  </div>
);

const inputStyle = { width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', color: '#374151' };

const SelectInput = ({ value, onChange, options }) => (
  <select value={value} onChange={e => onChange(e.target.value)} style={{ ...inputStyle, appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: 36 }}>
    {options.map(o => <option key={o.value || o} value={o.value || o}>{o.label || o}</option>)}
  </select>
);

const SKILL_OPTIONS = ['React', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Django', 'PostgreSQL', 'GraphQL', 'Vue.js', 'CSS', 'Swift', 'Kotlin', 'AWS', 'Docker', 'Figma', 'Redux', 'Next.js', 'Tailwind'];

const CustomModal = ({ isOpen, title, message, onConfirm }) => {
  if (!isOpen) return null;
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(15, 23, 42, 0.6)',
      backdropFilter: 'blur(6px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      animation: 'fadeIn 0.2s ease-out',
    }}>
      <div style={{
        background: '#fff',
        borderRadius: 16,
        padding: 24,
        width: '100%',
        maxWidth: 400,
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        animation: 'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}>
        <h3 style={{
          margin: '0 0 8px 0',
          fontSize: 18,
          fontWeight: 700,
          color: '#1e293b',
        }}>{title}</h3>
        <p style={{
          margin: '0 0 24px 0',
          fontSize: 14,
          color: '#64748b',
          lineHeight: 1.5,
        }}>{message}</p>
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
        }}>
          <button
            onClick={onConfirm}
            style={{
              padding: '9px 20px',
              border: 'none',
              borderRadius: 8,
              background: '#8b5cf6',
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 4px 6px -1px rgba(139, 92, 246, 0.2)',
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
          >
            OK
          </button>
        </div>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default function PostJobForm({ onCancel, onSubmit, editJob = null, defaultCompanyName = 'Your Company' }) {
  const isEdit = !!editJob;
  const [showDetailPreview, setShowDetailPreview] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [errorAlert, setErrorAlert] = useState({ isOpen: false, title: '', message: '' });

  const showAlert = (title, message) => {
    setErrorAlert({ isOpen: true, title, message });
  };

  const closeAlert = () => {
    setErrorAlert(prev => ({ ...prev, isOpen: false }));
  };

  const [form, setForm] = useState({
    title: editJob?.title || '',
    company: editJob?.company || defaultCompanyName,
    companySize: editJob?.companySize || '',
    industry: editJob?.industry || '',
    founded: editJob?.founded || '',
    jobType: editJob?.jobType || 'Full Time',
    experience: editJob?.experience || '3-5 yrs',
    locationType: editJob?.locationType || 'Remote',
    location: editJob?.location || '',
    description: editJob?.description || '',
    responsibilities: editJob?.responsibilities || '',
    requirements: editJob?.requirements || '',
    skills: editJob?.skills || ['React', 'TypeScript', 'Node.js'],
    skillInput: '',
    salary: editJob?.salary || '',
    openings: editJob?.openings || '',
    deadline: editJob?.deadline || '',
    urgent: editJob?.urgent || false,
    jdPdf: null,
  });

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handlePdfExtract = async (file) => {
    setIsExtracting(true);
    try {
      const res = await JobService.extractPdf(file);
      const data = res.data;
      setForm(prev => ({
        ...prev,
        title: data.title || prev.title,
        company: data.company || prev.company,
        location: data.location || prev.location,
        locationType: data.locationType || prev.locationType,
        jobType: data.jobType || prev.jobType,
        experience: data.experience || prev.experience,
        companySize: data.companySize || prev.companySize,
        industry: data.industry || prev.industry,
        founded: data.founded || prev.founded,
        salary: data.salary !== null && data.salary !== undefined ? String(data.salary) : prev.salary,
        skills: data.skills && data.skills.length > 0 ? data.skills : prev.skills,
        description: data.description || prev.description,
        responsibilities: data.responsibilities || prev.responsibilities,
        requirements: data.requirements || prev.requirements,
      }));
    } catch (err) {
      console.error(err);
      showAlert('Extraction Error', 'Failed to extract details from PDF. Please fill in the details manually.');
    } finally {
      setIsExtracting(false);
    }
  };

  const addSkill = (skill) => {
    const s = skill.trim();
    if (s && !form.skills.includes(s)) set('skills', [...form.skills, s]);
    set('skillInput', '');
  };

  const removeSkill = (s) => set('skills', form.skills.filter(x => x !== s));

  const handleSubmit = () => {
    if (!form.title.trim()) return showAlert('Job Title Required', 'Please enter a job title.');
    onSubmit(form);
  };

  const locationStyle = locationColors[form.locationType] || locationColors.Remote;

  const PreviewCard = () => (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#ede9fe', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 15 }}>
            {form.company ? form.company.charAt(0).toUpperCase() : 'Y'}
          </div>
          <div>
            <div style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>{form.company || 'Your Company'}</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 3 }}>
              <span style={{ background: '#d1fae5', color: '#065f46', borderRadius: 99, padding: '2px 8px', fontSize: 11, fontWeight: 500 }}>Active</span>
              <span style={{ background: '#ede9fe', color: '#6d28d9', borderRadius: 99, padding: '2px 8px', fontSize: 11, fontWeight: 500 }}>0 applicants</span>
            </div>
          </div>
        </div>
      </div>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 8 }}>{form.title || 'Job Title'}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span style={{ background: locationStyle.bg, color: locationStyle.text, borderRadius: 99, padding: '3px 10px', fontSize: 12, fontWeight: 500 }}>{form.locationType}</span>
        <span style={{ fontSize: 12, color: '#6b7280' }}>{form.experience} exp.</span>
      </div>
      {form.salary && (
        <div style={{ fontSize: 13, color: '#374151', marginBottom: 8 }}>
          <span style={{ color: '#9ca3af' }}>₹ </span>
          {form.salary} LPA
        </div>
      )}
      {form.skills.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
          {form.skills.slice(0, 3).map(s => <span key={s} style={{ background: '#f3f4f6', color: '#374151', borderRadius: 99, padding: '3px 10px', fontSize: 12 }}>{s}</span>)}
        </div>
      )}
      <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 4 }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
        Deadline: {fmtDeadline(form.deadline)}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => setShowDetailPreview(true)} style={{ flex: 1, background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 0', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>View details</button>
      </div>
    </div>
  );

  const DetailPreviewTab = () => {
    const [activeDetailTab, setActiveDetailTab] = useState('Job Description');
    const previewDescription = form.description || 'We are looking for a talented professional to help shape the future of our products.';
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Back button */}
        <button onClick={() => setShowDetailPreview(false)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', fontSize: 13, padding: 0, alignSelf: 'flex-start' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6" /></svg>
          Back to preview
        </button>

        {/* Company header card */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#ede9fe', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 18 }}>
              {form.company ? form.company.charAt(0).toUpperCase() : 'Y'}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>{form.company || 'Your Company'}</span>
                <span style={{ background: '#d1fae5', color: '#065f46', borderRadius: 99, padding: '2px 10px', fontSize: 11, fontWeight: 500 }}>✓ Verified</span>
              </div>
              <div style={{ fontSize: 18, fontWeight: 700, color: '#111827', marginTop: 4 }}>{form.title || 'Job Title'}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <span style={{ background: locationStyle.bg, color: locationStyle.text, borderRadius: 99, padding: '4px 12px', fontSize: 12, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
              {form.locationType === 'Onsite' && '📍'}{form.locationType === 'Remote' && '🌐'}{form.locationType === 'Hybrid' && '🔄'} {form.locationType}
            </span>
            <span style={{ background: '#f3f4f6', color: '#374151', borderRadius: 99, padding: '4px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>💼 {form.jobType}</span>
            <span style={{ background: '#f3f4f6', color: '#374151', borderRadius: 99, padding: '4px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>👤 {form.experience}</span>
            <span style={{ background: '#f3f4f6', color: '#374151', borderRadius: 99, padding: '4px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>🕐 Posted recently</span>
          </div>
        </div>

        {/* Tabs + Content */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden' }}>
          <div style={{ display: 'flex', borderBottom: '1px solid #e5e7eb' }}>
            {['Job Description', 'About Company'].map(tab => (
              <button key={tab} onClick={() => setActiveDetailTab(tab)} style={{ padding: '12px 18px', border: 'none', background: 'none', fontSize: 13, fontWeight: 500, cursor: 'pointer', color: activeDetailTab === tab ? '#8b5cf6' : '#6b7280', borderBottom: activeDetailTab === tab ? '2px solid #8b5cf6' : '2px solid transparent', marginBottom: -1 }}>
                {tab}
              </button>
            ))}
          </div>
          <div style={{ padding: 20 }}>
            {activeDetailTab === 'Job Description' ? (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 6 }}>About the Role</div>
                  <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-line' }}>{previewDescription}</p>
                </div>
                {form.responsibilities && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 6 }}>Responsibilities</div>
                    <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-line' }}>{form.responsibilities}</p>
                  </div>
                )}
                {form.requirements && (
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 6 }}>Requirements</div>
                    <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-line' }}>{form.requirements}</p>
                  </div>
                )}
                {form.skills.length > 0 && (
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 8 }}>Skills Required</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {form.skills.map(s => <span key={s} style={{ background: '#ede9fe', color: '#6d28d9', borderRadius: 99, padding: '4px 12px', fontSize: 12, fontWeight: 500 }}>{s}</span>)}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, padding: 14, background: '#f9fafb', borderRadius: 10 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#ede9fe', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 18 }}>
                    {form.company ? form.company.charAt(0).toUpperCase() : 'Y'}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>{form.company || 'Your Company'}</span>
                      <span style={{ background: '#d1fae5', color: '#065f46', borderRadius: 99, padding: '2px 10px', fontSize: 11, fontWeight: 500 }}>✓ Verified</span>
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#111827', marginTop: 4 }}>{form.title || 'Job Title'}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    ['Industry', form.industry || 'N/A'],
                    ['Company size', form.companySize || 'N/A'],
                    ['Founded', form.founded || 'N/A'],
                    ['Headquarters', form.location || 'Remote']
                  ].map(([k, v]) => (
                    <div key={k} style={{ background: '#f9fafb', borderRadius: 8, padding: 10 }}>
                      <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>{k}</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Salary & Info Sidebar */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 4 }}>Salary</div>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#8b5cf6', marginBottom: 4 }}>
            {form.salary ? `₹${form.salary} LPA` : 'Not specified'}
          </div>
          <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 16 }}>Lakhs Per Annum</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            {[
              ['Deadline', fmtDeadline(form.deadline)],
              ['Openings', `${form.openings || 1} position${(form.openings || 1) !== 1 ? 's' : ''}`],
              ['Job Type', form.jobType],
              ['Applicants', '0 applied']
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: '#6b7280' }}>{k}</span>
                <span style={{ fontWeight: 600, color: '#111827' }}>{v}</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => setIsSaved(!isSaved)}
            style={{
              width: '100%', padding: '10px 0', border: '2px solid #8b5cf6', borderRadius: 8,
              background: isSaved ? '#8b5cf6' : '#fff', color: isSaved ? '#fff' : '#8b5cf6',
              fontWeight: 600, fontSize: 13, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
            {isSaved ? 'Saved' : 'Save Job'}
          </button>
        </div>

      </div>
    );
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#6b7280', marginBottom: 8 }}>
        <button onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', fontSize: 13, padding: 0 }}>Jobs</button>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
        <span style={{ color: '#374151' }}>{isEdit ? 'Edit job' : 'Post new job'}</span>
      </div>
      <h2 style={{ fontSize: 24, fontWeight: 700, color: '#111827', marginBottom: 24 }}>{isEdit ? 'Edit job' : 'Post new job'}</h2>

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
        {/* Left: Form */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Basic Info */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 20 }}>Basic info</h3>
            <FormInput label="Job title">
              <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Senior Frontend Developer" style={inputStyle} />
            </FormInput>
            <FormInput label="Company name">
              <input value={form.company} onChange={e => set('company', e.target.value)} placeholder="e.g. SkyllX Global" style={inputStyle} />
            </FormInput>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <FormInput label="Job type">
                <SelectInput value={form.jobType} onChange={v => set('jobType', v)} options={['Full Time', 'Internship', 'Contract']} />
              </FormInput>
              <FormInput label="Experience required">
                <SelectInput value={form.experience} onChange={v => set('experience', v)} options={['0-1 yrs', '1-3 yrs', '3-5 yrs', '5+ yrs']} />
              </FormInput>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <FormInput label="Location type">
                <SelectInput value={form.locationType} onChange={v => set('locationType', v)} options={['Remote', 'Onsite', 'Hybrid']} />
              </FormInput>
              <FormInput label="Location">
                <input value={form.location} onChange={e => set('location', e.target.value)} placeholder="City, Country" style={inputStyle} />
              </FormInput>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
              <FormInput label="Company size">
                <SelectInput value={form.companySize} onChange={v => set('companySize', v)} options={[
                  { value: '', label: 'Select size...' },
                  '1-10 employees',
                  '11-50 employees',
                  '51-200 employees',
                  '201-500 employees',
                  '501-1000 employees',
                  '1,000-5,000 employees',
                  '5000+ employees'
                ]} />
              </FormInput>
              <FormInput label="Industry">
                <input value={form.industry} onChange={e => set('industry', e.target.value)} placeholder="e.g. Technology" style={inputStyle} />
              </FormInput>
              <FormInput label="Founded in">
                <input value={form.founded} onChange={e => set('founded', e.target.value)} placeholder="e.g. 2015" style={inputStyle} />
              </FormInput>
            </div>
          </div>

          {/* Details */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 20 }}>Details</h3>
            <FormInput label="Job description">
              <textarea value={form.description} onChange={e => set('description', e.target.value)} placeholder="Describe the role and company summary..." style={{ ...inputStyle, minHeight: 100, resize: 'vertical' }} />
            </FormInput>

            <FormInput label="Responsibilities">
              <textarea value={form.responsibilities} onChange={e => set('responsibilities', e.target.value)} placeholder="List key responsibilities..." style={{ ...inputStyle, minHeight: 100, resize: 'vertical' }} />
            </FormInput>

            <FormInput label="Requirements">
              <textarea value={form.requirements} onChange={e => set('requirements', e.target.value)} placeholder="List required experience, qualifications, and skills..." style={{ ...inputStyle, minHeight: 100, resize: 'vertical' }} />
            </FormInput>

            <FormInput label="Job Description PDF (optional)">
              <div style={{ border: '2px dashed #d1d5db', borderRadius: 8, padding: 20, textAlign: 'center', background: '#fafafa', cursor: 'pointer', position: 'relative' }}
                onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = '#8b5cf6'; e.currentTarget.style.background = '#f5f3ff'; }}
                onDragLeave={e => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.background = '#fafafa'; }}
                onDrop={e => {
                  e.preventDefault();
                  e.currentTarget.style.borderColor = '#d1d5db';
                  e.currentTarget.style.background = '#fafafa';
                  if (isExtracting) return;
                  const file = e.dataTransfer.files[0];
                  if (file && file.type === 'application/pdf') {
                    set('jdPdf', file);
                    handlePdfExtract(file);
                  } else {
                    showAlert('Invalid File', 'Please upload a PDF file only.');
                  }
                }}
              >
                <input
                  type="file"
                  accept=".pdf"
                  disabled={isExtracting}
                  style={{ position: 'absolute', inset: 0, opacity: 0, cursor: isExtracting ? 'not-allowed' : 'pointer', width: '100%', height: '100%' }}
                  onChange={e => {
                    const file = e.target.files[0];
                    if (file && file.type === 'application/pdf') {
                      set('jdPdf', file);
                      handlePdfExtract(file);
                    } else {
                      showAlert('Invalid File', 'Please upload a PDF file only.');
                    }
                  }}
                />
                {isExtracting ? (
                  <div style={{ padding: '20px 0' }}>
                    <div style={{
                      width: 32, height: 32, border: '3px solid #ede9fe', borderTop: '3px solid #8b5cf6',
                      borderRadius: '50%', margin: '0 auto 12px', animation: 'spin 1s linear infinite'
                    }} />
                    <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#8b5cf6' }}>Extracting details from JD PDF...</div>
                    <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>This will automatically populate the form fields below.</div>
                  </div>
                ) : form.jdPdf ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 8, background: '#ede9fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                    </div>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{form.jdPdf.name}</div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>{(form.jdPdf.size / 1024).toFixed(1)} KB</div>
                    </div>
                    <button
                      type="button"
                      onClick={e => { e.stopPropagation(); e.preventDefault(); set('jdPdf', null); }}
                      style={{ marginLeft: 12, background: '#fee2e2', border: 'none', borderRadius: 6, padding: '4px 10px', color: '#ef4444', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div>
                    <div style={{ width: 44, height: 44, borderRadius: 10, background: '#ede9fe', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#374151', marginBottom: 4 }}>
                      Drag & drop your JD PDF here
                    </div>
                    <div style={{ fontSize: 13, color: '#9ca3af' }}>or click to browse — PDF only, max 5MB</div>
                  </div>
                )}
              </div>
            </FormInput>

            <FormInput label="Skills required">
              <div style={{ border: '1px solid #d1d5db', borderRadius: 8, padding: '8px 10px', display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', background: '#fff' }}>
                {form.skills.map(s => (
                  <span key={s} style={{ background: '#ede9fe', color: '#6d28d9', borderRadius: 99, padding: '3px 10px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
                    {s}
                    <button onClick={() => removeSkill(s)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6d28d9', fontSize: 14, lineHeight: 1, padding: 0, marginLeft: 2 }}>×</button>
                  </span>
                ))}
                <input
                  value={form.skillInput}
                  onChange={e => set('skillInput', e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addSkill(form.skillInput); } }}
                  placeholder="Add more..."
                  list="skill-options"
                  style={{ border: 'none', outline: 'none', fontSize: 13, minWidth: 100, background: 'transparent', color: '#374151' }}
                />
                <datalist id="skill-options">
                  {SKILL_OPTIONS.filter(s => !form.skills.includes(s)).map(s => <option key={s} value={s} />)}
                </datalist>
              </div>
            </FormInput>

            <FormInput label="Salary (LPA)">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
                  <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', fontSize: 14 }}>₹</span>
                  <input type="number" step="0.1" value={form.salary} onChange={e => set('salary', e.target.value)} placeholder="e.g. 12.5" style={{ ...inputStyle, paddingLeft: 28 }} />
                </div>
                <span style={{ color: '#4b5563', fontSize: 14, fontWeight: 500 }}>LPA</span>
              </div>
            </FormInput>
            <FormInput label="Number of openings">
              <input type="number" value={form.openings} onChange={e => set('openings', e.target.value)} placeholder="e.g. 3" style={{ ...inputStyle, maxWidth: 200 }} />
            </FormInput>
          </div>

          {/* Timeline */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 20 }}>Timeline</h3>
            <FormInput label="Application deadline">
              <input
                type="date"
                value={form.deadline}
                onChange={e => set('deadline', e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                style={{ ...inputStyle, maxWidth: 300 }}
              />
            </FormInput>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 14, color: '#374151' }}>
              <input type="checkbox" checked={form.urgent} onChange={e => set('urgent', e.target.checked)} style={{ width: 16, height: 16, accentColor: '#8b5cf6', cursor: 'pointer' }} />
              Mark as urgent / closing soon
            </label>
          </div>

          {/* Bottom actions */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, paddingBottom: 40 }}>
            <button onClick={onCancel} style={{ padding: '10px 28px', border: '1px solid #d1d5db', borderRadius: 8, background: '#fff', fontSize: 14, color: '#374151', cursor: 'pointer', fontWeight: 500 }}>Cancel</button>
            <button onClick={handleSubmit} style={{ padding: '10px 32px', background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              {isEdit ? 'Save changes' : 'Post job'}
            </button>
          </div>
        </div>

        {/* Right: Preview */}
        <div style={{ width: showDetailPreview ? 380 : 300, flexShrink: 0, position: 'sticky', top: 20, transition: 'width 0.3s ease' }}>
          {showDetailPreview ? (
            <DetailPreviewTab />
          ) : (
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#6b7280', marginBottom: 14 }}>Preview</div>
              <PreviewCard />
              <div style={{ fontSize: 12, color: '#9ca3af', textAlign: 'center', marginTop: 14 }}>How it will appear to students</div>
            </div>
          )}
        </div>
      </div>

      <CustomModal
        isOpen={errorAlert.isOpen}
        title={errorAlert.title}
        message={errorAlert.message}
        onConfirm={closeAlert}
      />
    </div>
  );
}

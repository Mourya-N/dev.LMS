import React, { useState } from 'react';
import JobCard from './JobCard';
import { CURRENT_ADMIN_ID, locationColors, statusColors } from '../../../data/mockData';
import { useAuth } from '../../../context/AuthContext';

const fmt = (n) => n >= 1000 ? `₹${(n / 1000).toFixed(0)}k` : `₹${n}`;
const fmtDate = (s) => new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const Dropdown = ({ label, options, value, onChange, openKey, activeDropdown, setActiveDropdown }) => {
  const isOpen = activeDropdown === openKey;
  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setActiveDropdown(isOpen ? null : openKey)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '9px 14px', border: value ? '1px solid #8b5cf6' : '1px solid #d1d5db',
          borderRadius: 8, background: value ? '#f5f3ff' : '#fff',
          fontSize: 14, color: value ? '#7c3aed' : '#374151', cursor: 'pointer', whiteSpace: 'nowrap'
        }}
      >
        {value || label}
        {value && <span style={{ background: '#8b5cf6', color: '#fff', borderRadius: 99, width: 16, height: 16, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</span>}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9" /></svg>
      </button>
      {isOpen && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={() => setActiveDropdown(null)} />
          <div style={{ position: 'absolute', top: '110%', left: 0, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 100, minWidth: 160 }}>
            <div onClick={() => { onChange(''); setActiveDropdown(null); }} style={{ padding: '9px 14px', fontSize: 13, color: '#6b7280', cursor: 'pointer' }}>All</div>
            {options.map(o => (
              <div key={o} onClick={() => { onChange(o); setActiveDropdown(null); }}
                style={{ padding: '9px 14px', fontSize: 13, color: '#374151', cursor: 'pointer', background: value === o ? '#f5f3ff' : 'transparent' }}>{o}</div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

function DetailView({ job, onBack, savedJobs, onSave, jobs, onViewDetails }) {
  const [activeTab, setActiveTab] = useState('description');
  const locationStyle = locationColors[job.locationType] || locationColors.Remote;

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#6b7280', marginBottom: 20 }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', fontSize: 13, padding: 0 }}>Jobs</button>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
        <span style={{ color: '#374151', fontWeight: 500 }}>{job.title}</span>
      </div>

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
        {/* Left */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Company + Title */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#ede9fe', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 20 }}>
                {job.companyInitial}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 17, fontWeight: 700, color: '#111827' }}>{job.company}</span>
                  <span style={{ background: '#d1fae5', color: '#065f46', borderRadius: 99, padding: '2px 10px', fontSize: 12, fontWeight: 500 }}>✓ Verified</span>
                </div>
                <h1 style={{ fontSize: 24, fontWeight: 700, color: '#111827', margin: '4px 0 0' }}>{job.title}</h1>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                { icon: '📍', label: job.locationType },
                { icon: '💼', label: job.jobType },
                { icon: '👤', label: job.experience },
                { icon: '🕒', label: 'Posted recently' },
              ].map(({ icon, label }) => (
                <span key={label} style={{ background: '#f3f4f6', color: '#374151', borderRadius: 99, padding: '5px 12px', fontSize: 13 }}>
                  {icon} {label}
                </span>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
            <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid #e5e7eb', marginBottom: 20 }}>
              {['description', 'company'].map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  style={{ paddingBottom: 12, fontSize: 14, fontWeight: 500, cursor: 'pointer', background: 'none', border: 'none', borderBottom: activeTab === tab ? '2px solid #8b5cf6' : '2px solid transparent', color: activeTab === tab ? '#7c3aed' : '#6b7280', marginBottom: -1 }}>
                  {tab === 'description' ? 'Job Description' : 'About Company'}
                </button>
              ))}
            </div>

            {activeTab === 'description' ? (
              <div>
                <div style={{ marginBottom: 20 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: '#111827', marginBottom: 12 }}>About the Role</h3>
                  <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.8, margin: 0, whiteSpace: 'pre-line' }}>{job.description}</p>
                </div>
                {job.responsibilities && (
                  <div style={{ marginBottom: 20 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, color: '#111827', marginBottom: 12 }}>Responsibilities</h3>
                    <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.8, margin: 0, whiteSpace: 'pre-line' }}>{job.responsibilities}</p>
                  </div>
                )}
                {job.requirements && (
                  <div style={{ marginBottom: 20 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 600, color: '#111827', marginBottom: 12 }}>Requirements</h3>
                    <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.8, margin: 0, whiteSpace: 'pre-line' }}>{job.requirements}</p>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  {[
                    { label: 'Industry', value: job.industry || 'N/A' },
                    { label: 'Company Size', value: job.companySize || 'N/A' },
                    { label: 'Founded', value: job.founded || 'N/A' },
                    { label: 'Headquarters', value: job.location || 'Remote' },
                  ].map(({ label, value }) => (
                    <div key={label} style={{ background: '#f9fafb', borderRadius: 8, padding: 14 }}>
                      <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 4 }}>{label}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Skills */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: '#111827', marginBottom: 14 }}>Skills Required</h3>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {job.skills.map(s => (
                <span key={s} style={{ background: '#ede9fe', color: '#6d28d9', borderRadius: 99, padding: '6px 14px', fontSize: 13, fontWeight: 500, border: '1px solid #ddd6fe' }}>{s}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Right sticky card */}
        <div style={{ width: 300, flexShrink: 0, position: 'sticky', top: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 24 }}>
            <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 4 }}>Salary</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: '#8b5cf6', marginBottom: 4 }}>
              {job.salary ? `₹${job.salary} LPA` : (job.salaryMin ? `${fmt(job.salaryMin)} – ${fmt(job.salaryMax)}` : 'N/A')}
            </div>
            <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 20 }}>{job.salary ? 'Lakhs Per Annum' : 'per year'}</div>

            <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Deadline', value: fmtDate(job.deadline) },
                { label: 'Openings', value: `${job.openings || 1} position${(job.openings || 1) > 1 ? 's' : ''}` },
                { label: 'Job Type', value: job.jobType },
                { label: 'Applicants', value: `${job.applicants?.length || 0} applied` },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: '#6b7280' }}>{label}</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{value}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => onSave && onSave(job.id)}
              style={{ marginTop: 20, width: '100%', padding: '11px 0', borderRadius: 10, border: '1px solid #8b5cf6', background: savedJobs.includes(job.id) ? '#8b5cf6' : '#fff', color: savedJobs.includes(job.id) ? '#fff' : '#8b5cf6', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill={savedJobs.includes(job.id) ? '#fff' : 'none'} stroke="currentColor" strokeWidth="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
              {savedJobs.includes(job.id) ? 'Saved' : 'Save Job'}
            </button>
          </div>

          {/* Similar jobs */}
          {jobs && jobs.filter(j => j.id !== job.id).length > 0 && (
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 14 }}>Similar Jobs</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {jobs.filter(j => j.id !== job.id).slice(0, 3).map((s) => (
                  <div key={s.id} onClick={() => onViewDetails && onViewDetails(s.id)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, borderRadius: 8, background: '#f9fafb', cursor: 'pointer' }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#ede9fe', color: '#7c3aed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                      {s.companyInitial || s.company[0]}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{s.title}</div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>{s.company}</div>
                      <div style={{ display: 'flex', gap: 8, fontSize: 12 }}>
                        <span style={{ color: '#8b5cf6', fontWeight: 500 }}>
                          {s.salary ? `₹${s.salary} LPA` : (s.salaryMin && s.salaryMax ? `${fmt(s.salaryMin)}–${fmt(s.salaryMax)}` : (s.salaryMin ? `${fmt(s.salaryMin)}` : 'N/A'))}
                        </span>
                        <span style={{ color: '#9ca3af' }}>{s.locationType}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BrowseJobs({ jobs, onViewDetails, savedJobs, onSave }) {
  const { auth } = useAuth();
  const adminId = auth?.adminId || CURRENT_ADMIN_ID;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [detailJobId, setDetailJobId] = useState(null);

  const otherJobs = jobs.filter(j => j.adminId !== adminId);

  const activeFilters = [
    statusFilter && { key: 'status', label: statusFilter, clear: () => setStatusFilter('') },
    typeFilter && { key: 'type', label: typeFilter, clear: () => setTypeFilter('') },
    dateFilter && { key: 'date', label: dateFilter, clear: () => setDateFilter('') },
  ].filter(Boolean);

  const clearAll = () => { setStatusFilter(''); setTypeFilter(''); setDateFilter(''); };

  const filtered = otherJobs.filter(j => {
    const matchSearch = j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || j.status === statusFilter;
    const matchType = !typeFilter || j.jobType === typeFilter;
    return matchSearch && matchStatus && matchType;
  }).sort((a, b) => {
    if (dateFilter === 'Newest') return new Date(b.deadline) - new Date(a.deadline);
    if (dateFilter === 'Oldest') return new Date(a.deadline) - new Date(b.deadline);
    return (a.status === "Closed" ? 1 : 0) - (b.status === "Closed" ? 1 : 0);
  });

  // Show detail view
  if (detailJobId) {
    const job = jobs.find(j => j.id === detailJobId);
    if (job) return <DetailView job={job} onBack={() => setDetailJobId(null)} savedJobs={savedJobs} onSave={onSave} jobs={jobs} onViewDetails={(id) => setDetailJobId(id)} />;
  }

  return (
    <div>
      {/* Filter bar */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '14px 16px', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200, maxWidth: 380 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by job title or company..." style={{ width: '100%', padding: '9px 12px 9px 38px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <Dropdown label="Status" options={['Active', 'Paused', 'Closed']} value={statusFilter} onChange={setStatusFilter} openKey="status" activeDropdown={activeDropdown} setActiveDropdown={setActiveDropdown} />
          <Dropdown label="Job Type" options={['Full Time', 'Internship', 'Contract']} value={typeFilter} onChange={setTypeFilter} openKey="type" activeDropdown={activeDropdown} setActiveDropdown={setActiveDropdown} />
          <Dropdown label="Date Posted" options={['Newest', 'Oldest']} value={dateFilter} onChange={setDateFilter} openKey="date" activeDropdown={activeDropdown} setActiveDropdown={setActiveDropdown} />
        </div>

        {/* Active filters row */}
        {activeFilters.length > 0 && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12, flexWrap: 'wrap' }}>
            {activeFilters.map(f => (
              <span key={f.key} style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#ede9fe', color: '#7c3aed', borderRadius: 99, padding: '4px 12px', fontSize: 13 }}>
                {f.label}
                <button onClick={f.clear} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#7c3aed', fontSize: 16, lineHeight: 1, padding: 0, marginLeft: 2 }}>×</button>
              </span>
            ))}
            <button onClick={clearAll} style={{ background: 'none', border: 'none', color: '#8b5cf6', fontSize: 13, cursor: 'pointer', fontWeight: 500, textDecoration: 'underline' }}>Clear all</button>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{ width: 96, height: 96, borderRadius: 16, background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="1.5"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /></svg>
          </div>
          <div style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 8 }}>No jobs found</div>
          <div style={{ fontSize: 14, color: '#6b7280' }}>Try adjusting your filters.</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {filtered.map(job => (
            <JobCard
              key={job.id}
              job={job}
              onViewDetails={(id) => setDetailJobId(id)}
              isSaved={savedJobs.includes(job.id)}
              onSave={onSave}
            />
          ))}
        </div>
      )}
    </div>
  );
}

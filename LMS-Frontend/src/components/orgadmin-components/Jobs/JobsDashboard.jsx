import React, { useState } from 'react';
import JobCard from './JobCard';
import { CURRENT_ADMIN_ID, statusColors } from '../../../data/mockData';
import { useAuth } from '../../../context/AuthContext';

const Dropdown = ({ label, options, value, onChange, openKey, activeDropdown, setActiveDropdown }) => {
  const isOpen = activeDropdown === openKey;
  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setActiveDropdown(isOpen ? null : openKey)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '9px 14px',
          border: value ? '1px solid #8b5cf6' : '1px solid #d1d5db',
          borderRadius: 8,
          background: value ? '#f5f3ff' : '#fff',
          fontSize: 14, color: value ? '#7c3aed' : '#374151',
          cursor: 'pointer', whiteSpace: 'nowrap'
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

const StatCard = ({ value, label, icon, iconBg, iconColor }) => (
  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flex: 1, minWidth: 160 }}>
    <div>
      <div style={{ fontSize: 32, fontWeight: 700, color: '#111827', lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 13, color: '#6b7280', marginTop: 6 }}>{label}</div>
    </div>
    <div style={{ width: 44, height: 44, borderRadius: 10, background: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {icon}
    </div>
  </div>
);

export default function JobsDashboard({ jobs, onViewDetails, onPostNew, savedJobs, onSave, onEdit, onDelete }) {
  const { auth } = useAuth();
  const adminId = auth?.adminId || CURRENT_ADMIN_ID;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [activeDropdown, setActiveDropdown] = useState(null);

  const activeFilters = [
    statusFilter && { key: 'status', label: statusFilter, clear: () => setStatusFilter('') },
    typeFilter && { key: 'type', label: typeFilter, clear: () => setTypeFilter('') },
    dateFilter && { key: 'date', label: dateFilter, clear: () => setDateFilter('') },
  ].filter(Boolean);

  const clearAll = () => { setStatusFilter(''); setTypeFilter(''); setDateFilter(''); };

  const myJobs = jobs.filter(j => j.adminId === adminId);

  const totalPosted = myJobs.length;
  const activeJobs = myJobs.filter(j => j.status === 'Active').length;
  const totalApplicants = myJobs.reduce((sum, j) => sum + (j.applicants?.length || 0), 0);
  const closedJobs = myJobs.filter(j => j.status === 'Closed').length;

  const filtered = myJobs.filter(j => {
    const matchSearch = j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || j.status === statusFilter;
    const matchType = !typeFilter || j.jobType === typeFilter;
    return matchSearch && matchStatus && matchType;
  }).sort((a, b) => {
    if (dateFilter === 'Newest') return new Date(b.deadline) - new Date(a.deadline);
    if (dateFilter === 'Oldest') return new Date(a.deadline) - new Date(b.deadline);
    return (a.status === "Closed" ? 1 : 0) - (b.status === "Closed" ? 1 : 0);
  });

  return (
    <div>
      {/* Stat Cards */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
        <StatCard value={totalPosted} label="Total jobs posted" iconBg="#ede9fe" icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /></svg>
        } />
        <StatCard value={activeJobs} label="Active jobs" iconBg="#d1fae5" icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="9 12 11 14 15 10" /></svg>
        } />
        <StatCard value={totalApplicants} label="Total applicants" iconBg="#ede9fe" icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
        } />
        <StatCard value={closedJobs} label="Closed jobs" iconBg="#f3f4f6" icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>
        } />
      </div>

      {/* Filter bar */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: '14px 16px', marginBottom: 28 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
      <div style={{ position: 'relative', flex: 1, minWidth: 200, maxWidth: 380 }}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by job title..." style={{ width: '100%', padding: '9px 12px 9px 38px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
      </div>
      <Dropdown label="Status" options={['Active', 'Paused', 'Closed']} value={statusFilter} onChange={setStatusFilter} openKey="status" activeDropdown={activeDropdown} setActiveDropdown={setActiveDropdown} />
      <Dropdown label="Job Type" options={['Full Time', 'Internship', 'Contract']} value={typeFilter} onChange={setTypeFilter} openKey="type" activeDropdown={activeDropdown} setActiveDropdown={setActiveDropdown} />
      <Dropdown label="Date Posted" options={['Newest', 'Oldest']} value={dateFilter} onChange={setDateFilter} openKey="date" activeDropdown={activeDropdown} setActiveDropdown={setActiveDropdown} />
      <button onClick={onPostNew} style={{ marginLeft: 'auto', background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontWeight: 600, fontSize: 14, cursor: 'pointer', whiteSpace: 'nowrap' }}>
      + Post new job
      </button>
      </div>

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
          <div style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 8 }}>No jobs posted yet</div>
          <div style={{ fontSize: 14, color: '#6b7280', marginBottom: 20 }}>Click '+ Post new job' to create your first listing.</div>
          <button onClick={onPostNew} style={{ background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>+ Post new job</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {filtered.map(job => (
            <JobCard
              key={job.id}
              job={job}
              onViewDetails={onViewDetails}
              isSaved={savedJobs.includes(job.id)}
              onSave={onSave}
              showAdminActions
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

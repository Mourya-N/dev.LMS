import React from 'react';
import { statusColors, locationColors } from '../../../data/mockData';

const formatSalary = (job) => {
  if (job.salary) {
    return `${job.salary} LPA`;
  }
  const fmt = (n) => n >= 1000 ? `₹${(n / 1000).toFixed(0)}k` : `₹${n}`;
  return `${fmt(job.salaryMin)} – ${fmt(job.salaryMax)}/year`;
};

const formatDeadline = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function JobCard({ job, onViewDetails, onSave, isSaved, showAdminActions = false, onEdit, onDelete }) {
  const statusStyle = statusColors[job.status] || statusColors.Active;
  const locationStyle = locationColors[job.locationType] || locationColors.Remote;

  return (
    <div
      className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-3 relative hover:shadow-lg hover:border-violet-300 hover:-translate-y-1 transition-all duration-200 cursor-pointer"
      onClick={() => onViewDetails(job.id)}
    >
      {/* Top row — NO save button here anymore */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 40, height: 40, borderRadius: '50%',
            background: '#ede9fe', color: '#7c3aed',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 600, fontSize: 16,
          }}>{job.companyInitial}</div>
          <div>
            <div style={{ fontSize: 14, color: '#374151', fontWeight: 500 }}>{job.company}</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
              <span style={{ background: statusStyle.bg, color: statusStyle.text, borderRadius: 99, padding: '2px 10px', fontSize: 12, fontWeight: 500 }}>{job.status}</span>
              <span style={{ background: '#ede9fe', color: '#6d28d9', borderRadius: 99, padding: '2px 10px', fontSize: 12, fontWeight: 500 }}>{job.applicants?.length || 0} applicants</span>
              {job.urgent && <span style={{ fontSize: 12, color: '#f59e0b' }}>🔥 Closing soon</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Title */}
      <div style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>{job.title}</div>

      {/* Location + experience */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ background: locationStyle.bg, color: locationStyle.text, borderRadius: 99, padding: '3px 10px', fontSize: 12, fontWeight: 500 }}>{job.locationType}</span>
        <span style={{ fontSize: 13, color: '#6b7280' }}>{job.experience} exp.</span>
      </div>

      {/* Salary */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#374151' }}>
        <span style={{ color: '#9ca3af' }}>₹</span>
        {formatSalary(job)}
      </div>

      {/* Skills */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {job.skills.map(s => (
          <span key={s} style={{ background: '#f3f4f6', color: '#374151', borderRadius: 99, padding: '3px 10px', fontSize: 12 }}>{s}</span>
        ))}
      </div>

      {/* Deadline */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#6b7280' }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        Deadline: {formatDeadline(job.deadline)}
      </div>

      {/* Actions — single save button here only */}
      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
        <button
          onClick={(e) => { e.stopPropagation(); onViewDetails(job.id); }}
          style={{ flex: 1, background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 0', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
        >
          View details
        </button>
        {showAdminActions && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); onEdit && onEdit(job.id); }}
              style={{ padding: '10px 14px', background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 13, color: '#374151', cursor: 'pointer' }}
              title="Edit"
            >
              ✏️
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete && onDelete(job.id); }}
              style={{ padding: '10px 14px', background: '#fff', border: '1px solid #fee2e2', borderRadius: 8, fontSize: 13, color: '#ef4444', cursor: 'pointer' }}
              title="Remove"
            >
              🗑️
            </button>
          </>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onSave && onSave(job.id); }}
          style={{
            width: 44,
            background: isSaved ? '#ede9fe' : '#fff',
            border: '1px solid #e5e7eb',
            borderRadius: 8,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isSaved ? '#7c3aed' : '#9ca3af'
          }}
          title={isSaved ? 'Unsave' : 'Save'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </button>
      </div>
    </div>
  );
}

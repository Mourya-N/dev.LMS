import React from 'react';
import JobCard from './JobCard';

export default function SavedJobs({ jobs, savedJobs, onSave, onViewDetails, onPostNew }) {
  const saved = jobs.filter(j => savedJobs.includes(j.id)).sort((a, b) => (a.status === 'Closed' ? 1 : 0) - (b.status === 'Closed' ? 1 : 0));

  if (saved.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <div style={{ width: 96, height: 96, borderRadius: 16, background: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="1.5"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
        </div>
        <div style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 8 }}>No saved jobs yet</div>
        <div style={{ fontSize: 14, color: '#6b7280', marginBottom: 20 }}>Jobs you bookmark will appear here.</div>
        <button onClick={onPostNew} style={{ background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>+ Post new job</button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 20, fontSize: 14, color: '#6b7280' }}>{saved.length} saved job{saved.length !== 1 ? 's' : ''}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
        {saved.map(job => (
          <JobCard
            key={job.id}
            job={job}
            onViewDetails={onViewDetails}
            isSaved
            onSave={onSave}
          />
        ))}
      </div>
    </div>
  );
}

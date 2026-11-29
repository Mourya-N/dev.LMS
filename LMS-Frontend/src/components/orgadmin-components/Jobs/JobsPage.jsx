import React, { useState, useEffect } from 'react';
import PageHeader from "../../common-components/PageHeader";
import { CURRENT_ADMIN_ID } from '../../../data/mockData';
import JobsDashboard from './JobsDashboard';
import BrowseJobs from './BrowseJobs';
import SavedJobs from './SavedJobs';
import JobDetail from './JobDetail';
import PostJobForm from './PostJobForm';
import * as JobService from '../../../services/JobService';
import { useAuth } from '../../../context/AuthContext';
import { Briefcase } from 'lucide-react';

const TABS = ['Jobs Posted', 'Saved Jobs'];

const CustomModal = ({ isOpen, title, message, confirmText, cancelText, onConfirm, onCancel, isDanger }) => {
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
          gap: 12,
          justifyContent: 'flex-end',
        }}>
          {cancelText && (
            <button
              onClick={onCancel}
              style={{
                padding: '9px 18px',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                background: '#fff',
                color: '#475569',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
              onMouseLeave={e => e.currentTarget.style.background = '#fff'}
            >
              {cancelText}
            </button>
          )}
          <button
            onClick={onConfirm}
            style={{
              padding: '9px 20px',
              border: 'none',
              borderRadius: 8,
              background: isDanger ? '#ef4444' : '#8b5cf6',
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: isDanger ? '0 4px 6px -1px rgba(239, 68, 68, 0.2)' : '0 4px 6px -1px rgba(139, 92, 246, 0.2)',
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
          >
            {confirmText}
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

export default function JobsPage() {
  const { auth } = useAuth();
  const adminId = auth?.adminId || CURRENT_ADMIN_ID;
  const companyName = auth?.organizationName || 'SkyllX Global';

  const [activeTab, setActiveTab] = useState('Jobs Posted');
  const [jobs, setJobs] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [view, setView] = useState('list'); // 'list' | 'detail' | 'post' | 'edit'
  const [selectedJobId, setSelectedJobId] = useState(null);

  const [modal, setModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: '',
    cancelText: '',
    onConfirm: null,
    isDanger: false,
  });

  const showConfirm = (title, message, onConfirm, isDanger = false) => {
    setModal({
      isOpen: true,
      title,
      message,
      confirmText: 'Confirm',
      cancelText: 'Cancel',
      onConfirm: () => {
        onConfirm();
        closeModal();
      },
      isDanger,
    });
  };

  const showAlert = (title, message) => {
    setModal({
      isOpen: true,
      title,
      message,
      confirmText: 'OK',
      cancelText: '',
      onConfirm: closeModal,
      isDanger: false,
    });
  };

  const closeModal = () => {
    setModal(prev => ({ ...prev, isOpen: false }));
  };

  useEffect(() => {
    fetchJobs();
    fetchSavedJobs();
  }, [adminId]);

  const fetchJobs = async () => {
    try {
      const res = await JobService.getAllJobs();
      setJobs(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSavedJobs = async () => {
    try {
      const res = await JobService.getSavedJobs(adminId);
      setSavedJobs(res.data.map(j => j.id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleViewDetails = (id) => { setSelectedJobId(id); setView('detail'); };
  const handlePostNew = () => setView('post');
  const handleBack = () => { setView('list'); fetchJobs(); };

  const handleSave = async (id) => {
    try {
      if (savedJobs.includes(id)) {
        await JobService.unsaveJob(id, adminId);
        setSavedJobs(prev => prev.filter(x => x !== id));
      } else {
        await JobService.saveJob(id, adminId);
        setSavedJobs(prev => [...prev, id]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (id) => { setSelectedJobId(id); setView('edit'); };

  const handleDelete = (id) => {
    showConfirm(
      'Remove Job Posting',
      'Are you sure you want to remove this job posting? This action cannot be undone.',
      async () => {
        try {
          await JobService.deleteJob(id);
          fetchJobs();
          setView('list');
        } catch (err) {
          console.error(err);
          showAlert('Error', 'Failed to remove job posting.');
        }
      },
      true
    );
  };

  const handleClose = (id) => {
    showConfirm(
      'Close Job Posting',
      'Are you sure you want to close this job posting? It will no longer accept new applicants.',
      async () => {
        try {
          await JobService.closeJob(id);
          fetchJobs();
        } catch (err) {
          console.error(err);
          showAlert('Error', 'Failed to close job posting.');
        }
      }
    );
  };

  const handlePostSubmit = async (form) => {
    try {
      const payload = {
        ...form,
        company: form.company || companyName,
        companyInitial: (form.company || companyName).charAt(0).toUpperCase(),
        salary: form.salary ? Number(form.salary) : null,
        openings: form.openings ? Number(form.openings) : null,
        deadline: form.deadline ? form.deadline : null,
      };
      await JobService.createJob(adminId, payload);
      fetchJobs();
      setActiveTab('Jobs Posted');
      setView('list');
    } catch (err) {
      console.error(err);
      showAlert('Error', 'Failed to post job. Please check your inputs.');
    }
  };

  const handleEditSubmit = async (form) => {
    try {
      const payload = {
        ...form,
        company: form.company || companyName,
        companyInitial: (form.company || companyName).charAt(0).toUpperCase(),
        salary: form.salary ? Number(form.salary) : null,
        openings: form.openings ? Number(form.openings) : null,
        deadline: form.deadline ? form.deadline : null,
      };
      await JobService.updateJob(selectedJobId, payload);
      fetchJobs();
      setView('detail');
    } catch (err) {
      console.error(err);
      showAlert('Error', 'Failed to save changes. Please check your inputs.');
    }
  };

  const selectedJob = jobs.find(j => j.id === selectedJobId);

  const renderModal = () => (
    <CustomModal
      isOpen={modal.isOpen}
      title={modal.title}
      message={modal.message}
      confirmText={modal.confirmText}
      cancelText={modal.cancelText}
      onConfirm={modal.onConfirm}
      onCancel={closeModal}
      isDanger={modal.isDanger}
    />
  );

  // Render views
  if (view === 'post') return (
    <div style={{ padding: '24px 32px', fontFamily: 'system-ui, -apple-system, sans-serif', background: '#f9fafb', minHeight: '100vh' }}>
      <PostJobForm onCancel={handleBack} onSubmit={handlePostSubmit} defaultCompanyName={companyName} />
      {renderModal()}
    </div>
  );

  if (view === 'edit' && selectedJob) return (
    <div style={{ padding: '24px 32px', fontFamily: 'system-ui, -apple-system, sans-serif', background: '#f9fafb', minHeight: '100vh' }}>
      <PostJobForm onCancel={() => setView('detail')} onSubmit={handleEditSubmit} editJob={selectedJob} defaultCompanyName={companyName} />
      {renderModal()}
    </div>
  );

  if (view === 'detail' && selectedJob) return (
    <div style={{ padding: '24px 32px', fontFamily: 'system-ui, -apple-system, sans-serif', background: '#f9fafb', minHeight: '100vh' }}>
      <JobDetail
        job={selectedJob}
        jobs={jobs}
        setJobs={setJobs}
        onBack={handleBack}
        onEdit={handleEdit}
        onClose={handleClose}
        savedJobs={savedJobs}
        onSave={handleSave}
        onViewDetails={handleViewDetails}
      />
      {renderModal()}
    </div>
  );

  return (
    <div className="px-6 py-4 font-inter text-left bg-transparent min-h-screen">
      <PageHeader
        title="Jobs"
        subtitle="Manage and post career opportunities for your students"
        icon={Briefcase}
      />

      {/* Header Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '9px 18px',
                borderRadius: 8,
                border: activeTab === tab ? 'none' : '1px solid #d1d5db',
                background: activeTab === tab ? '#8b5cf6' : '#fff',
                color: activeTab === tab ? '#fff' : '#374151',
                fontWeight: 600,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              {tab}
              {tab === 'Saved Jobs' && savedJobs.length > 0 && (
                <span style={{ marginLeft: 6, background: activeTab === tab ? 'rgba(255,255,255,0.3)' : '#ede9fe', color: activeTab === tab ? '#fff' : '#7c3aed', borderRadius: 99, padding: '1px 7px', fontSize: 12 }}>{savedJobs.length}</span>
              )}
            </button>
          ))}
        </div>
      </div>


      {activeTab === 'Jobs Posted' && (
        <JobsDashboard
          jobs={jobs}
          onViewDetails={handleViewDetails}
          onPostNew={handlePostNew}
          savedJobs={savedJobs}
          onSave={handleSave}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
      {activeTab === 'Saved Jobs' && (
        <SavedJobs jobs={jobs} savedJobs={savedJobs} onSave={handleSave} onViewDetails={handleViewDetails} onPostNew={handlePostNew} />
      )}

      {renderModal()}
    </div>
  );
}

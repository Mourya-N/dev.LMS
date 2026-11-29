import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, FileText, ChevronLeft, ArrowRight, Code2 } from 'lucide-react';
import { getMyLabs } from '../../../services/CodingLabService';

export function StudentLabsPage() {
  const navigate = useNavigate();
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchLabs = async () => {
      try {
        setLoading(true);
        // Query default batch 'batch-001' as required by integration spec
        const res = await getMyLabs('batch-001');
        if (active) {
          setLabs(res.data?.data || []);
        }
      } catch (err) {
        console.error('Failed to fetch student labs:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchLabs();
    return () => { active = false; };
  }, []);

  const getLabStatus = (deadlineStr) => {
    if (!deadlineStr) return {
      label: 'Active',
      badgeClass: 'bg-emerald-50 text-emerald-600 border border-emerald-100/50',
      deadlineColor: 'text-slate-400',
      isEnded: false,
    };

    const deadline = new Date(deadlineStr);
    const now = new Date();
    const isExpired = now > deadline;
    const isEndingSoon = !isExpired && (deadline - now) < 24 * 60 * 60 * 1000;

    if (isExpired) {
      return {
        label: 'Ended',
        badgeClass: 'bg-slate-50 text-slate-500 border border-slate-200',
        deadlineColor: 'text-rose-600',
        isEnded: true,
      };
    }
    if (isEndingSoon) {
      return {
        label: 'Ending Soon',
        badgeClass: 'bg-amber-50 text-amber-600 border border-amber-100/50',
        deadlineColor: 'text-amber-600',
        isEnded: false,
      };
    }
    return {
      label: 'Active',
      badgeClass: 'bg-emerald-50 text-emerald-600 border border-emerald-100/50',
      deadlineColor: 'text-slate-400',
      isEnded: false,
    };
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const handleViewLab = (lab, statusInfo) => {
    if (statusInfo.isEnded) return;
    navigate(`/student/coding-lab/labs/${lab.id}/problems`, {
      state: { lab }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/5 flex items-center justify-center animate-pulse border border-primary/10 text-primary">
            <Clock className="w-5 h-5 animate-spin" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Loading lab assignments…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        
        {/* Page Header Bento Widget */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-8 sm:p-10 shadow-sm relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
            <div>
              <button
                onClick={() => navigate('/student/coding-lab')}
                className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-primary hover:text-primary/80 transition-colors mb-4 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Back to Coding Labs
              </button>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight leading-tight">My Labs</h1>
              <p className="text-slate-500 text-sm mt-1">Lab assignments assigned by your instructor</p>
            </div>

            {/* Practice Button */}
            <button
              onClick={() => navigate('/student/coding-lab/practice')}
              className="flex items-center gap-2.5 px-5 py-3 rounded-2xl text-sm font-semibold transition-all active:scale-95 cursor-pointer shadow-md shrink-0"
              style={{
                background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                color: '#ffffff',
                boxShadow: '0 4px 14px rgba(139,92,246,0.4)',
              }}
            >
              <Code2 className="w-4 h-4" />
              Practice
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Table Container Bento card */}
        <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-12 text-center">#</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]">Lab Name</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-44">Assigned By</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-36">Problems</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-60">Deadline</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-36">Status</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-36 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {labs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-slate-400 text-sm font-semibold">
                      No lab assignments assigned to you.
                    </td>
                  </tr>
                ) : (
                  labs.map((lab, index) => {
                    const statusInfo = getLabStatus(lab.deadline);
                    const isClosed = statusInfo.isEnded;

                    return (
                      <tr
                        key={lab.id}
                        className="hover:bg-slate-50/50 transition-all duration-300"
                      >
                        {/* Row Number */}
                        <td className="py-4.5 px-6 text-slate-400 text-sm text-center font-semibold font-mono">
                          {index + 1}
                        </td>

                        {/* Lab Name */}
                        <td className="py-4.5 px-6">
                          <div className="font-semibold text-slate-800 text-sm">
                            {lab.name}
                          </div>
                        </td>

                        {/* Assigned By */}
                        <td className="py-4.5 px-6 text-slate-500 text-sm font-medium">
                          <div className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-slate-400" />
                            {lab.assignedBy || 'Instructor'}
                          </div>
                        </td>

                        {/* Problems Count */}
                        <td className="py-4.5 px-6">
                          <span
                            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] bg-primary/5 text-primary border border-primary/10 px-2 py-0.5 rounded"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            {lab.problemCount || 0} Problems
                          </span>
                        </td>

                        {/* Deadline */}
                        <td className={`py-4.5 px-6 text-sm font-semibold ${statusInfo.deadlineColor}`}>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 opacity-70" />
                            {formatDate(lab.deadline)}
                          </div>
                        </td>

                        {/* Status Pill */}
                        <td className="py-4.5 px-6">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusInfo.badgeClass}`}
                          >
                            {statusInfo.label}
                          </span>
                        </td>

                        {/* Action Button */}
                        <td className="py-4.5 px-6 text-center">
                          <button
                            onClick={() => handleViewLab(lab, statusInfo)}
                            disabled={isClosed}
                            className={`inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer ${isClosed
                              ? 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed'
                              : 'bg-primary hover:bg-primary/95 text-white shadow-sm'
                              }`}
                          >
                            {isClosed ? 'Closed' : 'View Lab'}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}

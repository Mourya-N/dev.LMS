import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, User, FileText, ChevronLeft, ArrowRight, Code2 } from 'lucide-react';
import { getMyLabs } from '../../../services/coding-labs/labs';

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
      bg: '#DCFCE7',
      color: '#16A34A',
      deadlineColor: '#6B7280',
      isEnded: false,
    };

    const deadline = new Date(deadlineStr);
    const now = new Date();
    const isExpired = now > deadline;
    const isEndingSoon = !isExpired && (deadline - now) < 24 * 60 * 60 * 1000;

    if (isExpired) {
      return {
        label: 'Ended',
        bg: '#F3F4F6',
        color: '#6B7280',
        deadlineColor: '#DC2626', // Passed deadline shown in red
        isEnded: true,
      };
    }
    if (isEndingSoon) {
      return {
        label: 'Ending Soon',
        bg: '#FEF3C7',
        color: '#D97706',
        deadlineColor: '#D97706', // Within 24h shown in amber
        isEnded: false,
      };
    }
    return {
      label: 'Active',
      bg: '#DCFCE7',
      color: '#16A34A',
      deadlineColor: '#6B7280', // Otherwise gray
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
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8B5CF6]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-sans flex flex-col">
      {/* Page Header */}
      <header className="bg-white border-b border-[#E5E7EB] p-10 flex-shrink-0">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={() => navigate('/student/coding-lab')}
            className="flex items-center gap-1 text-sm font-medium text-[#8B5CF6] hover:text-[#7C3AED] transition-colors mb-4"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Coding Labs
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">My Labs</h1>
              <p className="text-[#6B7280] text-sm mt-1">Lab assignments from your instructor</p>
            </div>
            {/* Practice Button */}
            <button
              onClick={() => navigate('/student/coding-lab/practice')}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer active:scale-95 transition-all"
              style={{
                background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)',
                color: '#ffffff',
                boxShadow: '0 4px 14px rgba(139,92,246,0.35)',
              }}
            >
              <Code2 className="w-4 h-4" />
              Practice
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Content Area */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-10 py-8">
        <div
          className="bg-white rounded-xl border border-[#E5E7EB] overflow-hidden shadow-sm transition-all"
        >
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider w-12 text-center">#</th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Lab Name</th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider w-44">Assigned By</th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider w-36">Problems</th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider w-60">Deadline</th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider w-36">Status</th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider w-36 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {labs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-gray-400 text-sm">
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
                      className="border-b border-[#F3F4F6] hover:bg-[#FAFAFA] transition-all last:border-b-0"
                    >
                      {/* Row Number */}
                      <td className="py-4 px-5 text-[#9CA3AF] text-sm text-center font-mono">
                        {index + 1}
                      </td>

                      {/* Lab Name */}
                      <td className="py-4 px-5">
                        <div className="font-semibold text-[#111827] text-sm">
                          {lab.name}
                        </div>
                      </td>

                      {/* Assigned By */}
                      <td className="py-4 px-5 text-[#6B7280] text-sm">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-gray-400" />
                          {lab.assignedBy || 'Instructor'}
                        </div>
                      </td>

                      {/* Problems Pill */}
                      <td className="py-4 px-5">
                        <span
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[#F3EEFF] text-[#8B5CF6]"
                        >
                          <FileText className="w-3 h-3" />
                          {lab.problemCount || 0} Problems
                        </span>
                      </td>

                      {/* Deadline */}
                      <td className="py-4 px-5 text-sm" style={{ color: statusInfo.deadlineColor }}>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 opacity-70" />
                          {formatDate(lab.deadline)}
                        </div>
                      </td>

                      {/* Status Pill */}
                      <td className="py-4 px-5">
                        <span
                          className="inline-flex px-2.5 py-1 rounded-full text-xs font-semibold leading-none"
                          style={{ backgroundColor: statusInfo.bg, color: statusInfo.color }}
                        >
                          {statusInfo.label}
                        </span>
                      </td>

                      {/* Action Button */}
                      <td className="py-4 px-5 text-center">
                        <button
                          onClick={() => handleViewLab(lab, statusInfo)}
                          disabled={isClosed}
                          className={`inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${isClosed
                            ? 'bg-[#D1D5DB] text-white cursor-not-allowed'
                            : 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED] hover:shadow-sm active:scale-95 cursor-pointer'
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
      </main>
    </div>
  );
}

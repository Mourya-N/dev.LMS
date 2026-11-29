import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, CheckCircle2, Circle, Clock, Lock } from 'lucide-react';
import { getLab } from '../../../services/coding-labs/labs';

// Color classes for difficulties
const difficultyColors = {
  EASY:   'bg-green-50 text-[#16A34A] border border-green-200',
  MEDIUM: 'bg-amber-50 text-[#D97706] border border-amber-200',
  HARD:   'bg-red-50 text-[#DC2626] border border-red-200',
};

export function LabProblemList() {
  const navigate = useNavigate();
  const { labId } = useParams();

  const [lab, setLab] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchLabDetails = async () => {
      try {
        setLoading(true);
        const res = await getLab(labId);
        if (active) {
          setLab(res.data?.data || null);
        }
      } catch (err) {
        console.error('Failed to fetch lab details:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchLabDetails();
    return () => { active = false; };
  }, [labId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8B5CF6]"></div>
      </div>
    );
  }

  if (!lab) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="text-gray-500 font-medium">Lab not found.</div>
      </div>
    );
  }

  const isExpired = lab.isExpired || (lab.deadline ? new Date() > new Date(lab.deadline) : false);
  const isEndingSoon = !isExpired && lab.deadline && (new Date(lab.deadline) - new Date()) < 24 * 60 * 60 * 1000;

  const problems = lab.problems || [];
  const solvedCount = lab.problemsSolved || 0;
  const progressPercent = problems.length ? Math.round((solvedCount / problems.length) * 100) : 0;

  const getDeadlineStyle = () => {
    if (isExpired) return { color: '#DC2626', text: 'Expired' };
    if (isEndingSoon) return { color: '#D97706', text: 'Ending Soon' };
    return { color: '#6B7280', text: 'Active' };
  };

  const deadlineStyle = getDeadlineStyle();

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

  const handleBackToLabs = () => {
    navigate('/student/coding-lab/labs');
  };

  const handleSolveProblem = (problem) => {
    if (isExpired) return;
    navigate(`/student/coding-lab/problems/${problem.problemId}`, {
      state: {
        labMode: true,
        labId: lab.id,
        labName: lab.name,
        labDeadline: lab.deadline,
        labProblems: problems,
        isExpired: isExpired
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-sans flex flex-col">
      {/* Expired Lab Banner */}
      {isExpired && (
        <div 
          className="w-full bg-[#FEF3C7] border-b border-[#FDE68A] text-[#92400E] px-6 py-2.5 text-sm font-medium flex items-center gap-2 select-none"
        >
          <Lock className="w-4 h-4 flex-shrink-0" />
          <span>This lab has ended. You can view problems but cannot submit.</span>
        </div>
      )}

      {/* Top Breadcrumb Bar */}
      <div className="bg-white border-b border-[#E5E7EB] px-6 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={handleBackToLabs}
            className="flex items-center gap-1.5 text-sm font-medium text-[#8B5CF6] hover:text-[#7C3AED] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Labs
          </button>
          <span className="text-gray-300">|</span>
          <nav className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
            <span className="hover:text-gray-600 cursor-pointer" onClick={() => navigate('/student/coding-lab')}>Coding Lab</span>
            <span className="text-gray-300">›</span>
            <span className="hover:text-gray-600 cursor-pointer" onClick={handleBackToLabs}>My Labs</span>
            <span className="text-gray-300">›</span>
            <span className="text-gray-500 truncate">{lab.name}</span>
          </nav>
        </div>
      </div>

      {/* Lab Info Banner */}
      <div className="bg-white border-b border-[#E5E7EB] px-10 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">{lab.name}</h1>
          <p className="text-gray-400 text-xs mt-1">Assignment details and individual status list</p>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-6 flex-wrap">
          {/* Deadline indicator */}
          {lab.deadline && (
            <div 
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium"
              style={{ 
                borderColor: isExpired ? '#FCA5A5' : isEndingSoon ? '#FDE68A' : '#E5E7EB',
                color: deadlineStyle.color,
                backgroundColor: isExpired ? '#FEF2F2' : isEndingSoon ? '#FFFBEB' : '#F9FAFB'
              }}
            >
              <Clock className="w-4 h-4" />
              <span>Due: {formatDate(lab.deadline)}</span>
            </div>
          )}

          {/* Progress Indicator */}
          <div className="flex flex-col gap-1.5 w-48">
            <div className="flex justify-between text-xs text-gray-500 font-medium">
              <span>{solvedCount} / {problems.length} Solved</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden w-full">
              <div 
                className="h-full bg-[#8B5CF6] rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Problems Table container */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-10 py-8">
        <div 
          className={`bg-white rounded-xl border border-[#E5E7EB] overflow-hidden shadow-sm transition-all ${
            isExpired ? 'opacity-75' : ''
          }`}
        >
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider w-36">Status</th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider w-14 text-center">#</th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Title</th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider w-32">Difficulty</th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider">Tags</th>
                <th className="py-3.5 px-5 text-xs font-semibold text-[#9CA3AF] uppercase tracking-wider w-32 text-center">Action</th>
              </tr>
            </thead>
            <tbody className={isExpired ? 'pointer-events-none' : ''}>
              {problems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-gray-400 text-sm">
                    No problems in this lab.
                  </td>
                </tr>
              ) : (
                problems.map((problem, index) => {
                  const displayDifficulty = problem.difficulty === 'EASY' ? 'Easy' : problem.difficulty === 'MEDIUM' ? 'Medium' : 'Hard';
                  return (
                    <tr 
                      key={problem.problemId}
                      className="border-b border-[#F3F4F6] hover:bg-[#FAFAFA] transition-all last:border-b-0"
                    >
                      {/* Status Icon */}
                      <td className="py-4 px-5">
                        <div className="flex items-center">
                          {problem.solved ? (
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
                              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                              <span>Solved</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
                              <Circle className="w-4 h-4 text-gray-300" />
                              <span>Not Solved</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Row Number */}
                      <td className="py-4 px-5 text-[#9CA3AF] text-sm text-center font-mono">
                        {index + 1}
                      </td>

                      {/* Problem Title */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-1.5">
                          {isExpired && <Lock className="w-3.5 h-3.5 text-gray-400" />}
                          <span className="text-gray-900 text-sm font-semibold hover:text-[#8B5CF6] transition-colors cursor-pointer" onClick={() => handleSolveProblem(problem)}>
                            {problem.title}
                          </span>
                        </div>
                      </td>

                      {/* Difficulty Badge */}
                      <td className="py-4 px-5">
                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${difficultyColors[problem.difficulty] || 'bg-gray-100 text-gray-600'}`}>
                          {displayDifficulty}
                        </span>
                      </td>

                      {/* Tags */}
                      <td className="py-4 px-5">
                        <div className="flex flex-wrap gap-1.5">
                          {(problem.tags || []).map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs font-medium"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Solve Action */}
                      <td className="py-4 px-5 text-center">
                        <button
                          onClick={() => handleSolveProblem(problem)}
                          disabled={isExpired}
                          className={`inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                            isExpired 
                              ? 'bg-[#D1D5DB] text-white cursor-not-allowed' 
                              : 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED] hover:shadow-sm active:scale-95 cursor-pointer'
                          }`}
                        >
                          {isExpired ? 'Closed' : 'Solve'}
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

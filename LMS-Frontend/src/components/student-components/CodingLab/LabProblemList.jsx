import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, CheckCircle2, Circle, Clock, Lock } from 'lucide-react';
import { getLab } from '../../../services/CodingLabService';

const difficultyColors = {
  EASY:   'bg-emerald-50 text-emerald-600 border border-emerald-100/50',
  MEDIUM: 'bg-amber-50 text-amber-600 border border-amber-100/50',
  HARD:   'bg-rose-50 text-rose-600 border border-rose-100/50',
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/5 flex items-center justify-center animate-pulse border border-primary/10 text-primary">
            <Clock className="w-5 h-5 animate-spin" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Loading lab assignment details…</p>
        </div>
      </div>
    );
  }

  if (!lab) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-500 font-semibold">Lab not found.</div>
      </div>
    );
  }

  const isExpired = lab.isExpired || (lab.deadline ? new Date() > new Date(lab.deadline) : false);
  const isEndingSoon = !isExpired && lab.deadline && (new Date(lab.deadline) - new Date()) < 24 * 60 * 60 * 1000;

  const problems = lab.problems || [];
  const solvedCount = lab.problemsSolved || 0;
  const progressPercent = problems.length ? Math.round((solvedCount / problems.length) * 100) : 0;

  const getDeadlineStyle = () => {
    if (isExpired) return { color: 'text-rose-600', text: 'Expired', badgeClass: 'bg-rose-50 border border-rose-100/50' };
    if (isEndingSoon) return { color: 'text-amber-600', text: 'Ending Soon', badgeClass: 'bg-amber-50 border border-amber-100/50' };
    return { color: 'text-slate-500', text: 'Active', badgeClass: 'bg-emerald-50 border border-emerald-100/50' };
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
    <div className="min-h-screen bg-transparent">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        
        {/* Expired Lab Banner */}
        {isExpired && (
          <div 
            className="w-full rounded-[20px] bg-amber-50 border border-amber-150 text-amber-700 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 select-none shadow-sm"
          >
            <Lock className="w-4 h-4 flex-shrink-0" />
            <span>This lab has ended. You can view problems but cannot submit.</span>
          </div>
        )}

        {/* Lab Info Banner Bento Box */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-8 sm:p-10 shadow-sm relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

          {/* Top Breadcrumb Bar */}
          <div className="flex items-center gap-4 relative z-10 mb-6 pb-4 border-b border-slate-100">
            <button
              onClick={handleBackToLabs}
              className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-primary hover:text-primary/80 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
            <span className="text-slate-200">|</span>
            <nav className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] min-w-0">
              <span className="hover:text-primary transition-colors cursor-pointer" onClick={() => navigate('/student/coding-lab')}>Coding Lab</span>
              <span className="text-slate-350">›</span>
              <span className="hover:text-primary transition-colors cursor-pointer" onClick={handleBackToLabs}>My Labs</span>
              <span className="text-slate-350">›</span>
              <span className="text-slate-500 truncate">{lab.name}</span>
            </nav>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 tracking-tight leading-tight">{lab.name}</h1>
              <p className="text-slate-500 text-xs font-semibold mt-1">Assignment details and individual status list</p>
            </div>

            {/* Right side controls (Bento sub-widgets) */}
            <div className="flex items-center gap-6 flex-wrap">
              {/* Deadline indicator widget */}
              {lab.deadline && (
                <div 
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold uppercase tracking-wider ${deadlineStyle.color} ${deadlineStyle.badgeClass}`}
                >
                  <Clock className="w-4 h-4" />
                  <span>Due: {formatDate(lab.deadline)}</span>
                </div>
              )}

              {/* Progress Indicator widget */}
              <div className="flex flex-col gap-1.5 w-48 bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  <span>{solvedCount} / {problems.length} Solved</span>
                  <span className="text-primary">{progressPercent}%</span>
                </div>
                <div className="h-1.5 bg-slate-200/60 rounded-full overflow-hidden w-full">
                  <div 
                    className="h-full bg-primary rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Problems Table container */}
        <div 
          className={`rounded-[32px] border border-slate-200 bg-white shadow-sm overflow-hidden p-0 transition-all ${
            isExpired ? 'opacity-75' : ''
          }`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-36">Status</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-14 text-center">#</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]">Title</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-32">Difficulty</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]">Tags</th>
                  <th className="py-4 px-6 text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em] w-32 text-center">Action</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-slate-100 ${isExpired ? 'pointer-events-none' : ''}`}>
                {problems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-slate-400 text-sm font-semibold">
                      No problems in this lab.
                    </td>
                  </tr>
                ) : (
                  problems.map((problem, index) => {
                    const displayDifficulty = problem.difficulty === 'EASY' ? 'Easy' : problem.difficulty === 'MEDIUM' ? 'Medium' : 'Hard';
                    return (
                      <tr 
                        key={problem.problemId}
                        className="hover:bg-slate-50/50 transition-all duration-300"
                      >
                        {/* Status Icon */}
                        <td className="py-4.5 px-6">
                          {problem.solved ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-600 bg-emerald-50 border border-emerald-100/50 px-2 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              <span>Solved</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full">
                              <Circle className="w-3.5 h-3.5 text-slate-300" />
                              <span>Not Solved</span>
                            </span>
                          )}
                        </td>

                        {/* Row Number */}
                        <td className="py-4.5 px-6 text-slate-450 text-sm text-center font-semibold font-mono">
                          {index + 1}
                        </td>

                        {/* Problem Title */}
                        <td className="py-4.5 px-6">
                          <div className="flex items-center gap-2">
                            {isExpired && <Lock className="w-3.5 h-3.5 text-slate-400" />}
                            <span 
                              className="text-slate-800 text-sm font-semibold hover:text-primary transition-colors cursor-pointer" 
                              onClick={() => handleSolveProblem(problem)}
                            >
                              {problem.title}
                            </span>
                          </div>
                        </td>

                        {/* Difficulty Badge */}
                        <td className="py-4.5 px-6">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${difficultyColors[problem.difficulty] || 'bg-slate-100 text-slate-600'}`}>
                            {displayDifficulty}
                          </span>
                        </td>

                        {/* Tags */}
                        <td className="py-4.5 px-6">
                          <div className="flex flex-wrap gap-1.5">
                            {(problem.tags || []).map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-xxs font-semibold uppercase tracking-wider"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>

                        {/* Solve Action */}
                        <td className="py-4.5 px-6 text-center">
                          <button
                            onClick={() => handleSolveProblem(problem)}
                            disabled={isExpired}
                            className={`inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                              isExpired 
                                ? 'bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed' 
                                : 'bg-primary hover:bg-primary/95 text-white shadow-sm'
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
        </div>

      </div>
    </div>
  );
}

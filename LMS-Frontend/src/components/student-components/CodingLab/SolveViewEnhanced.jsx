import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from 'react-resizable-panels';
import { Navbar } from './Navbar';
import { ProblemPanel } from './ProblemPanel';
import { CodeEditorEnhanced } from './CodeEditorEnhanced';
import { Lock, Clock } from 'lucide-react';
import { getProblemDetails } from '../../../services/CodingLabService';

export function SolveViewEnhanced({ onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);

  // Destructure lab details from react-router state
  const { labMode, labId, labName, labDeadline, labProblems, isExpired } = location.state || {};
  const isLabExpired = labMode && (isExpired || (labDeadline ? new Date() > new Date(labDeadline) : false));

  useEffect(() => {
    let active = true;
    const fetchProblem = async () => {
      try {
        setLoading(true);
        const res = await getProblemDetails(id);
        if (active) {
          setProblem(res.data?.data || null);
        }
      } catch (err) {
        console.error('Failed to fetch problem details:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProblem();
    return () => { active = false; };
  }, [id]);

  const handleSidebarNavigate = (item) => {
    if (item === 'coding-lab') {
      if (labMode) {
        navigate(`/student/coding-lab/labs/${labId}/problems`, {
          state: { lab: { id: labId, name: labName, deadline: labDeadline } }
        });
      } else if (onNavigate) {
        onNavigate('list');
      } else {
        navigate('/student/coding-lab/problems');
      }
    }
  };

  const handleBack = () => {
    if (labMode) {
      navigate(`/student/coding-lab/labs/${labId}/problems`, {
        state: { lab: { id: labId, name: labName, deadline: labDeadline } }
      });
    } else if (onNavigate) {
      onNavigate('list');
    } else {
      navigate('/student/coding-lab/problems');
    }
  };

  const currentIndex = labMode && labProblems
    ? labProblems.findIndex((p) => p.problemId === id)
    : -1;

  const handlePrev = () => {
    if (labMode && labProblems && currentIndex > 0) {
      const prevProblem = labProblems[currentIndex - 1];
      navigate(`/student/coding-lab/problems/${prevProblem.problemId}`, {
        state: { labMode, labId, labName, labDeadline, labProblems, isExpired }
      });
    }
  };

  const handleNext = () => {
    if (labMode && labProblems && currentIndex >= 0 && currentIndex < labProblems.length - 1) {
      const nextProblem = labProblems[currentIndex + 1];
      navigate(`/student/coding-lab/problems/${nextProblem.problemId}`, {
        state: { labMode, labId, labName, labDeadline, labProblems, isExpired }
      });
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/5 flex items-center justify-center animate-pulse border border-primary/10 text-primary">
            <Clock className="w-5 h-5 animate-spin" />
          </div>
          <p className="text-sm font-semibold text-slate-500">Loading editor environment…</p>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="h-screen flex items-center justify-center bg-transparent">
        <div className="text-slate-500 font-semibold">Problem details could not be loaded.</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-transparent font-inter">
      <Navbar
        onBack={handleBack}
        onPrev={handlePrev}
        onNext={handleNext}
        labMode={labMode}
        labName={labName}
        isLabExpired={isLabExpired}
        hasPrev={labMode && currentIndex > 0}
        hasNext={labMode && currentIndex >= 0 && currentIndex < (labProblems?.length - 1)}
      />

      {isLabExpired && (
        <div
          className="w-full bg-amber-50 border-b border-amber-150 text-amber-700 px-6 py-2.5 text-xs font-bold uppercase tracking-wider flex items-center gap-2 select-none z-10 shadow-sm"
        >
          <Lock className="w-4 h-4 flex-shrink-0" />
          <span>This lab has ended. You can view problems but cannot submit.</span>
        </div>
      )}

      <div className="flex-1 min-h-0 flex">
        {/* Main content */}
        <div className="flex-1 min-w-0">
          <PanelGroup direction="horizontal">
            {/* Left Panel - Problem Statement */}
            <Panel defaultSize={30} minSize={20} maxSize={50}>
              <ProblemPanel problem={problem} />
            </Panel>

            <PanelResizeHandle className="w-1 bg-slate-200 hover:bg-primary transition-colors relative group" style={{ width: '4px' }}>
              <div className="absolute inset-y-0 -left-1 -right-1 group-hover:bg-primary/5" />
            </PanelResizeHandle>

            {/* Right Panel - Code Editor */}
            <Panel defaultSize={70} minSize={30}>
              <CodeEditorEnhanced problem={problem} isLabExpired={isLabExpired} labMode={labMode} labId={labId} />
            </Panel>
          </PanelGroup>
        </div>
      </div>
    </div>
  );
}

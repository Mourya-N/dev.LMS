import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { Navbar } from './Navbar';
import { ProblemPanel } from './ProblemPanel';
import { CodeEditorEnhanced } from './CodeEditorEnhanced';
import { Lock } from 'lucide-react';
import { getProblemDetails } from '../../../services/coding-labs/problems';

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
      <div className="h-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8B5CF6]"></div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#F9FAFB]">
        <div className="text-gray-500 font-medium">Problem details could not be loaded.</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#F9FAFB]">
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
          className="w-full bg-[#FEF3C7] border-b border-[#FDE68A] text-[#92400E] px-6 py-2.5 text-sm font-medium flex items-center gap-2 select-none z-10"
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

            <PanelResizeHandle className="w-1 bg-gray-200 hover:bg-[#8B5CF6] transition-colors relative group" style={{ width: '4px' }}>
              <div className="absolute inset-y-0 -left-1 -right-1 group-hover:bg-[#8B5CF6]/10" />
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

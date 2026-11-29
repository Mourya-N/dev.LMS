import { ArrowLeft } from 'lucide-react';


export function Navbar({ 
  problemTitle = "Two Sum", 
  onSubmit, 
  onBack, 
  onPrev, 
  onNext,
  labMode = false,
  labName = "",
  isLabExpired = false
}) {
  return (
    <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
      {/* Left - Back Link */}
      <div className="flex items-center gap-2">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-[#8B5CF6] hover:text-[#7C3AED] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">
            {labMode ? 'Back to Lab' : 'Back to Problems'}
          </span>
        </button>
      </div>

      {/* Center - Breadcrumb */}
      <div className="flex items-center gap-4">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="font-medium">Coding Lab</span>
          <span>›</span>
          {labMode ? (
            <>
              <span className="font-medium">My Labs</span>
              <span>›</span>
              <span className="truncate max-w-[120px] font-medium" title={labName}>{labName}</span>
            </>
          ) : (
            <span className="font-medium">Python</span>
          )}
          <span>›</span>
          <span className="text-gray-900 font-semibold">{problemTitle}</span>
        </div>
      </div>

      {/* Right - Empty placeholder or metadata */}
      <div className="flex items-center gap-3">
      </div>
    </div>
  );
}


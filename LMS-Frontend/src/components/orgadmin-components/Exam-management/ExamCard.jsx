import React from "react";
import { PencilLine, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { deleteExam } from "../../../services/OrgAdminService";
import { toast } from "react-toastify";

function ExamCard({ exam, fetchExams }) {
  const navigate = useNavigate();

  const handleDeleteExam = async (examId) => {
    if (window.confirm("Are you sure you want to delete this exam?")) {
      try {
        await deleteExam(examId);
        toast.success("Exam deleted successfully");
        fetchExams && fetchExams();
      } catch (error) {
        console.error("Error deleting exam", error);
        alert("Failed to delete exam");
      }
    }
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    // Navigate to the builder with prefilled data (state-based edit mode)
    navigate("/orgadmin/exams/create-exam", {
      state: { mode: "edit", examId: exam.id, exam },
    });

    // If you also added a route like /orgadmin/exams/:eid/edit, you could do:
    // navigate(`/orgadmin/exams/${exam.id}/edit`);
  };

  return (
    <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[200px] group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
      
      <div>
        {/* Header */}
        <div className="flex justify-between items-start relative z-10">
          <h2
            onClick={() => navigate(`/orgadmin/exams/${exam.id}`)}
            className="text-base font-bold text-slate-800 hover:text-primary cursor-pointer transition-colors duration-200 truncate pr-4"
          >
            {exam.title}
          </h2>

          <div className="flex space-x-2 text-slate-400">
            <button
              type="button"
              onClick={handleEdit}
              className="p-1.5 rounded-xl hover:bg-slate-50 hover:text-primary transition bg-transparent border-0 cursor-pointer"
              title="Edit exam"
              aria-label="Edit exam"
            >
              <PencilLine size={16} />
            </button>
            <button
              type="button"
              onClick={() => handleDeleteExam(exam.id)}
              className="p-1.5 rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition bg-transparent border-0 cursor-pointer"
              title="Delete exam"
              aria-label="Delete exam"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Tags */}
        <div className="flex items-center mt-3 gap-2 text-xs flex-wrap relative z-10">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
              exam.type === "DAILY_TEST"
                ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                : exam.type === "WEEKLY_TEST"
                ? "bg-violet-50 text-primary border-primary/10"
                : exam.type === "MONTHLY_TEST"
                ? "bg-blue-50 text-blue-700 border-blue-100"
                : "bg-rose-50 text-rose-700 border-rose-100"
            }`}
          >
            {exam.typeDisplay || exam.type}
          </span>
          <span className="bg-amber-50 text-amber-700 border border-amber-100 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">
            {exam.passingPercentage}% Pass
          </span>
          <span className="text-slate-450 font-bold text-[10px] ml-1">{(exam.questions || []).length} Questions</span>
        </div>

        {/* Description */}
        <p className="text-[11px] text-slate-450 font-semibold mt-3.5 line-clamp-2 leading-relaxed relative z-10">
          {exam.description || "No description provided for this exam."}
        </p>
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center text-slate-400 text-[10px] mt-6 pt-4 border-t border-slate-100 relative z-10 font-semibold">
        <span>Created: {new Date(exam.createdAt).toLocaleDateString()}</span>
        <span>ID: {exam.id}</span>
      </div>
    </div>
  );
}

export default ExamCard;

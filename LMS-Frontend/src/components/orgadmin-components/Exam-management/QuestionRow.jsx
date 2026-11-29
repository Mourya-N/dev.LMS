import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import { toast } from "react-toastify";
import editIcon from "../../../assets/edit.png";
import binIcon from "../../../assets/bin.png";
import { editQuestionById } from "../../../services/OrgAdminService";

function QuestionRow({ question, handleDelete, refreshQuestions, isSelected, onSelectToggle }) {
  const navigate = useNavigate();
  const [tempMarks, setTempMarks] = useState(question.marks ?? 0);

  useEffect(() => {
    setTempMarks(question.marks ?? 0);
  }, [question.marks]);

  const handleEdit = () => {
    navigate("/orgadmin/question-bank/create-question", {
      state: { mode: "edit", question }, // <-- pass full question
    });
  };

  const handleUpdateMarks = async (e) => {
    e.stopPropagation();
    if (isNaN(Number(tempMarks))) {
      toast.error("Please enter a valid marks value");
      return;
    }

    try {
      const payload = {
        ...question,
        marks: Number(tempMarks),
      };
      await editQuestionById(question.id, payload);
      toast.success("Marks updated successfully");
      if (refreshQuestions) {
        refreshQuestions();
      }
    } catch (error) {
      console.error("Failed to update marks:", error);
      toast.error("Failed to update marks");
    }
  };

  return (
    <div className="flex items-center justify-between font-inter shadow-[0_0_2px_0_rgba(0,0,0,0.5)] px-3 py-6 bg-white rounded-lg mx-0.5 mt-5 mb-1 gap-4">
      {/* Checkbox for selection */}
      <div className="flex items-center pl-2 shrink-0">
        <input
          type="checkbox"
          checked={isSelected || false}
          onChange={(e) => onSelectToggle && onSelectToggle(e.target.checked)}
          className="w-4 h-4 rounded text-primary focus:ring-primary border-gray-300 cursor-pointer"
        />
      </div>

      <div className="flex flex-col gap-4 w-3/4 flex-grow">
        <h2
          onClick={() => navigate(`/orgadmin/question-bank/${question.id}`)}
          className="font-semibold cursor-pointer text-slate-800 hover:text-primary transition-colors"
        >
          {question.title}
        </h2>
        <div className="flex items-center gap-4">
          <span className="shadow-[0_0_2px_0_rgba(0,0,0,0.5)] text-xs px-3 py-1 rounded-2xl">
            {question.type}
          </span>
          <span className="shadow-[0_0_2px_0_rgba(0,0,0,0.5)] text-xs px-3 py-1 rounded-2xl">
            {question.topic}
          </span>
          <span className="shadow-[0_0_2px_0_rgba(0,0,0,0.5)] text-xs px-3 py-1 rounded-2xl">
            {question.difficulty}
          </span>

          {/* Inline Marks Editor */}
          <div className="flex items-center gap-1.5 shadow-[0_0_2px_0_rgba(0,0,0,0.5)] px-3 py-1 rounded-2xl bg-slate-50/50 focus-within:ring-1 focus-within:ring-primary transition-all">
            <span className="text-[11px] font-semibold text-slate-500">Marks:</span>
            <input
              type="number"
              value={tempMarks}
              onChange={(e) => setTempMarks(e.target.value)}
              className="w-10 text-xs font-bold bg-transparent outline-none text-slate-800 text-center"
            />
            {Number(tempMarks) !== (question.marks ?? 0) && (
              <button
                onClick={handleUpdateMarks}
                className="text-green-600 hover:text-green-800 p-0.5 rounded transition cursor-pointer"
                title="Save Marks"
              >
                <Check size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 px-10">
        <button
          onClick={handleEdit}
          className="flex items-center gap-2 cursor-pointer px-3 py-2 rounded-lg shadow-[0_0_2px_0_rgba(0,0,0,0.5)] bg-white hover:bg-slate-50 transition"
          type="button"
        >
          <img className="w-4 h-4" src={editIcon} alt="" />
          <span className="text-gray-500 text-sm font-semibold">Edit</span>
        </button>

        <img
          onClick={handleDelete}
          className="border border-red-400 cursor-pointer w-9 h-9 rounded-lg p-2 hover:bg-red-50 transition"
          src={binIcon}
          alt=""
        />
      </div>
    </div>
  );
}

export default QuestionRow;

import React from "react";

export default function MCQQuestion({
  question,
  selectedOptionId,
  onSelect,
}) {
  if (!question) {
    return <p className="text-slate-500">Loading options...</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {question.options && question.options.map((opt) => {
        // Option ID might be numeric or string, normalise comparison
        const isSelected = String(selectedOptionId) === String(opt.id);
        return (
          <label
            key={opt.id}
            className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer border transition-all duration-200 ${
              isSelected
                ? "bg-[#EBF1FF] border-[#3B82F6] shadow-sm"
                : "bg-white border-slate-200 hover:border-slate-300"
            }`}
          >
            <input
              type="radio"
              name={`question-${question.id}`}
              value={opt.id}
              checked={isSelected}
              onChange={() => onSelect(question.id, opt.id)}
              className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
            />
            <span className="text-sm font-medium text-slate-800">{opt.optionText}</span>
          </label>
        );
      })}
    </div>
  );
}

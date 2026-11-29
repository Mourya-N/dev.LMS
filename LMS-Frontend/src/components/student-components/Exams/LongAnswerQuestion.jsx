import React from "react";

export default function LongAnswerQuestion({ question, answer, onChange }) {
  if (!question) {
    return <p className="text-slate-500">Loading editor...</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      <textarea
        className="w-full border border-slate-200 rounded-xl p-4 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-sans text-slate-800"
        rows={8}
        placeholder="Type your detailed answer here..."
        value={answer || ""}
        onChange={(e) => onChange(question.id, e.target.value)}
      />
    </div>
  );
}

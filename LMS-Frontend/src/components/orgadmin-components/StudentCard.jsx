import React from "react";
import { Link } from "react-router-dom";

function StudentCard({ student, onDelete, deleting, courseName }) {
  return (
    <div className="bento-card p-5 flex flex-col justify-between h-full font-inter">
      <div>
        <h3 className="font-bold text-gray-900 text-base group-hover:text-primary transition-colors">{student.name}</h3>
        <p className="text-xs text-gray-400 font-medium mt-1">{student.email}</p>
        {(student.phoneNumber || student.mobile) && (
          <p className="text-xs text-gray-400 mt-1 font-mono">{student.phoneNumber || student.mobile}</p>
        )}
        {courseName && (
          <div className="mt-3.5 text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/5/60 border border-primary/10/30 px-2.5 py-1 rounded-lg w-fit">
            Course: {courseName}
          </div>
        )}
        <span className={`mt-2 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
          student.learningMode === "OFFLINE"
            ? "bg-emerald-50 text-emerald-700 border-emerald-150"
            : "bg-blue-50 text-blue-700 border-blue-150"
        }`}>
          {student.learningMode === "OFFLINE" ? "🟢 Offline" : "🔵 Online"}
        </span>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-gray-50 pt-4">
        <Link to={`/orgadmin/students/${student.id}`}>
          <button className="text-xs font-bold text-primary hover:text-[var(--primary)] cursor-pointer">
            View Activity →
          </button>
        </Link>
        <button
          onClick={() => onDelete(student.id)}
          disabled={deleting}
          className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all duration-200 cursor-pointer ${
            deleting
              ? "text-red-400 border-red-100 bg-red-50/20 cursor-not-allowed"
              : "text-red-500 border-red-100 hover:border-red-200 hover:bg-red-50/60"
          }`}
        >
          {deleting ? "Deleting…" : "Delete"}
        </button>
      </div>
    </div>
  );
}

export default StudentCard;

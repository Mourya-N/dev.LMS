import React, { useState } from "react";
import { Award, Eye, X } from "lucide-react";

function CourseCertificate({ course }) {
  const [showModal, setShowModal] = useState(false);

  const openModal = () => setShowModal(true);
  const closeModal = () => setShowModal(false);

  return (
    <div className="w-full">
      {course.certificateSampleUrl ? (
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="mx-auto w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-500 border border-amber-100">
            <Award className="w-6 h-6" />
          </div>
          <p className="text-xs text-slate-500 max-w-[200px] mx-auto">
            A sample certificate template is configured for students of this course.
          </p>
          <button
            onClick={openModal}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 rounded-xl text-xs font-bold transition duration-200 cursor-pointer shadow-sm"
          >
            <Eye className="w-4 h-4 text-slate-500" />
            View Sample Certificate
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 text-center py-2 text-slate-400">
          <Award className="w-8 h-8 opacity-40" />
          <p className="text-xs">No certificate sample attached.</p>
        </div>
      )}

      {/* Certificate Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-200" onClick={closeModal}>
          <div className="relative w-[90vw] md:w-[70vw] max-w-4xl bg-white rounded-3xl shadow-2xl p-6 md:p-8 flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={closeModal}
              className="absolute cursor-pointer top-4 right-4 text-gray-400 hover:text-red-500 font-bold p-1.5 bg-gray-50 hover:bg-gray-100 rounded-full transition"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-gray-900 mb-4 self-start">Certificate Template Preview</h3>
            <div className="w-full border rounded-2xl overflow-hidden shadow-sm bg-slate-50">
              <img
                src={course.certificateSampleUrl}
                alt="Certificate Sample"
                className="w-full h-auto max-h-[70vh] object-contain mx-auto"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseCertificate;

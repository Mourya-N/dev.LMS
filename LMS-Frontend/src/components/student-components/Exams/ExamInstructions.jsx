import { ListChecks, CircleAlert } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getExamById, getExamAttemptsByUser } from "../../../services/StudentService";
import { useAuth } from "../../../context/AuthContext";

const EXAM_TYPE_LABELS = {
  DAILY_TEST: "Daily Test",
  WEEKLY_TEST: "Weekly Test",
  MONTHLY_TEST: "Monthly Test",
  FINAL_EXAM: "Final Exam",
};

function ExamInstructions() {
  const { eId } = useParams();
  const navigate = useNavigate();
  const { studentAuth } = useAuth();
  const [agreed, setAgreed] = useState(false);
  const [exam, setExam] = useState({});
  const [attempts, setAttempts] = useState([]);
  const [loadingAttempts, setLoadingAttempts] = useState(true);

  const fetchExamAndAttempts = async () => {
    try {
      const response = await getExamById(eId);
      setExam(response.data);
      
      const attemptsRes = await getExamAttemptsByUser(eId, studentAuth.userId);
      setAttempts(attemptsRes.data || []);
    } catch (error) {
      console.log("Error while fetching exam details or attempts", error);
    } finally {
      setLoadingAttempts(false);
    }
  };

  useEffect(() => {
    fetchExamAndAttempts();
  }, [eId]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-10 bg-transparent">
      {/* Title */}
      <h1 className="text-2xl md:text-3xl font-bold text-gray-950 tracking-tight">
        {exam.title || "Exam Title"}
      </h1>

      {/* Meta (responsive grid) */}
      <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="brand-card p-4 flex flex-col justify-center bg-white/95">
          <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Duration</span>
          <span className="text-base font-bold text-gray-900 mt-0.5">
            {exam.durationMinutes ? `${exam.durationMinutes} mins` : "—"}
          </span>
        </div>
        <div className="brand-card p-4 flex flex-col justify-center bg-white/95">
          <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Total Marks</span>
          <span className="text-base font-bold text-gray-900 mt-0.5">{exam.totalMarks ?? "—"}</span>
        </div>
        <div className="brand-card p-4 flex flex-col justify-center bg-white/95">
          <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Passing Score</span>
          <span className="text-base font-bold text-gray-900 mt-0.5">
            {exam.passingPercentage != null
              ? `${exam.passingPercentage}%`
              : "—"}
          </span>
        </div>
        <div className="brand-card p-4 flex flex-col justify-center bg-white/95">
          <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Exam Type</span>
          <span className="text-base font-bold text-gray-900 mt-0.5">
            {EXAM_TYPE_LABELS[exam.type] || exam.type || "—"}
          </span>
        </div>
      </div>

      {/* Description */}
      <div className="brand-card p-5 mt-6 bg-white/95">
        <h2 className="text-xxs font-bold text-gray-400 uppercase tracking-wider mb-2">About this exam</h2>
        <p className="text-xs sm:text-sm text-gray-650 leading-relaxed max-w-4xl break-words">
          {exam.description ||
            "This exam evaluates your knowledge in frontend, backend, and databases. It covers modern frontend frameworks like React, backend technologies such as Spring Boot or Django, and database systems including PostgreSQL and MySQL. The test is designed to assess your ability to build and integrate full-stack applications, ensuring you understand both theoretical concepts and practical implementation."}
        </p>
      </div>

      {/* Guidelines Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {/* General Guideline */}
        <section className="brand-card p-5 bg-white/95 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-purple-100/40 pb-2">
              <ListChecks className="h-5 w-5 text-primary shrink-0" />
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                General Guidelines
              </h2>
            </div>
            <ul className="mt-4 space-y-3.5 text-xs text-gray-650">
              <li className="flex gap-2.5 items-start">
                <span className="text-primary font-bold">✔</span>
                <span>The exam is time-bound. Once you start, the timer will not stop.</span>
              </li>
              <li className="flex gap-2.5 items-start">
                <span className="text-primary font-bold">✔</span>
                <span>You must complete the exam in one sitting.</span>
              </li>
              <li className="flex gap-2.5 items-start">
                <span className="text-primary font-bold">✔</span>
                <span>Do not close or refresh the browser during the exam.</span>
              </li>
              <li className="flex gap-2.5 items-start">
                <span className="text-primary font-bold">✔</span>
                <span>A stable internet connection is required.</span>
              </li>
            </ul>
          </div>
        </section>

        {/* Instructions & Submission */}
        <section className="brand-card p-5 bg-white/95 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-purple-100/40 pb-2">
              <CircleAlert className="h-5 w-5 text-primary shrink-0" />
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                Instructions
              </h2>
            </div>
            <ul className="mt-4 space-y-3.5 text-xs text-gray-650">
              <li className="flex gap-2.5 items-start">
                <span className="text-primary font-bold">✔</span>
                <span>Each question will have 4 options with only one correct answer.</span>
              </li>
              <li className="flex gap-2.5 items-start">
                <span className="text-primary font-bold">✔</span>
                <span>Some questions may carry negative marking.</span>
              </li>
              <li className="flex gap-2.5 items-start">
                <span className="text-primary font-bold">✔</span>
                <span>Once you move to next question, verify carefully before proceeding.</span>
              </li>
              <li className="flex gap-2.5 items-start">
                <span className="text-primary font-bold">✔</span>
                <span>Submit your exam after attempting all questions.</span>
              </li>
            </ul>
          </div>
        </section>
      </div>

      {/* Agreement + CTA */}
      <div className="brand-card p-6 mt-8 bg-white/95 flex flex-col gap-4">
        {(() => {
          const reachedLimit = attempts.length >= (exam.maxAttempts || 1);
          const canAttempt = attempts.length === 0 || exam.allowReattempt || !reachedLimit;
          const isPastDue = exam.dueDateTime ? new Date(exam.dueDateTime) < new Date() : false;

          if (loadingAttempts) {
            return <div className="text-xs text-gray-500 mb-2 animate-pulse">Checking attempt status...</div>;
          }

          if (isPastDue) {
            return (
              <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 text-xs font-semibold">
                This exam is closed. The due date ({exam.dueDateTime ? new Date(exam.dueDateTime).toLocaleString() : ""}) has passed.
              </div>
            );
          }

          if (!canAttempt) {
            return (
              <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 text-xs font-semibold">
                You have reached the maximum number of attempts ({exam.maxAttempts}) for this exam. Re-attempts are not permitted.
              </div>
            );
          }

          return (
            <>
              <label
                htmlFor="agree"
                className="inline-flex items-start gap-3 text-xs sm:text-sm cursor-pointer text-gray-700 font-medium"
              >
                <input
                  id="agree"
                  type="checkbox"
                  className="h-4.5 w-4.5 mt-0.5 accent-purple-600 cursor-pointer"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />
                <span className="leading-relaxed">
                  I have read and understood all instructions. I agree to follow the
                  rules during the exam.
                </span>
              </label>

              <button
                type="button"
                className="w-full sm:w-64 self-end brand-btn-primary py-2.5 text-xs sm:text-sm cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
                disabled={!agreed}
                onClick={() => {
                  // Clear previous attempts from localStorage to ensure clean start
                  localStorage.removeItem(`exam_answers_${studentAuth.userId}_${exam.id}`);
                  localStorage.removeItem(`exam_options_${studentAuth.userId}_${exam.id}`);
                  localStorage.removeItem(`exam_flagged_${studentAuth.userId}_${exam.id}`);
                  
                  navigate(`/student/exams/attempt-exam/${exam.id}`, {
                    state: { exam },
                  });
                }}
              >
                Let&apos;s Start the exam
              </button>
            </>
          );
        })()}
      </div>
    </div>
  );
}

export default ExamInstructions;

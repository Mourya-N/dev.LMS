import React, { useState, useEffect } from "react";
import { CheckCircle2, Clock, PlayCircle } from "lucide-react";
import { enrollCourse, verifyPayment, refreshPayment } from "../../../services/StudentService";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function PaymentSuccessful({
  course = {},
  userId,
  orderId,
  alreadyEnrolled = false,
  onEnrolled,
}) {
  const navigate = useNavigate();
  const [isEnrolled, setIsEnrolled] = useState(alreadyEnrolled);
  const [enrolling, setEnrolling] = useState(false);
  const [status, setStatus] = useState(
    alreadyEnrolled ? "captured" : "checking"
  ); // checking | captured | pending | error

  useEffect(() => {
    setIsEnrolled(alreadyEnrolled);
    if (alreadyEnrolled) return;

    let cancelled = false;

    const poll = async () => {
      try {
        // try for ~60s: 30 attempts * 2s
        for (let i = 0; i < 30 && !cancelled; i++) {
          // 1) Force-refresh current order on server (fastest way to update DB)
          if (orderId) {
            const { data: forced } = await refreshPayment(orderId);
            if (forced === "captured") {
              setStatus("captured");
              return;
            }
            if (forced === "failed") {
              setStatus("error");
              retryPayment(orderId);  // retry on failure
              return;
            }
          }

          // 2) Fallback: ask your verify endpoint (userId + courseId)
          const { data: latest } = await verifyPayment({
            userId,
            courseId: String(course.id),
          });
          if (latest === "captured") {
            setStatus("captured");
            return;
          }

          await new Promise((r) => setTimeout(r, 2000));
        }
        if (!cancelled) setStatus("pending");
      } catch (e) {
        console.error("refresh/verify poll error:", e?.response?.data || e);
        if (!cancelled) setStatus("error");
      }
    };

    poll();
    return () => {
      cancelled = true;
    };
  }, [alreadyEnrolled, userId, course.id, orderId]);

  // Retry payment function when payment fails
  const retryPayment = async (orderId) => {
    try {
      const response = await fetch(`/api/payments/retry-payment/${orderId}`, {
        method: "GET",
      });
      const data = await response.json();
      if (data === "new_order_created") {
        toast.success("New payment order has been created. Please complete the payment.");
        // Update the status to pending again
        setStatus("pending");
      }
    } catch (error) {
      console.error("Error while retrying payment", error);
      toast.error("Failed to retry payment. Please try again.");
    }
  };

  const canEnroll = status === "captured" && !isEnrolled;

  const handleEnroll = async () => {
    if (!canEnroll || enrolling) return; // 🚫 block until captured
    try {
      setEnrolling(true);
      await enrollCourse(course.id);
      setIsEnrolled(true);
      toast.success("Enrollment successful");
      onEnrolled?.();
      navigate(`/student/courses/${course.id}/curriculam`);
    } catch (error) {
      console.error("Error while enrollment", error);
      toast.error("Enrollment failed");
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="brand-card overflow-hidden">
      <div className="px-6 pt-8 text-center">
        <div className="mx-auto mb-4 inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 animate-pulse">
          <CheckCircle2 className="w-10 h-10 text-[var(--primary)]" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
          Congratulations! Your purchase is complete.
        </h1>
        <p className="mt-2 text-gray-600">
          You’ve successfully purchased{" "}
          <span className="font-semibold text-gray-950">{course.title || "Course"}</span>.
        </p>

        {/* status chip */}
        <div className="mt-3">
          {status === "checking" && (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-50 text-yellow-800 border border-yellow-100">
              Confirming payment…
            </span>
          )}
          {status === "pending" && (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-100">
              Still processing. We’ll enable enroll as soon as it’s captured.
            </span>
          )}
          {status === "error" && (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-800 border border-red-100">
              Couldn’t confirm yet. We’ll keep trying.
            </span>
          )}
          {status === "captured" && (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-100">
              Payment confirmed
            </span>
          )}
        </div>
      </div>

      <div className="bg-gradient-to-r from-primary to-[var(--primary)] text-white px-6 py-3.5 font-semibold mt-6">
        Order Summary
      </div>

      <div className="p-6">
        <div className="grid gap-1">
          <h2 className="text-lg font-semibold text-gray-900">
            {course.title || "Course title"}
          </h2>
          <p className="text-gray-600 text-sm">
            by {course.instructorName || "Instructor"}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-4 h-4" /> {course.hours || 0} hours
            </span>
            <span className="inline-flex items-center gap-1">
              <PlayCircle className="w-4 h-4" /> {course.lessons || 0} lessons
            </span>
          </div>
        </div>

        <div className="mt-6 border-t border-gray-100 pt-4 flex items-center justify-end">
          <button
            onClick={handleEnroll}
            disabled={!canEnroll || enrolling}
            title={
              !canEnroll
                ? "We’ll enable this once your payment is captured"
                : ""
            }
            className={`brand-btn-primary px-6 py-3 font-semibold ${
              !canEnroll || enrolling
                ? "bg-gray-300 cursor-not-allowed text-white opacity-50 shadow-none transform-none"
                : ""
            }`}
          >
            {isEnrolled
              ? "Enrolled"
              : enrolling
              ? "Enrolling..."
              : "Enroll Course"}
          </button>
        </div>
      </div>
    </div>
  );
}

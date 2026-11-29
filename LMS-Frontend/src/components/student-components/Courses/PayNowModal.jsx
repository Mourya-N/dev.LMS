import React from "react";

export default function PayNowModal({
  open,
  onClose,
  onPayNow,
  course,
  order,
  isPaying,
  creatingOrder,
  errorMsg,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-lg p-5">
        <h3 className="text-lg font-semibold">Confirm Payment</h3>

        <div className="mt-3 text-sm text-gray-700 space-y-1">
          <div className="flex justify-between">
            <span>Course</span>
            <span className="font-medium">{course?.title}</span>
          </div>
          <div className="flex justify-between">
            <span>Price</span>
            <span className="font-medium">
              {course?.isFree ? "Free" : `₹ ${course?.price ?? 0}`}
            </span>
          </div>

          {order?.id && (
            <div className="text-[11px] text-gray-500 mt-2">
              Order ID: <span className="font-mono">{order.id}</span>
            </div>
          )}

          {errorMsg && (
            <div className="text-xs text-red-600 mt-2">{errorMsg}</div>
          )}
        </div>

        <div className="mt-5 flex gap-3">
          <button
            className="flex-1 border rounded-lg py-2 text-sm"
            onClick={onClose}
            disabled={isPaying}
          >
            Cancel
          </button>
          <button
            className={`flex-1 rounded-lg py-2 text-sm text-white ${
              isPaying || creatingOrder
                ? "bg-primary/60 cursor-not-allowed"
                : "bg-primary"
            }`}
            onClick={onPayNow}
            disabled={isPaying || creatingOrder}
          >
            {creatingOrder ? "Preparing…" : isPaying ? "Processing…" : "Pay Now"}
          </button>
        </div>
      </div>
    </div>
  );
}

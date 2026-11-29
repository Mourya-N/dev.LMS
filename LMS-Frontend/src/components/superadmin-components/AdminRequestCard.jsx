import React, { useState } from "react";
import { approveAdmin, deleteAdmin, rejectAdmin } from "../../services/AdminService";

function AdminRequestCard({ id, name, email, organization, phone, approved, onActionComplete }) {
  const [status, setStatus] = useState(() => {
    if (approved === true) return "Approved";
    if (approved === false) return "Pending";
    return "Pending";
  });

  const handleApprove = async () => {
    try {
      await approveAdmin(id);
      setStatus("Approved");
      onActionComplete();
    } catch (error) {
      console.error("Failed to approve admin:", error);
      alert("Approval failed. Please try again.");
    }
  };

  const handleReject = async () => {
    try {
      await rejectAdmin(id);
      setStatus("Rejected");
      onActionComplete();
    } catch (error) {
      console.error("Failed to reject admin:", error);
      alert("Rejection failed. Please try again.");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteAdmin(id);
      setStatus("Rejected");
      onActionComplete();
    } catch (error) {
      console.error("Failed to reject admin:", error);
      alert("Rejection failed. Please try again.");
    }
  };

  const statusColor = {
    Pending: "bg-amber-50 text-amber-700 border border-amber-100",
    Approved: "bg-emerald-50 text-emerald-700 border border-emerald-100",
    Rejected: "bg-red-50 text-red-700 border border-red-100",
  };

  return (
    <div className="brand-card brand-card-hover p-6 flex flex-col justify-between">
      <div>
        <h2 className="text-lg font-bold text-gray-800 mb-4">{name}</h2>
        <div className="space-y-2 text-sm text-gray-600 mb-6">
          <p className="flex justify-between">
            <span className="font-medium text-gray-400">Email:</span>
            <span className="font-semibold text-gray-700 truncate max-w-[180px]" title={email}>{email}</span>
          </p>
          <p className="flex justify-between">
            <span className="font-medium text-gray-400">Phone:</span>
            <span className="font-semibold text-gray-700">{phone || "-"}</span>
          </p>
          <p className="flex justify-between">
            <span className="font-medium text-gray-400">Organization:</span>
            <span className="font-semibold text-gray-700 truncate max-w-[160px]" title={organization}>{organization || "-"}</span>
          </p>
          <p className="flex justify-between items-center">
            <span className="font-medium text-gray-400">Status:</span>
            <span
              className={`inline-flex px-2.5 py-0.5 rounded-full text-xxs font-bold shadow-sm ${statusColor[status]}`}
            >
              {status}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-auto pt-4 border-t border-gray-100/50 flex flex-wrap gap-2">
        <button
          onClick={handleApprove}
          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-emerald-200 text-emerald-600 hover:bg-emerald-50 transition-all cursor-pointer"
        >
          Approve
        </button>
        <button
          onClick={handleReject}
          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-amber-200 text-amber-600 hover:bg-amber-50 transition-all cursor-pointer"
        >
          Reject
        </button>
        <button
          onClick={handleDelete}
          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-all cursor-pointer"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default AdminRequestCard;

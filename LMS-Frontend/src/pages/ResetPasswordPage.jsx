import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import axiosInstance from "../utils/axiosInstance";

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");
  const email = searchParams.get("email");
  const role = searchParams.get("role"); // ADMIN or STUDENT

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token || !email) {
      toast.error("Invalid or missing reset token/email in URL.");
      return;
    }

    if (!newPassword || !confirmPassword) {
      toast.warning("Please fill in all fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const resetPath = role?.toUpperCase() === "ADMIN" ? "/admins/reset-password-email" : "/users/reset-password-email";
      const response = await axiosInstance.post(resetPath, {
        token,
        newPassword,
      });

      toast.success(response.data?.message || "Password has been reset successfully.");
      
      // Delay navigation so user can see toast success
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to reset password. The link may have expired or is invalid.";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FCFBFE] via-[#F7F4FD] to-[#F1EAFF] flex items-center justify-center p-4 font-inter">
      <div className="bg-white/80 backdrop-blur-md p-8 rounded-3xl border border-gray-200/80 shadow-2xl shadow-purple-500/5 max-w-md w-full space-y-6">
        {/* Back navigation */}
        <button
          onClick={() => navigate("/login")}
          className="flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-primary transition-all bg-transparent border-none cursor-pointer"
        >
          <ArrowLeft size={16} /> Back to Login
        </button>

        {/* Title */}
        <div className="space-y-2 text-left">
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Create New Password</h2>
          <p className="text-xs text-gray-500 font-medium">
            Reset password for <span className="text-primary font-semibold">{email}</span>
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* New Password */}
          <div className="space-y-1.5 text-left">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              New Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-[#EEF2FC]/50 border border-gray-300 rounded-xl pl-4 pr-12 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-primary transition-all text-sm font-semibold"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer flex items-center"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5 text-left">
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
              Confirm Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="••••••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-[#EEF2FC]/50 border border-gray-300 rounded-xl pl-4 pr-12 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-primary transition-all text-sm font-semibold"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer flex items-center"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-[var(--primary)] text-white py-3 rounded-xl font-bold shadow-lg shadow-purple-500/10 active:scale-[0.98] transition-all duration-200 transform cursor-pointer text-sm disabled:opacity-50"
          >
            {loading ? "Resetting Password..." : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ResetPasswordPage;

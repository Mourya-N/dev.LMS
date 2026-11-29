import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getPaymentConfig, savePaymentConfig, deletePaymentConfig } from "../../services/OrgAdminService";
import { Settings, Lock, Eye, EyeOff, Info, Zap, Loader2, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import PageHeader from "../../components/common-components/PageHeader";

function OrgAdminPaymentConfig() {
  const { auth } = useAuth();
  const orgId = auth?.organizationId;

  const [keyId, setKeyId] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);

  const [showSecretKey, setShowSecretKey] = useState(false);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);

  const fetchConfig = async () => {
    try {
      setLoading(true);
      const res = await getPaymentConfig();
      if (res?.data) {
        setKeyId(res.data.keyId || "");
        setSecretKey(res.data.secretKey || "");
        setWebhookSecret(res.data.webhookSecret || "");
      }
    } catch (err) {
      console.error("Error fetching payment config:", err);
      toast.error("Failed to load payment credentials");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orgId) {
      fetchConfig();
    }
  }, [orgId]);

  const handleUpdateKeys = async (e) => {
    e.preventDefault();
    if (!keyId.trim() || !secretKey.trim() || !webhookSecret.trim()) {
      toast.error("Please fill in all credentials fields");
      return;
    }

    try {
      setSaving(true);
      const payload = {
        organizationId: orgId,
        keyId: keyId.trim(),
        secretKey: secretKey.trim(),
        webhookSecret: webhookSecret.trim(),
      };
      await savePaymentConfig(payload);
      toast.success("Razorpay credentials updated successfully!");
    } catch (err) {
      console.error("Error saving payment config:", err);
      toast.error("Failed to update credentials");
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveKeys = async () => {
    if (!window.confirm("Are you sure you want to remove your custom Razorpay credentials? Payments will fallback to the platform default credentials.")) {
      return;
    }

    try {
      setRemoving(true);
      await deletePaymentConfig();
      setKeyId("");
      setSecretKey("");
      setWebhookSecret("");
      toast.success("Razorpay credentials removed successfully!");
    } catch (err) {
      console.error("Error deleting payment config:", err);
      toast.error("Failed to remove credentials");
    } finally {
      setRemoving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
        <p className="text-sm text-gray-500 font-semibold mt-2">Loading configuration...</p>
      </div>
    );
  }

  return (
    <div className="w-full py-6 px-4 md:px-8 max-w-[1440px] mx-auto font-inter text-gray-800 min-h-screen space-y-8">
      {/* Title Header Banner */}
      <PageHeader
        title="Fee Configuration"
        subtitle="Manage system logic, receipts, and parent portal rules"
        icon={Settings}
      />

      {/* Main Configuration Card */}
      <form onSubmit={handleUpdateKeys} className="bg-white rounded-3xl border border-primary/10 shadow-xl overflow-hidden relative">
        {/* Top Accent Bar */}
        <div className="h-1.5 w-full bg-primary"></div>

        <div className="p-6 md:p-8 space-y-8">
          {/* Card Header section */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary/5 text-primary border border-primary/10 rounded-xl mt-0.5">
                <Lock className="w-5.5 h-5.5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Razorpay Credentials</h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  Direct Institute API keys for isolated payments
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Remove Keys Button */}
              {(keyId || secretKey || webhookSecret) && (
                <button
                  type="button"
                  onClick={handleRemoveKeys}
                  disabled={removing || saving}
                  className="inline-flex items-center justify-center gap-2 border border-red-200 hover:bg-red-50 text-red-600 px-5 py-3 rounded-2xl font-bold shadow-sm active:scale-98 transition duration-200 cursor-pointer disabled:opacity-50"
                >
                  {removing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Removing...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Remove Keys</span>
                    </>
                  )}
                </button>
              )}

              {/* Update Keys Button */}
              <button
                type="submit"
                disabled={saving || removing}
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 disabled:opacity-50 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-primary/10 active:scale-98 transition duration-200 cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-white fill-white" />
                    <span>Update Keys</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Form Inputs Fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* RAZORPAY KEY ID */}
            <div className="space-y-2">
              <label htmlFor="keyId" className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Razorpay Key ID
              </label>
              <input
                id="keyId"
                type="text"
                value={keyId}
                onChange={(e) => setKeyId(e.target.value)}
                placeholder="rzp_live_..."
                className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200/80 rounded-2xl font-semibold text-sm text-gray-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                autoComplete="off"
                required
              />
            </div>

            {/* SECRET KEY */}
            <div className="space-y-2">
              <label htmlFor="secretKey" className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Secret Key
              </label>
              <div className="relative">
                <input
                  id="secretKey"
                  type={showSecretKey ? "text" : "password"}
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  placeholder="Enter Razorpay Secret Key"
                  className="w-full pl-4 pr-12 py-3 bg-gray-50/50 border border-gray-200/80 rounded-2xl font-semibold text-sm text-gray-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowSecretKey(!showSecretKey)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1"
                >
                  {showSecretKey ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            {/* WEBHOOK SECRET */}
            <div className="space-y-2">
              <label htmlFor="webhookSecret" className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Webhook Secret
              </label>
              <div className="relative">
                <input
                  id="webhookSecret"
                  type={showWebhookSecret ? "text" : "password"}
                  value={webhookSecret}
                  onChange={(e) => setWebhookSecret(e.target.value)}
                  placeholder="Enter Webhook Secret"
                  className="w-full pl-4 pr-12 py-3 bg-gray-50/50 border border-gray-200/80 rounded-2xl font-semibold text-sm text-gray-800 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowWebhookSecret(!showWebhookSecret)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1"
                >
                  {showWebhookSecret ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>
          </div>

          {/* Security note alert */}
          <div className="flex items-start gap-3 bg-primary/5/50 border border-primary/10 rounded-2xl p-4">
            <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-primary leading-relaxed font-semibold">
              Security Note: These keys are used to process online payments directly to your institute's Razorpay account. Never share these credentials with unauthorized person.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

export default OrgAdminPaymentConfig;

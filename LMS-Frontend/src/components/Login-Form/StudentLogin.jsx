import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { jwtDecode } from "jwt-decode";
import google from "../../assets/google.png";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import { Mail, Lock, Eye, EyeOff, X, ArrowLeft, Smartphone, Key } from "lucide-react";
import { loadGoogleScript } from "../../utils/loadGoogleScript";
import { getMsalInstance } from "../../utils/msalConfig";


const getDeviceDetails = () => {
  let deviceId = localStorage.getItem("lms_device_id");
  if (!deviceId) {
    deviceId = "dev_" + Math.random().toString(36).substring(2, 15) + "_" + Date.now();
    localStorage.setItem("lms_device_id", deviceId);
  }

  const userAgent = navigator.userAgent;
  let deviceType = "Desktop/Laptop";
  let deviceCompany = "Unknown";

  if (/iPad|iPhone|iPod/.test(userAgent)) {
    deviceType = "Mobile/Tablet";
    deviceCompany = "Apple";
  } else if (/Macintosh|Mac OS X/.test(userAgent)) {
    deviceType = "MacBook/Mac Desktop";
    deviceCompany = "Apple";
  } else if (/Windows/.test(userAgent)) {
    deviceType = "Windows PC";
    deviceCompany = "Microsoft";
  } else if (/Android/.test(userAgent)) {
    deviceType = "Android Device";
    deviceCompany = "Google/Android";
  } else if (/Linux/.test(userAgent)) {
    deviceType = "Linux PC";
    deviceCompany = "Linux";
  }

  let browserName = "Browser";
  if (userAgent.indexOf("Chrome") > -1) browserName = "Chrome";
  else if (userAgent.indexOf("Safari") > -1) browserName = "Safari";
  else if (userAgent.indexOf("Firefox") > -1) browserName = "Firefox";
  else if (userAgent.indexOf("MSIE") > -1 || !!document.documentMode) browserName = "IE";
  else if (userAgent.indexOf("Edge") > -1) browserName = "Edge";

  return {
    deviceId,
    deviceType: `${deviceType} (${browserName})`,
    deviceCompany,
    location: "Local Network"
  };
};

function StudentLogin() {
  const [isOAuthLoading, setIsOAuthLoading] = useState(false);
  const { setStudentAuth } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [mail, setMail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSend, setOtpSend] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [conflictData, setConflictData] = useState(null);
  const [showConflictModal, setShowConflictModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadGoogleScript().then((google) => {
      if (google && google.accounts) {
        if (!window.googleInitialized) {
          google.accounts.id.initialize({
            client_id: "715438242977-kpj7g1jj00kvp6bj88nn8tpu84b4sjig.apps.googleusercontent.com",
            callback: (res) => {
              // Retrieve and call active callback
              if (window.handleGoogleCredentialResponse) {
                window.handleGoogleCredentialResponse(res);
              }
            },
          });
          window.googleInitialized = true;
        }

        // Set the active callback for this render instance
        window.handleGoogleCredentialResponse = handleGoogleCredentialResponse;
        
        // Render hidden button so we can programmatically click it if One Tap is blocked
        const googleBtnContainer = document.getElementById("hiddenGoogleBtn");
        if (googleBtnContainer) {
          google.accounts.id.renderButton(googleBtnContainer, {
            theme: "outline",
            size: "large",
            width: googleBtnContainer.offsetWidth || 200,
            text: "signin_with",
            shape: "rectangular",
            logo_alignment: "left"
          });
        }
      }
    });
  }, []);

  const handleGoogleCredentialResponse = async (response) => {
    const idToken = response.credential;
    await handleOAuthLogin("google", idToken);
  };

  const handleGoogleSignInClick = () => {
    if (isOAuthLoading) return;
    if (window.google && window.google.accounts) {
      // 1. Try One Tap prompt
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          // 2. Fallback to programmatic click of hidden button
          const btn = document.getElementById("hiddenGoogleBtn")?.querySelector('[role="button"]') ||
                      document.getElementById("hiddenGoogleBtn")?.querySelector('iframe') ||
                      document.getElementById("hiddenGoogleBtn")?.querySelector('div');
          if (btn) {
            btn.click();
          }
        }
      });
    } else {
      toast.error("Google sign-in is initializing. Please try again in a moment.");
    }
  };

  const handleMicrosoftSignInClick = async () => {
    if (isOAuthLoading) return;
    setIsOAuthLoading(true);
    try {
      const msal = await getMsalInstance();
      
      try {
        const loginResponse = await msal.loginPopup({
          scopes: ["user.read", "openid", "profile", "email"],
          prompt: "select_account"
        });
        const idToken = loginResponse.idToken;
        await handleOAuthLogin("microsoft", idToken);
      } catch (error) {
        // If interaction_in_progress, clear storage cache of MSAL keys and retry
        if (error.errorCode === "interaction_in_progress" || error.message?.includes("interaction_in_progress")) {
          console.warn("MSAL interaction in progress. Clearing interaction state and retrying...");
          for (let i = 0; i < sessionStorage.length; i++) {
            const key = sessionStorage.key(i);
            if (key && key.startsWith("msal.")) {
              sessionStorage.removeItem(key);
              i--;
            }
          }
          // Retry interaction
          const loginResponse = await msal.loginPopup({
            scopes: ["user.read", "openid", "profile", "email"],
            prompt: "select_account"
          });
          const idToken = loginResponse.idToken;
          await handleOAuthLogin("microsoft", idToken);
        } else {
          throw error;
        }
      }
    } catch (error) {
      console.error("Microsoft login error:", error);
      const isCancel = error.errorCode === "user_cancelled" || 
                      error.message?.includes("user_cancelled") || 
                      error.message?.includes("User cancelled");
      if (!isCancel) {
        toast.error("Microsoft Sign-In failed or was cancelled.");
      }
    } finally {
      setIsOAuthLoading(false);
    }
  };

  const handleOAuthLogin = async (provider, idToken) => {
    const consent = localStorage.getItem("cookieConsent");
    if (consent !== "accepted") {
      toast.error("Please accept cookies in the banner at the bottom of the page to log in.");
      window.dispatchEvent(new Event("show-cookie-banner"));
      return;
    }

    try {
      const res = await axiosInstance.post("/users/oauth-login", {
        provider,
        idToken
      });

      toast.success("Login Successful");
      const { token, email, name } = res.data;
      const decoded = jwtDecode(token);
      const { sub: user, role, userId, organizationId } = decoded;

      localStorage.setItem("userRole", role);
      localStorage.setItem("name", name);
      localStorage.setItem("email", email);
      localStorage.setItem("userId", userId);
      localStorage.setItem("organizationId", organizationId);
      localStorage.setItem("sessionActive", "true");

      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;

      try {
        const userRes = await axiosInstance.get(`/users/${userId}`);
        const learningMode = userRes.data?.learningMode || "ONLINE";
        localStorage.setItem("learningMode", learningMode);
      } catch (e) {
        localStorage.setItem("learningMode", "ONLINE");
      }

      setStudentAuth({
        token,
        email,
        name,
        userId,
        organizationId,
      });

      if (role === "USER") {
        navigate("/student");
      }
    } catch (err) {
      const errorMessage =
        err.response?.data ||
        err.response?.data?.error ||
        err.response?.data?.message ||
        "OAuth Login Failed";
      toast.error(errorMessage);
    }
  };


  const handleClick = async (e, isForce = false) => {
    if (e) e.preventDefault();

    if (!mail || !password) {
      toast.warning("Please fill in all fields");
      return;
    }

    const consent = localStorage.getItem("cookieConsent");
    if (consent !== "accepted") {
      toast.error("Please accept cookies in the banner at the bottom of the page to log in.");
      window.dispatchEvent(new Event("show-cookie-banner"));
      return;
    }

    const { deviceId, deviceType, deviceCompany, location } = getDeviceDetails();

    try {
      const response = await axiosInstance.post(
        "/users/login",
        { 
          email: mail, 
          password,
          deviceId,
          deviceType,
          deviceCompany,
          location,
          force: isForce
        }
      );
      toast.success("Login Successful");
      setShowConflictModal(false);
      setConflictData(null);

      const { token, email, name } = response.data;
      const decoded = jwtDecode(token);
      console.log("Decoded", decoded);
      const { sub: user, role, exp, iat, userId, organizationId } = decoded;

      localStorage.setItem("userRole", role);
      localStorage.setItem("name", name);
      localStorage.setItem("email", email);
      localStorage.setItem("userId", userId);
      localStorage.setItem("organizationId", organizationId);
      localStorage.setItem("sessionActive", "true");
      // NOTE: Access token is intentionally NOT stored in localStorage.
      // It lives only in memory (axiosInstance header + React state) to prevent XSS theft.
      // On page refresh, the httpOnly refresh token cookie silently issues a new access token.

      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;

      // Fetch learningMode from user-service and persist for dashboard access control
      try {
        const userRes = await axiosInstance.get(`/users/${userId}`);
        const learningMode = userRes.data?.learningMode || "ONLINE";
        localStorage.setItem("learningMode", learningMode);
      } catch (e) {
        // Default to ONLINE if fetch fails
        localStorage.setItem("learningMode", "ONLINE");
      }

      setStudentAuth({
        token,
        email,
        name,
        userId,
        organizationId,
      });

      if (role === "USER") {
        navigate("/student");
      }
    } catch (err) {
      if (err.response && err.response.status === 409) {
        setConflictData(err.response.data);
        setShowConflictModal(true);
        return;
      }
      const errorMessage =
        (typeof err.response?.data === "string" ? err.response.data : null) ||
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Login Failed";
      toast.error(errorMessage);
    }
  };

  const handleOtpSend = async () => {
    if (!mobile) {
      toast.warning("Please enter your mobile number");
      return;
    }
    try {
      await axiosInstance.post("/users/request-reset-otp", {
        mobile,
      });
      setOtpSend(true);
      toast.success("OTP sent successfully");
    } catch (err) {
      toast.warning("OTP could not be sent");
    }
  };

  const [resetEmail, setResetEmail] = useState("");
  const [emailResetLoading, setEmailResetLoading] = useState(false);

  const handleEmailResetSend = async () => {
    if (!resetEmail) {
      toast.warning("Please enter your email address");
      return;
    }
    setEmailResetLoading(true);
    try {
      await axiosInstance.post("/users/request-reset-password", {
        email: resetEmail,
      });
      toast.success("Successfully sent");
      setShowModal(false);
      setResetEmail("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send reset link.");
    } finally {
      setEmailResetLoading(false);
    }
  };

  const handleOtpVerify = async () => {
    if (!otp || !newPassword) {
      toast.warning("Please fill in OTP and new password");
      return;
    }
    try {
      await axiosInstance.post("/users/reset-password", {
        mobile,
        otp,
        newPassword,
      });
      setShowModal(false);
      setOtpSend(false);
      setMobile("");
      setOtp("");
      setNewPassword("");
      toast.success("Password changed successfully");
    } catch (err) {
      toast.warning("Failed to change password");
    }
  };

  const inputClass =
    "w-full border border-slate-200 bg-white rounded-xl px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-medium placeholder:text-slate-400";

  return (
    <div className="w-full space-y-6 text-left">
      {/* Form Fields */}
      <form onSubmit={handleClick} className="space-y-5">
        {/* Email Field */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Email
          </label>
          <input
            type="email"
            placeholder="Enter your email here"
            value={mail}
            onChange={(e) => setMail(e.target.value)}
            className={inputClass}
            required
          />
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass + " pr-12"}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer flex items-center"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Options Row */}
        <div className="flex justify-between items-center text-xs py-1">
          <label className="flex items-center gap-2 text-slate-655 font-semibold cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-primary accent-primary focus:ring-primary/30 cursor-pointer"
            />
            <span className="text-slate-500 font-medium">Remember me</span>
          </label>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="text-primary hover:text-primary/80 font-bold uppercase tracking-wider text-[11px] bg-transparent border-none cursor-pointer transition-colors"
          >
            Forgot Password?
          </button>
        </div>

        {/* Submit Sign In Button */}
        <div className="flex justify-center pt-2">
          <button
            type="submit"
            className="w-full bg-primary hover:bg-primary/95 text-white py-3 rounded-xl font-bold uppercase tracking-wider text-xs shadow-sm transition duration-200 active:scale-95 cursor-pointer text-center"
          >
            Sign in
          </button>
        </div>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-4 text-slate-400 text-xs py-2 justify-center w-full">
        <hr className="w-16 border-slate-200" />
        <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">or continue with</span>
        <hr className="w-16 border-slate-200" />
      </div>

      {/* Hidden container for programmatic native Google Sign-in */}
      <div id="hiddenGoogleBtn" style={{ display: "none" }}></div>

      {/* Social Login Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleGoogleSignInClick}
          disabled={isOAuthLoading}
          className="flex items-center justify-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 py-2.5 rounded-xl font-bold uppercase tracking-wider text-[10px] transition duration-200 cursor-pointer shadow-sm bg-white active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
        >
          <img src={google} alt="Google logo" className="w-4 h-4 object-contain" />
          <span>Google</span>
        </button>
        <button
          type="button"
          onClick={handleMicrosoftSignInClick}
          disabled={isOAuthLoading}
          className="flex items-center justify-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 py-2.5 rounded-xl font-bold uppercase tracking-wider text-[10px] transition duration-200 cursor-pointer shadow-sm bg-white active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
        >
          <svg className="w-4 h-4" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="0" y="0" width="11" height="11" fill="#F25022"/>
            <rect x="12" y="0" width="11" height="11" fill="#7FBA00"/>
            <rect x="0" y="12" width="11" height="11" fill="#00A4EF"/>
            <rect x="12" y="12" width="11" height="11" fill="#FFB900"/>
          </svg>
          <span>Microsoft</span>
        </button>
      </div>


      {/* Sign Up Redirect */}
      <div className="text-center pt-2">
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
          Don’t have an Account?{" "}
          <button
            type="button"
            onClick={() => navigate("/signup")}
            className="text-primary hover:text-primary/80 font-bold bg-transparent border-none cursor-pointer transition-colors ml-1.5"
          >
            Sign up
          </button>
        </p>
      </div>

      {/* Reset Password Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/45 p-4 transition-all duration-300">
          <div className="bg-white relative rounded-[32px] border border-slate-200 p-8 w-full max-w-md shadow-2xl space-y-6">
            {/* Close Button */}
            <button
              onClick={() => {
                setShowModal(false);
                setResetEmail("");
              }}
              className="absolute top-4 right-4 cursor-pointer text-slate-450 hover:text-rose-600 font-bold p-1 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors"
              aria-label="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Icon Banner */}
            <div className="mx-auto w-14 h-14 bg-primary/5 border border-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-sm">
              <Key className="w-6 h-6" />
            </div>

            {/* Title */}
            <div className="space-y-2 text-center">
              <h2 className="text-xl font-bold text-slate-800 uppercase tracking-wider">
                Reset Password
              </h2>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed font-semibold">
                Enter your registered email address to receive a secure password reset link.
              </p>
            </div>

            {/* Email Reset Field */}
            <div className="space-y-4">
              <div className="space-y-1.5 text-left">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-505">
                  Email Address
                </label>
                <div className="relative flex items-center bg-white border border-slate-200 rounded-xl focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all duration-200">
                  <Mail className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none" />
                  <input
                    type="email"
                    placeholder="Enter registered email"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full bg-transparent pl-12 pr-4 py-3 text-slate-800 placeholder-slate-400 focus:outline-none text-sm font-semibold"
                    required
                  />
                </div>
              </div>

              {/* Email Action Button */}
              <button
                type="button"
                onClick={handleEmailResetSend}
                disabled={emailResetLoading}
                className="w-full bg-primary hover:bg-primary/95 text-white py-3 rounded-xl font-bold uppercase tracking-wider text-xs shadow-sm transition disabled:opacity-50 cursor-pointer"
              >
                {emailResetLoading ? "Sending Link..." : "Send Reset Link"}
              </button>
            </div>

            {/* Helper Text */}
            <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              We'll send you a link to securely reset your password.
            </p>
          </div>
        </div>
      )}

      {/* Device Conflict Modal */}
      {showConflictModal && conflictData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/45 p-4 transition-all duration-300">
          <div className="bg-white relative rounded-[32px] border border-slate-200 p-8 w-full max-w-md shadow-2xl space-y-6">
            {/* Close Button */}
            <button
              onClick={() => {
                setShowConflictModal(false);
                setConflictData(null);
              }}
              className="absolute top-4 right-4 cursor-pointer text-slate-400 hover:text-rose-600 font-bold p-1 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors"
              aria-label="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Icon Banner */}
            <div className="mx-auto w-14 h-14 bg-rose-50 border border-rose-100/50 rounded-2xl flex items-center justify-center text-rose-500 shadow-sm">
              <Smartphone className="w-6 h-6" />
            </div>

            {/* Title */}
            <div className="space-y-2 text-center">
              <h2 className="text-xl font-bold text-slate-800 uppercase tracking-wider">
                Device Limit Reached
              </h2>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed font-semibold">
                You are already logged in on another device. You must log out of that account first before logging in here.
              </p>
            </div>

            {/* Active Device Info Box */}
            <div className="bg-slate-50/50 border border-slate-200/60 rounded-2xl p-5 space-y-3 text-left text-[13px] font-semibold text-slate-600">
              <div className="flex justify-between items-center pb-2.5 border-b border-slate-200/50">
                <span className="text-slate-500">Active User:</span>
                <span className="font-bold text-primary bg-primary/5 border border-primary/10 px-2.5 py-0.5 rounded-full text-xs">
                  {conflictData.activeDeviceUsername || "Student"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Company / Brand:</span>
                <span className="font-bold text-slate-800">{conflictData.activeDeviceCompany || "Unknown"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Device Type:</span>
                <span className="font-bold text-slate-800">{conflictData.activeDeviceType || "Unknown"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Location:</span>
                <span className="font-bold text-slate-800">{conflictData.activeLocation || "Unknown"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Logged In At:</span>
                <span className="font-bold text-slate-800 text-xs">
                  {conflictData.activeLoginTime ? new Date(conflictData.activeLoginTime).toLocaleString() : "Unknown"}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={(e) => handleClick(e, true)}
                className="w-full bg-primary hover:bg-primary/95 text-white py-3 rounded-xl font-bold uppercase tracking-wider text-xs shadow-sm transition cursor-pointer"
              >
                Log Out Other Session & Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConflictModal(false);
                  setConflictData(null);
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-bold uppercase tracking-wider text-xs transition cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentLogin;

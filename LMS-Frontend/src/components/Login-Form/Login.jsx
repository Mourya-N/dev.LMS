import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/axiosInstance";
import { useAuth } from "../../context/AuthContext";
import { jwtDecode } from "jwt-decode";
import CustomInput from "../common-components/CustomInput";
import CustomButton from "../common-components/CustomButton";
import google from "../../assets/google.png";
import { loadGoogleScript } from "../../utils/loadGoogleScript";
import { getMsalInstance } from "../../utils/msalConfig";


function Login() {
  const [isOAuthLoading, setIsOAuthLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { setAuth } = useAuth();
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

        // Set active callback
        window.handleGoogleCredentialResponse = handleGoogleCredentialResponse;
        
        // Render hidden button so we can programmatically click it if One Tap is blocked
        const googleBtnContainer = document.getElementById("hiddenGoogleBtnAdmin");
        if (googleBtnContainer) {
          google.accounts.id.renderButton(googleBtnContainer, {
            type: "standard",
            theme: "outline",
            size: "large"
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
          const btn = document.getElementById("hiddenGoogleBtnAdmin")?.querySelector('[role="button"]') ||
                      document.getElementById("hiddenGoogleBtnAdmin")?.querySelector('iframe') ||
                      document.getElementById("hiddenGoogleBtnAdmin")?.querySelector('div');
          if (btn) {
            btn.click();
          }
        }
      });
    } else {
      alert("Google sign-in is initializing. Please try again in a moment.");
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
        alert("Microsoft Sign-In failed or was cancelled.");
      }
    } finally {
      setIsOAuthLoading(false);
    }
  };

  const handleOAuthLogin = async (provider, idToken) => {
    const consent = localStorage.getItem("cookieConsent");
    if (consent !== "accepted") {
      alert("Please accept cookies in the banner at the bottom of the page to log in.");
      window.dispatchEvent(new Event("show-cookie-banner"));
      return;
    }

    try {
      const res = await axiosInstance.post("/auth/oauth-login", {
        provider,
        idToken
      });

      const { token } = res.data;
      const decoded = jwtDecode(token);
      const {
        role,
        sub: user,
        id: adminId,
        name,
        organizationId,
        organizationName,
      } = decoded;

      localStorage.setItem("userRole", role);
      localStorage.setItem("email", user);
      localStorage.setItem("name", name || "");
      localStorage.setItem("adminId", adminId || "");
      localStorage.setItem("organizationId", organizationId || "");
      localStorage.setItem("organizationName", organizationName || "");
      localStorage.setItem("sessionActive", "true");

      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;

      setAuth({
        isLoggedIn: true,
        user,
        adminId,
        role,
        token,
        name,
        organizationId,
        organizationName,
      });

      switch (role) {
        case "SUPER_ADMIN":
          navigate("/superadmin");
          break;
        case "instructor":
          navigate("/instructor");
          break;
        case "student":
          navigate("/student");
          break;
        case "ORG_ADMIN":
          navigate("/orgadmin");
          break;
        default:
          navigate("/");
      }
    } catch (err) {
      const errorMessage =
        err.response?.data ||
        err.response?.data?.error ||
        err.response?.data?.message ||
        "OAuth Login Failed";
      alert(errorMessage);
    }
  };

  const handleClick = async (e) => {
    e.preventDefault();

    const consent = localStorage.getItem("cookieConsent");
    if (consent !== "accepted") {
      alert("Please accept cookies in the banner at the bottom of the page to log in.");
      window.dispatchEvent(new Event("show-cookie-banner"));
      return;
    }

    try {
      const res = await axiosInstance.post(
        "/auth/login",
        { email, password }
      );

      const { token } = res.data;
      const decoded = jwtDecode(token);
      const {
        role,
        sub: user,
        id: adminId,
        name,
        organizationId,
        organizationName,
      } = decoded;

      console.log(decoded);

      localStorage.setItem("userRole", role);
      localStorage.setItem("email", user);
      localStorage.setItem("name", name || "");
      localStorage.setItem("adminId", adminId || "");
      localStorage.setItem("organizationId", organizationId || "");
      localStorage.setItem("organizationName", organizationName || "");
      localStorage.setItem("sessionActive", "true");
      // NOTE: Access token is intentionally NOT stored in localStorage.
      // It lives only in memory (axiosInstance header + React state) to prevent XSS theft.
      // On page refresh, the httpOnly refresh token cookie silently issues a new access token.

      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;

      setAuth({
        isLoggedIn: true,
        user,
        adminId,
        role,
        token,
        name,
        organizationId,
        organizationName,
      });

      switch (role) {
        case "SUPER_ADMIN":
          navigate("/superadmin");
          break;
        case "instructor":
          navigate("/instructor");
          break;
        case "student":
          navigate("/student");
          break;
        case "ORG_ADMIN":
          navigate("/orgadmin");
          break;
        default:
          navigate("/");
      }
    } catch (err) {
      const errorMessage =
        (typeof err.response?.data === "string" ? err.response.data : null) ||
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Login failed";
      alert(errorMessage);
    }
  };

  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const handleSendResetLink = async () => {
    if (!resetEmail) {
      alert("Please enter your email address");
      return;
    }
    setResetLoading(true);
    try {
      await axiosInstance.post("/admins/request-reset-password", {
        email: resetEmail,
      });
      alert("Password reset link sent to your email!");
      setShowResetModal(false);
      setResetEmail("");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send reset link.");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleClick} className="flex flex-col gap-4">
        <CustomInput
          label="Email"
          type="email"
          placeholder="Enter your email here"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <CustomInput
          label="Password"
          type="password"
          placeholder="***********"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="flex justify-between items-center text-xs">
          <label className="flex items-center gap-2 text-slate-500 font-semibold cursor-pointer select-none">
            <input type="checkbox" className="accent-primary w-4 h-4 cursor-pointer rounded border-slate-350" />
            <span className="text-slate-550 font-medium">Remember me</span>
          </label>
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="text-primary hover:text-primary/80 font-bold uppercase tracking-wider text-[11px] bg-transparent border-none cursor-pointer"
          >
            Forgot Password?
          </button>
        </div>

        <div className="space-y-4 mt-2">
          <button
            type="submit"
            className="w-full bg-primary hover:bg-primary/95 text-white py-3 rounded-xl font-bold uppercase tracking-wider text-xs shadow-sm transition duration-200 active:scale-95 cursor-pointer text-center"
          >
            Sign in
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 text-slate-400 text-xs py-2 justify-center w-full">
            <hr className="w-16 border-slate-200" />
            <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px]">or continue with</span>
            <hr className="w-16 border-slate-200" />
          </div>

          {/* Hidden container for programmatic native Google Sign-in */}
          <div id="hiddenGoogleBtnAdmin" style={{ display: "none" }}></div>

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

        </div>
      </form>

      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4">
          <div className="bg-white relative rounded-[32px] border border-slate-200 p-8 w-full max-w-md shadow-xl space-y-6">
            <button
              onClick={() => {
                setShowResetModal(false);
                setResetEmail("");
              }}
              className="absolute top-4 right-4 cursor-pointer text-slate-400 hover:text-primary font-bold text-lg bg-transparent border-none"
              aria-label="Close Modal"
            >
              ✕
            </button>

            <h2 className="text-xl font-bold text-slate-800 text-center uppercase tracking-wider">
              Reset Password
            </h2>
            <p className="text-xs text-slate-500 text-center font-semibold leading-relaxed">
              Enter your registered email address and we'll send you a link to reset your password.
            </p>

            <div className="space-y-4">
              <CustomInput
                label="Email Address"
                type="email"
                placeholder="Enter your email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />

              <CustomButton
                text={resetLoading ? "Sending Link..." : "Send Reset Link"}
                action={handleSendResetLink}
                disabled={resetLoading}
                className="w-full bg-primary hover:bg-primary/95 text-white py-3 rounded-xl font-bold uppercase tracking-wider text-xs transition shadow-sm disabled:opacity-50"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;

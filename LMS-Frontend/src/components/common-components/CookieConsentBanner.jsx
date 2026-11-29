import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/axiosInstance";

function CookieConsentBanner() {
  const [consent, setConsent] = useState(localStorage.getItem("cookieConsent"));
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show banner if no consent has been given yet or if it was rejected previously but we want to prompt
    if (!consent) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 800); // smooth delay
      return () => clearTimeout(timer);
    }
  }, [consent]);

  // Expose a custom event listener to show banner if required
  useEffect(() => {
    const handleShowBanner = () => {
      setIsVisible(true);
    };
    window.addEventListener("show-cookie-banner", handleShowBanner);
    return () => window.removeEventListener("show-cookie-banner", handleShowBanner);
  }, []);

  const handleAccept = () => {
    localStorage.setItem("cookieConsent", "accepted");
    axiosInstance.defaults.withCredentials = true;
    setConsent("accepted");
    setIsVisible(false);
  };

  const handleReject = () => {
    localStorage.setItem("cookieConsent", "rejected");
    axiosInstance.defaults.withCredentials = false;
    setConsent("rejected");
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:max-w-md z-[9999] animate-cookie-slide">
      <style>{`
        @keyframes slideInUp {
          from {
            transform: translateY(100px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-cookie-slide {
          animation: slideInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
      <div className="bg-white/95 backdrop-blur-md border border-slate-200 shadow-2xl rounded-2xl p-6 flex flex-col gap-4 transition-all duration-300">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
              <path d="M8.5 8.5v.01" />
              <path d="M16 15.5v.01" />
              <path d="M12 12v.01" />
              <path d="M11 17v.01" />
              <path d="M7 14v.01" />
            </svg>
          </div>
          <div className="space-y-1">
            <h4 className="text-base font-semibold text-slate-900">
              We Value Your Privacy
            </h4>
            <p className="text-xs text-slate-650 leading-relaxed">
              We use secure, HttpOnly cookies strictly for authenticating your session and keeping you logged in. Rejecting cookies will prevent persistent authentication.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            onClick={handleReject}
            className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition duration-200 cursor-pointer"
          >
            Reject
          </button>
          <button
            onClick={handleAccept}
            className="px-5 py-2.5 text-xs font-bold text-white bg-primary hover:bg-[#8b46f5] active:scale-95 transition-all duration-200 rounded-xl shadow-lg shadow-primary/10 cursor-pointer"
          >
            Accept Cookies
          </button>
        </div>
      </div>
    </div>
  );
}

export default CookieConsentBanner;

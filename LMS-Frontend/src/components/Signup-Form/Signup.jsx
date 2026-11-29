import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { jwtDecode } from "jwt-decode";
import CustomInput from "../common-components/CustomInput";
import CustomButton from "../common-components/CustomButton";
import google from "../../assets/google.png";
import loginImage from "../../assets/login-leftbg.jpg";
import loginman from "../../assets/login-man.svg";
import back from "../../assets/backbutton.png";
import { toast } from "react-toastify";
import Select from "react-select";
import { countryCodes } from "../../assets/countrycode";

function Signup() {
  const [otp, setOtp] = useState("");
  const [otpSend, setOtpSend] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mobile, setMobile] = useState("");
  const [countryCode, setCountryCode] = useState("+91");

  const navigate = useNavigate();

  const handleOtpSend = async () => {
    try {
      await axios.post("http://localhost:8080/api/users/request-otp", {
        mobile: countryCode + mobile,
      });
      setOtpSend(true);
      toast.success("OTP sent successfully");
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.response?.data?.message || "OTP not sent";
      toast.warning(errorMessage);
    }
  };

  const handleOtpVerify = async () => {
    try {
      await axios.post("http://localhost:8080/api/users/verify-otp", {
        mobile: countryCode + mobile,
        otp,
      });
      setOtpSend(false);
      setOtpVerified(true);
      toast.success("OTP verified successfully");
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.response?.data?.message || "OTP not Verified";
      toast.warning(errorMessage);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    try {
      const res = await axios.post("http://localhost:8080/api/users/register", {
        name,
        email,
        password,
        mobile: countryCode + mobile,
      });

      const { info } = res.data;

      console.log(info);
      toast.success("Registration successful");

      navigate("/login");
    } catch (err) {
      const errorMessage = err.response?.data?.error || err.response?.data?.message || "Signup failed";
      alert(errorMessage);
    }
  };

  const inputClass =
    "w-full border border-slate-200 bg-white rounded-xl px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-medium placeholder:text-slate-400";

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50/60 font-inter">
      {/* Image Container */}
      <div
        className="hidden lg:flex flex-col relative lg:w-1/2 min-h-screen overflow-hidden"
        style={{
          backgroundImage: `url(${loginImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/60 to-slate-900/80" />

        {/* Back Button */}
        <div className="relative z-10 p-8">
          <img
            className="w-9 h-9 cursor-pointer hover:scale-105 transition-transform"
            src={back}
            alt="Go Back"
            onClick={() => navigate("/")}
          />
        </div>

        {/* Text */}
        <div className="relative z-10 flex-1 flex flex-col justify-center px-16 pb-12 w-2/3 mx-auto">
          <div className="flex w-full justify-start items-baseline gap-4 mb-2">
            <h1 className="text-white text-4xl font-bold leading-tight tracking-tight">
              Sign Up
            </h1>
            <img className="w-40 h-40 object-cover" src={loginman} alt="Illustration" />
          </div>
          <p className="text-white/60 font-semibold text-left leading-relaxed">
            Create an account to enjoy the best learning management experience.
          </p>
        </div>
      </div>

      {/* OTP Container */}
      {!otpVerified && (
        <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 py-12 min-h-screen lg:min-h-0 relative">
          
          {/* Mobile back */}
          <div className="lg:hidden mb-2">
            <img
              className="w-9 h-9 cursor-pointer hover:scale-105 transition-transform"
              src={back}
              alt="Go Back"
              onClick={() => navigate("/")}
            />
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm max-w-md w-full mx-auto space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
                OTP Verification
              </h2>
              <p className="text-xs text-slate-500 font-semibold mt-2 leading-relaxed">
                Enter your mobile number to receive a secure verification code.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex gap-2 items-center">
                <div className="w-1/3">
                  <Select
                    options={countryCodes}
                    value={countryCodes.find((c) => c.value === countryCode)}
                    onChange={(selected) => setCountryCode(selected.value)}
                    className="text-xs"
                    styles={{
                      control: (base) => ({
                        ...base,
                        padding: "4px",
                        borderRadius: "0.75rem",
                        borderColor: "#e2e8f0",
                        boxShadow: "none",
                        "&:hover": {
                          borderColor: "var(--primary)"
                        }
                      }),
                    }}
                    isSearchable
                  />
                </div>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className={inputClass}
                  placeholder="Enter mobile number"
                />
              </div>

              {otpSend && (
                <div className="space-y-4">
                  <CustomInput
                    label="Verification Code"
                    type="text"
                    placeholder="Enter the 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </div>
              )}

              <CustomButton
                text={otpSend ? "Verify OTP" : "Send OTP"}
                action={otpSend ? handleOtpVerify : handleOtpSend}
                className="w-full bg-primary hover:bg-primary/95 text-white py-3 rounded-xl font-bold uppercase tracking-wider text-xs shadow-sm transition mt-2 cursor-pointer"
              />
            </div>

            <div className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              {otpSend
                ? "Didn't receive the OTP?"
                : "We’ll send you a 6-digit code."}
            </div>
          </div>
        </div>
      )}

      {/* Form Container */}
      {otpVerified && (
        <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 py-12 min-h-screen lg:min-h-0 relative">
          
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm max-w-lg w-full mx-auto flex flex-col gap-6">
            <div className="text-left">
              <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Welcome to Skyllx</h2>
              <p className="text-xs text-slate-500 mt-2 font-semibold leading-relaxed">
                🚀 Join thousands of learners building their skills with our premium LMS content securely.
              </p>
            </div>

            <form className="flex flex-col gap-4">
              <CustomInput
                label="Name"
                type="text"
                placeholder="Enter your name here"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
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
              <CustomInput
                label="Confirm Password"
                type="password"
                placeholder="***********"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </form>

            <span className="text-emerald-600 text-xs font-semibold flex items-center gap-1.5 bg-emerald-50 border border-emerald-100/50 p-2.5 rounded-xl w-fit shadow-sm">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              Mobile number verified
            </span>

            <div className="flex flex-col items-center gap-3">
              <CustomButton
                text="Sign up"
                action={handleSubmit}
                className="w-full bg-primary hover:bg-primary/95 text-white py-3 rounded-xl font-bold uppercase tracking-wider text-xs shadow-sm transition cursor-pointer"
              />
              
              <div className="flex w-full items-center gap-2 text-slate-400 text-xxs my-1.5">
                <hr className="flex-grow border-slate-200" />
                <span className="font-bold text-slate-400 uppercase tracking-wider">or</span>
                <hr className="flex-grow border-slate-200" />
              </div>

              <p className="text-center text-xs font-bold text-slate-500 uppercase tracking-wider">
                Already have an Account?{" "}
                <span
                  onClick={() => navigate("/login")}
                  className="text-primary hover:text-primary/80 cursor-pointer ml-1.5"
                >
                  Sign in
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Signup;

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import pic1 from "../../assets/icon1.svg";
import pic2 from "../../assets/icon2.svg";
import pic3 from "../../assets/icon3.svg";
import pic4 from "../../assets/icon4.svg";
import pic5 from "../../assets/icon5.svg";
import pic6 from "../../assets/icon6.svg";
import GradientButton from "./GradientButton";
import {
  Rocket,
  Users,
  Award,
  BookOpen,
  GraduationCap
} from "lucide-react";
import Icon from "./Icon";

function OpeningScreen() {
  const navigate = useNavigate();

  const iconData = [
    {
      src: pic1,
      className:
        "top-[100px] left-[15%] w-14 h-14 sm:w-12 sm:h-12 md:w-18 md:h-18 lg:top-[90px] lg:left-[-5%] lg:w-20 lg:h-20",
      delay: 0,
    },
    {
      src: pic2,
      className:
        "top-[130px] left-[40%] w-18 h-18 sm:w-11 sm:h-11 md:w-24 md:h-24 lg:top-[170px] lg:left-[30%] lg:w-26 lg:h-26",
      delay: 0.2,
    },
    {
      src: pic3,
      className:
        "top-[30px] left-[40%] w-14 h-14 sm:w-12 sm:h-12 md:w-18 md:h-18 lg:top-[30px] lg:left-[35%] lg:w-20 lg:h-20",
      delay: 0.4,
    },
    {
      src: pic4,
      className:
        "top-[-20px] left-[70%] w-18 h-18 sm:w-11 sm:h-11 md:w-24 md:h-24 lg:top-[-40px] lg:left-[65%] lg:w-26 lg:h-26",
      delay: 0.6,
    },
    {
      src: pic5,
      className:
        "top-[-20px] left-[10%] w-18 h-18 sm:w-13 sm:h-13 md:w-24 md:h-24 lg:top-[-50px] lg:left-[0%] lg:w-26 lg:h-26",
      delay: 0.8,
    },
    {
      src: pic6,
      className:
        "top-[90px] left-[70%] w-14 h-14 sm:w-13 sm:h-13 md:w-18 md:h-18 lg:top-[100px] lg:left-[70%] lg:w-20 lg:h-20",
      delay: 1.0,
    },
  ];

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  function goToLogin() {
    navigate("/login");
  }
  function goToSignUp() {
    navigate("/signup");
  }

  return (
    <div className="min-h-screen bg-slate-50/40 flex flex-col items-center justify-center p-6 relative overflow-hidden font-inter">
      {/* Dynamic 3rd Color Background Blobs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] max-w-[850px] bg-primary/8 rounded-full blur-[130px] pointer-events-none -z-10" />
      <div className="absolute top-[20%] left-[10%] w-[40vw] h-[40vw] max-w-[450px] bg-rose-400/6 rounded-full blur-[100px] pointer-events-none -z-10" />
      <div className="absolute bottom-[10%] right-[10%] w-[40vw] h-[40vw] max-w-[450px] bg-amber-300/6 rounded-full blur-[100px] pointer-events-none -z-10" />

      {/* Main Responsive Grid Layout wrapper */}
      <div className="mx-auto max-w-7xl w-full space-y-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left panel: Interactive animated illustration screen */}
          <div
            className={`lg:col-span-6 w-full h-[240px] sm:h-[300px] lg:h-[450px] transform transition-all duration-1000 ease-out ${
              isVisible ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"
            }`}
          >
            <div className="relative w-full h-full">
              {iconData.map((icon, index) => (
                <Icon
                  key={index}
                  src={icon.src}
                  className={`absolute ${icon.className}`}
                  delay={icon.delay}
                />
              ))}
            </div>
          </div>

          {/* Right panel: Title copy & Stats Widgets */}
          <div
            className={`lg:col-span-6 text-center lg:text-left space-y-6 transform transition-all duration-1000 ease-out ${
              isVisible ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0"
            }`}
          >
            <div className="space-y-4">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-slate-800 tracking-tight leading-[1.15]">
                Start{" "}
                <span className="text-primary animate-pulse">
                  Learning
                </span>
                <br />
                Your Course
              </h1>

              <p className="text-sm sm:text-base text-slate-555 max-w-xl leading-relaxed font-semibold">
                Discover a world of knowledge with our interactive learning platform. Join thousands of students on their journey to success.
              </p>
            </div>

            {/* Bento Grid Stats Widgets */}
            <div className="grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0">
              {/* Stat card 1 */}
              <div className="rounded-[32px] border border-slate-200 bg-white p-4 shadow-sm text-center flex flex-col justify-center items-center">
                <GraduationCap className="w-4 h-4 text-primary mb-1.5" />
                <span className="text-lg font-bold text-primary block leading-none">
                  10K+
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">
                  Active
                </span>
              </div>
              
              {/* Stat card 2 */}
              <div className="rounded-[32px] border border-slate-200 bg-white p-4 shadow-sm text-center flex flex-col justify-center items-center">
                <BookOpen className="w-4 h-4 text-primary mb-1.5" />
                <span className="text-lg font-bold text-primary block leading-none">
                  500+
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">
                  Courses
                </span>
              </div>

              {/* Stat card 3 */}
              <div className="rounded-[32px] border border-slate-200 bg-white p-4 shadow-sm text-center flex flex-col justify-center items-center">
                <Award className="w-4 h-4 text-primary mb-1.5" />
                <span className="text-lg font-bold text-primary block leading-none">
                  95%
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">
                  Success
                </span>
              </div>
            </div>

            {/* Buttons section */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
              <GradientButton
                text="Get Started"
                variant="primary"
                Icon={Rocket}
                onClick={goToSignUp}
                className="min-w-[160px]"
              />
              <GradientButton
                text="Sign In"
                variant="secondary"
                Icon={Users}
                onClick={goToLogin}
                className="min-w-[160px]"
              />
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

export default OpeningScreen;

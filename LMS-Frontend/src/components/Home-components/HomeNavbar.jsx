import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  ShoppingCart,
  Globe,
  Search,
  ChevronDown,
  BookOpen,
  Terminal,
  Layers,
  LineChart,
  Brain,
  Shield,
  RotateCw,
  ClipboardList,
  Coffee,
  Database,
  FileSpreadsheet,
  BarChart,
  Clock,
  Award,
  Compass
} from "lucide-react";
import logo from "../../assets/SkyllX_1.webp";
import axiosInstance from "../../utils/axiosInstance";

function HomeNavbar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isExploreOpen, setIsExploreOpen] = useState(false);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axiosInstance.get("/courses/all");
        const rawData = Array.isArray(res.data) ? res.data : [];
        const data = rawData.filter(c => (c.visibility || "").toUpperCase() !== "PRIVATE" && !c.isCloned);
        setCourses(data);
        const uniqueCats = Array.from(new Set(data.map(c => c.category).filter(Boolean)));
        setCategories(uniqueCats);
        if (uniqueCats.length > 0) {
          setSelectedCategory(uniqueCats[0]);
        }
      } catch (err) {
        console.error("Failed to fetch courses for navbar:", err);
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    if (isExploreOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isExploreOpen]);

  const getCategoryIcon = (category, index) => {
    const cat = (category || "").toLowerCase();
    if (cat.includes("core") || cat.includes("tech") || cat.includes("coding")) return <Terminal className="w-4 h-4" />;
    if (cat.includes("full") || cat.includes("stack") || cat.includes("dev") || cat.includes("web") || cat.includes("program")) return <Layers className="w-4 h-4" />;
    if (cat.includes("data") || cat.includes("science") || cat.includes("analytic") || cat.includes("stat")) return <LineChart className="w-4 h-4" />;
    if (cat.includes("ai") || cat.includes("machine") || cat.includes("learn") || cat.includes("intel")) return <Brain className="w-4 h-4" />;
    if (cat.includes("cyber") || cat.includes("security") || cat.includes("network")) return <Shield className="w-4 h-4" />;
    if (cat.includes("agile") || cat.includes("management") || cat.includes("project") || cat.includes("business")) return <RotateCw className="w-4 h-4" />;
    if (cat.includes("cloud") || cat.includes("aws") || cat.includes("devops")) return <Globe className="w-4 h-4" />;
    
    const fallbacks = [
      <Terminal className="w-4 h-4" />,
      <Layers className="w-4 h-4" />,
      <LineChart className="w-4 h-4" />,
      <Brain className="w-4 h-4" />,
      <Shield className="w-4 h-4" />,
      <RotateCw className="w-4 h-4" />,
      <Globe className="w-4 h-4" />,
      <ClipboardList className="w-4 h-4" />
    ];
    return fallbacks[index % fallbacks.length];
  };

  const getCategoryDescription = (category) => {
    const cat = (category || "").toLowerCase();
    if (cat.includes("core") || cat.includes("tech")) return "Build fundamentals with Java, Python...";
    if (cat.includes("full") || cat.includes("stack") || cat.includes("dev")) return "Master end-to-end development...";
    if (cat.includes("data") || cat.includes("science") || cat.includes("analytic")) return "Learn data science and analytics...";
    if (cat.includes("ai") || cat.includes("machine") || cat.includes("learn")) return "Train AI and ML models...";
    if (cat.includes("cyber") || cat.includes("security")) return "Develop security expertise...";
    if (cat.includes("agile") || cat.includes("management")) return "Advance with CSM, CSPO, SAFE...";
    return "Build project planning and delivery...";
  };

  const getCourseIcon = (title, index) => {
    const t = (title || "").toLowerCase();
    if (t.includes("java")) return <Coffee className="w-4 h-4 text-amber-600" />;
    if (t.includes("python")) return <Terminal className="w-4 h-4 text-blue-500" />;
    if (t.includes("react") || t.includes("vue") || t.includes("angular")) return <Layers className="w-4 h-4 text-cyan-500" />;
    if (t.includes("sql") || t.includes("mysql") || t.includes("database") || t.includes("db")) return <Database className="w-4 h-4 text-emerald-500" />;
    if (t.includes("excel") || t.includes("sheet")) return <FileSpreadsheet className="w-4 h-4 text-green-600" />;
    if (t.includes("power bi") || t.includes("bi") || t.includes("chart")) return <BarChart className="w-4 h-4 text-yellow-500" />;
    
    const fallbacks = [
      <BookOpen className="w-4 h-4 text-purple-500" />,
      <Terminal className="w-4 h-4 text-blue-500" />,
      <Layers className="w-4 h-4 text-cyan-500" />,
      <Database className="w-4 h-4 text-emerald-500" />,
      <Coffee className="w-4 h-4 text-amber-500" />,
      <Globe className="w-4 h-4 text-rose-500" />
    ];
    return fallbacks[index % fallbacks.length];
  };

  const getCourseBadge = (title) => {
    const t = (title || "").toLowerCase();
    if (t.includes("java")) return { text: "Popular", color: "bg-amber-50 text-amber-700 border-amber-200" };
    if (t.includes("python")) return { text: "Trending", color: "bg-blue-50 text-blue-700 border-blue-200" };
    if (t.includes("react")) return { text: "Best Seller", color: "bg-purple-50 text-purple-700 border-purple-200" };
    if (t.includes("mern") || t.includes("mean")) return { text: "Best Seller", color: "bg-red-50 text-red-700 border-red-200" };
    return null;
  };

  const renderCourseCard = (course, index) => {
    const badge = getCourseBadge(course.title);
    return (
      <div
        key={course.id}
        onClick={() => {
          setIsExploreOpen(false);
          navigate(`/courses/${course.id}`);
        }}
        className="flex items-center gap-3.5 p-4 rounded-2xl border border-slate-100 hover:border-primary/20 hover:bg-slate-50/50 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 cursor-pointer group bg-white shadow-sm"
      >
        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 group-hover:scale-105 transition-transform shadow-inner">
          {getCourseIcon(course.title, index)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[9px] font-bold text-slate-400 tracking-wider">
              SKILL BASED
            </span>
            {badge && (
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${badge.color}`}>
                {badge.text}
              </span>
            )}
          </div>
          <h5 className="text-xs font-bold text-slate-800 leading-tight mt-1 truncate group-hover:text-primary transition-colors">
            {course.title}
          </h5>
          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium mt-1">
            <Clock size={11} className="shrink-0" />
            <span>{course.duration || "Self-Paced"}</span>
          </div>
        </div>
      </div>
    );
  };

  const activeCourses = courses.filter((c) => c.category === selectedCategory);
  const professionalPrograms = activeCourses.filter(c => 
    /ai|full|stack|mern|mean|developer/i.test(c.title || "")
  );
  const certificationsPrograms = activeCourses.filter(c => 
    !/ai|full|stack|mern|mean|developer/i.test(c.title || "")
  );

  return (
    <nav className="fixed z-50 top-0 left-0 right-0 w-full bg-black border-b border-white/10 shadow-md">
      <div className="w-full px-4 sm:px-6 md:px-10 lg:px-16 flex items-center justify-between h-[80px]">
        
        {/* Left Side: Brand Logo, Search Bar, and Menu Links */}
        <div className="flex items-center gap-6 lg:gap-8">
          <div className="flex items-center cursor-pointer select-none shrink-0" onClick={() => navigate("/")}>
            <img src={logo} alt="Highrr Logo" className="h-[36px] sm:h-[40px] md:h-[44px] w-auto object-contain" />
          </div>

          {/* Search Bar */}
          <div className="hidden sm:flex items-center border border-white/20 rounded-full px-4 py-1.5 w-[200px] sm:w-[220px] md:w-[260px] lg:w-[280px] bg-white/5 hover:border-white/40 focus-within:border-violet-400 focus-within:ring-2 focus-within:ring-violet-400/20 shadow-sm transition-all duration-300 shrink-0">
            <input
              type="text"
              placeholder="Looking to learn something new?"
              className="bg-transparent text-sm text-white placeholder-gray-400 focus:outline-none w-full px-1 font-medium"
            />
            <Search className="w-4 h-4 text-white/60 hover:text-white cursor-pointer transition-colors" />
          </div>

          {/* Desktop Menu Links */}
          <div className="hidden lg:flex items-center space-x-4 text-sm font-semibold text-white/90 shrink-0">
            <button
              onClick={() => setIsExploreOpen(!isExploreOpen)}
              className="flex items-center gap-1 cursor-pointer px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white transition-all duration-300 bg-transparent text-white border-0 outline-none text-sm font-semibold"
            >
              Explore Courses
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${isExploreOpen ? "rotate-180" : ""}`} />
            </button>
            <span
              onClick={() => navigate("/orghome")}
              className="cursor-pointer px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white transition-all duration-300"
            >
              Organization
            </span>
            <span
              onClick={() => navigate("/login/student")}
              className="cursor-pointer px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white transition-all duration-300"
            >
              Careers
            </span>
            <ShoppingCart className="w-5 h-5 cursor-pointer text-white/70 hover:text-white hover:scale-105 active:scale-95 transition-all duration-200" />
          </div>
        </div>

        {/* Auth Buttons - Desktop */}
        <div className="hidden lg:flex items-center space-x-4">
          <button
            onClick={() => navigate("/login/student")}
            className="px-6 py-2.5 text-xs font-bold bg-[#8b5cf6] hover:bg-[#7c3aed] text-white rounded-xl shadow-sm transition-all duration-300 cursor-pointer"
          >
            Login
          </button>
          <button
            onClick={() => navigate("/signup")}
            className="px-6 py-2.5 text-xs font-bold bg-transparent border border-white/20 text-white hover:bg-white/5 rounded-xl transition-all duration-300 cursor-pointer"
          >
            Sign up
          </button>
          <div
            onClick={() => navigate("/demo")}
            className="border border-white/20 hover:border-white/40 hover:bg-white/5 rounded-full p-2 cursor-pointer transition-all duration-300 text-white"
          >
            <Globe className="w-5 h-5 text-white/80" />
          </div>
        </div>

        {/* Hamburger - Mobile */}
        <div className="lg:hidden">
          <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-white/80 hover:text-white transition-colors cursor-pointer">
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isOpen && (
        <div className="lg:hidden text-white px-6 py-6 space-y-4 text-sm font-semibold bg-black border-b border-white/10 shadow-md">
          <span onClick={() => { setIsOpen(false); navigate("/login/student"); }} className="block cursor-pointer hover:text-violet-400 py-1 transition-colors">
            Explore
          </span>
          <span onClick={() => { setIsOpen(false); navigate("/orghome"); }} className="block cursor-pointer hover:text-violet-400 py-1 transition-colors">
            Organization
          </span>
          <span onClick={() => { setIsOpen(false); navigate("/login/student"); }} className="block cursor-pointer hover:text-violet-400 py-1 transition-colors">
            Careers
          </span>

          <hr className="border-white/10 my-3" />

          <div className="flex flex-col gap-3 pt-1">
            <button
              onClick={() => { setIsOpen(false); navigate("/signup"); }}
              className="w-full px-4 py-2.5 text-sm font-bold bg-transparent border border-white/20 text-white rounded-xl hover:bg-white/5 transition duration-200 cursor-pointer"
            >
              Sign up
            </button>
            <button
              onClick={() => { setIsOpen(false); navigate("/login/student"); }}
              className="w-full px-4 py-2.5 text-sm font-bold bg-[#8b5cf6] hover:bg-[#7c3aed] text-white rounded-xl transition duration-200 cursor-pointer"
            >
              Login
            </button>
          </div>
        </div>
      )}
      {/* Click outside backdrop for Explore dropdown - blurs the page below the navbar */}
      {isExploreOpen && (
        <div
          className="fixed inset-0 top-[80px] z-[40] bg-black/20 backdrop-blur-md cursor-default"
          onClick={() => setIsExploreOpen(false)}
        />
      )}

      {/* Explore Courses Mega Dropdown Panel */}
      {isExploreOpen && (
        <div className="absolute top-[85px] left-1/2 -translate-x-1/2 w-[95vw] max-w-5xl bg-white rounded-[24px] shadow-2xl border border-slate-100 flex overflow-hidden z-[100] text-slate-800 font-inter p-2 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* Left Sidebar Pane: Categories */}
          <div className="w-[32%] bg-slate-50/50 border-r border-slate-100 p-4 flex flex-col gap-2 rounded-l-[20px]">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2">Domains</span>
            <div className="flex flex-col gap-1.5 overflow-y-auto max-h-[380px] no-scrollbar">
              {categories.map((cat, idx) => {
                const isActive = selectedCategory === cat;
                const IconComponent = getCategoryIcon(cat, idx);
                return (
                  <div
                    key={cat}
                    onMouseEnter={() => setSelectedCategory(cat)}
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-r-2xl border-l-4 cursor-pointer transition-all duration-200 ${
                      isActive
                        ? "bg-slate-100/90 text-slate-900 border-primary font-bold shadow-sm"
                        : "border-transparent hover:bg-slate-50/70 text-slate-600 font-semibold"
                    }`}
                  >
                    <span className={`shrink-0 ${isActive ? "text-primary scale-110" : "text-slate-400"} transition-all`}>
                      {IconComponent}
                    </span>
                    <span className="text-xs truncate">{cat}</span>
                  </div>
                );
              })}
              {categories.length === 0 && (
                <p className="text-xs text-slate-400 p-3 italic">No categories available</p>
              )}
            </div>
          </div>

          {/* Right Content Pane: Courses */}
          <div className="w-[68%] p-6 flex flex-col justify-between rounded-r-[20px] bg-white">
            <div className="overflow-y-auto max-h-[360px] pr-1 no-scrollbar">
              <div className="flex justify-between items-center mb-5 border-b border-slate-100 pb-3">
                <h4 className="text-lg font-bold text-slate-900 leading-tight flex items-center gap-2">
                  <span>{selectedCategory || "Select Domain"}</span>
                  <span className="text-xs bg-primary/10 text-primary px-2.5 py-0.5 rounded-full font-bold">
                    {activeCourses.length} Courses
                  </span>
                </h4>
              </div>

              {/* Grid of Courses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeCourses.map((course, idx) => renderCourseCard(course, idx))}
                {activeCourses.length === 0 && (
                  <p className="text-xs text-slate-400 p-3 italic">No courses in this category yet.</p>
                )}
              </div>
            </div>

            {/* Footer Navigation Link */}
            {selectedCategory && (
              <div className="mt-5 pt-3 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => {
                    setIsExploreOpen(false);
                    navigate("/login/student");
                  }}
                  className="text-xs font-bold text-primary hover:underline transition flex items-center gap-1 cursor-pointer bg-transparent border-0 outline-none"
                >
                  <span>View All Courses</span>
                  <span>&rarr;</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default HomeNavbar;

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X, Globe, Building2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import language from "../../assets/language.png";

function HomeNavbarR() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed z-50 top-0 left-0 right-0 w-full bg-white/80 backdrop-blur-md border-b border-slate-200/80 shadow-sm font-inter">
      <div className="w-full h-[80px] px-4 sm:px-6 md:px-10 lg:px-16 flex items-center justify-between">
        {/* Logo / Brand */}
        <div onClick={() => navigate("/")} className="flex items-center gap-2 cursor-pointer group">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-base shadow-sm">
            S
          </div>
          <span className="text-slate-800 font-bold tracking-tight text-lg group-hover:text-primary transition-colors">
            Skyllx <span className="text-slate-400 font-medium">LMS</span>
          </span>
        </div>

        {/* Menu Section - Desktop */}
        <div className="hidden lg:flex items-center space-x-8 text-sm font-semibold text-slate-655">
          <span className="cursor-pointer px-3 py-1.5 rounded-full hover:bg-slate-100/85 hover:text-slate-800 transition-all duration-300 relative group overflow-hidden">
            Resources
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-primary translate-y-[2px] group-hover:translate-y-0 transition-transform duration-300" />
          </span>
          <span className="cursor-pointer px-3 py-1.5 rounded-full hover:bg-slate-100/85 hover:text-slate-800 transition-all duration-300 relative group overflow-hidden">
            Features
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-primary translate-y-[2px] group-hover:translate-y-0 transition-transform duration-300" />
          </span>
          <span className="cursor-pointer px-3 py-1.5 rounded-full hover:bg-slate-100/85 hover:text-slate-800 transition-all duration-300 relative group overflow-hidden">
            Testimonials
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-primary translate-y-[2px] group-hover:translate-y-0 transition-transform duration-300" />
          </span>
          <span className="cursor-pointer px-3 py-1.5 rounded-full hover:bg-slate-100/85 hover:text-slate-800 transition-all duration-300 relative group overflow-hidden">
            Contact us
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-primary translate-y-[2px] group-hover:translate-y-0 transition-transform duration-300" />
          </span>
        </div>

        {/* Auth Buttons - Desktop */}
        <div className="hidden lg:flex items-center space-x-4">
          <button
            onClick={() => navigate("/login/admin")}
            className="px-5 py-2.5 text-xs font-bold bg-primary hover:bg-primary/95 text-white rounded-xl shadow-sm transition-all duration-300 cursor-pointer inline-flex items-center gap-1.5"
          >
            <Building2 className="w-3.5 h-3.5" />
            Organization Login
          </button>
          <div
            onClick={() => navigate("/demo")}
            className="border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-full p-2 cursor-pointer transition-all duration-300"
          >
            <img src={language} alt="language" className="w-5 h-5 opacity-70" />
          </div>
        </div>

        {/* Hamburger Icon - Mobile */}
        <div className="lg:hidden">
          <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer">
            {isOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden text-slate-700 px-6 py-6 space-y-4 text-sm font-semibold bg-white border-b border-slate-200 shadow-md"
          >
            <span onClick={() => setIsOpen(false)} className="block cursor-pointer hover:text-primary py-1 transition-colors">
              Resources
            </span>
            <span onClick={() => setIsOpen(false)} className="block cursor-pointer hover:text-primary py-1 transition-colors">
              Features
            </span>
            <span onClick={() => setIsOpen(false)} className="block cursor-pointer hover:text-primary py-1 transition-colors">
              Testimonials
            </span>
            <span onClick={() => setIsOpen(false)} className="block cursor-pointer hover:text-primary py-1 transition-colors">
              Contact us
            </span>

            <hr className="my-3 border-slate-100" />

            <div className="flex flex-col pt-1">
              <button
                onClick={() => { setIsOpen(false); navigate("/login/admin"); }}
                className="w-full px-4 py-2.5 text-sm font-bold bg-primary hover:bg-primary/95 text-white rounded-xl active:scale-98 transition duration-200 cursor-pointer"
              >
                Organization Login
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

export default HomeNavbarR;

import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { Linkedin, Youtube, Mail } from "lucide-react";
import logo from "../../assets/SkyllX_1.webp";

function HomeFooter() {
  const navigate = useNavigate();

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-black text-slate-400 font-inter border-t border-white/10 pt-16 pb-8 select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 mb-16">
          
          {/* Brand Column - spans 4 cols */}
          <div className="lg:col-span-4 space-y-6">
            <div className="flex items-center cursor-pointer" onClick={handleScrollToTop}>
              <img src={logo} alt="Skyllx Logo" className="h-[38px] w-auto object-contain" />
            </div>
            
            <p className="text-sm leading-relaxed text-slate-400/90 max-w-sm">
              Complete Learning Management System (LMS) for schools, colleges, universities, and multi-campus educational institutions. Developed and maintained by Skyllx.
            </p>
            
            <div className="flex items-center gap-2.5 text-sm text-slate-400">
              <Mail className="w-4 h-4 text-primary" />
              <span className="font-medium">Email:</span>
              <a href="mailto:support@skyllx.com" className="text-slate-300 hover:text-primary transition-colors">
                support@skyllx.com
              </a>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-3">
              <a 
                href="https://linkedin.com" 
                target="_blank" 
                rel="noreferrer" 
                className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-slate-300 hover:bg-primary hover:border-primary hover:text-white transition-all duration-300"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a 
                href="https://x.com" 
                target="_blank" 
                rel="noreferrer" 
                className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-slate-300 hover:bg-primary hover:border-primary hover:text-white transition-all duration-300"
              >
                {/* Custom X Logo SVG */}
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a 
                href="https://youtube.com" 
                target="_blank" 
                rel="noreferrer" 
                className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-slate-300 hover:bg-primary hover:border-primary hover:text-white transition-all duration-300"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>

            {/* Play Store Badge */}
            <div className="pt-2">
              <Link to="/open-screen" className="inline-block">
                <div className="flex items-center gap-3 bg-black border border-white/20 hover:border-white/40 rounded-xl px-4 py-2 w-[165px] transition duration-300 shadow-lg cursor-pointer">
                  {/* Google Play Styled Icon */}
                  <svg className="w-6 h-6 shrink-0" viewBox="0 0 24 24" fill="none">
                    <path d="M3 20.64V3.36a1 1 0 0 1 1.55-.83l14.73 8.64a1 1 0 0 1 0 1.66l-14.73 8.64a1 1 0 0 1-1.55-.83z" fill="url(#playGrad)" />
                    <defs>
                      <linearGradient id="playGrad" x1="3" y1="12" x2="20" y2="12" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#00C0FF" />
                        <stop offset="40%" stopColor="#00E5A3" />
                        <stop offset="75%" stopColor="#FFD000" />
                        <stop offset="100%" stopColor="#FF3C00" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div>
                    <p className="text-[8px] text-gray-400 font-bold uppercase tracking-wider leading-none">GET IT ON</p>
                    <p className="text-xs text-white font-bold tracking-tight mt-0.5 leading-none">Google Play</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>

          {/* Dynamic Links Columns - spans 8 cols */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8">
            
            {/* Column 1: Product */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Product</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/" onClick={handleScrollToTop} className="hover:text-primary transition-colors">Overview</Link>
                </li>
                <li>
                  <Link to="/signup" className="hover:text-primary transition-colors">Module Coverage</Link>
                </li>
                <li>
                  <Link to="/login/student" className="hover:text-primary transition-colors">Role Workspaces</Link>
                </li>
                <li>
                  <Link to="/orghome" className="hover:text-primary transition-colors">Governance</Link>
                </li>
                <li>
                  <Link to="/orghome" className="hover:text-primary transition-colors">Schedule Walkthrough</Link>
                </li>
              </ul>
            </div>

            {/* Column 2: Modules */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Modules</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/login/student" className="hover:text-primary transition-colors">Course Builder</Link>
                </li>
                <li>
                  <Link to="/login/student" className="hover:text-primary transition-colors">Live Lectures</Link>
                </li>
                <li>
                  <Link to="/login/student" className="hover:text-primary transition-colors">Examination Center</Link>
                </li>
                <li>
                  <Link to="/login/student" className="hover:text-primary transition-colors">Student Analytics</Link>
                </li>
                <li>
                  <Link to="/login/student" className="hover:text-primary transition-colors">Resume Builder</Link>
                </li>
                <li>
                  <Link to="/login/student" className="hover:text-primary transition-colors">Coding Playground</Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Solutions */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Solutions</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/orghome" className="hover:text-primary transition-colors">Universities</Link>
                </li>
                <li>
                  <Link to="/orghome" className="hover:text-primary transition-colors">Corporate Training</Link>
                </li>
                <li>
                  <Link to="/orghome" className="hover:text-primary transition-colors">Skill Camps</Link>
                </li>
                <li>
                  <Link to="/" onClick={handleScrollToTop} className="hover:text-primary transition-colors">Personal Learning</Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Resources */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Resources</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/open-screen" className="hover:text-primary transition-colors">Documentation</Link>
                </li>
                <li>
                  <Link to="/open-screen" className="hover:text-primary transition-colors">System Status</Link>
                </li>
                <li>
                  <Link to="/open-screen" className="hover:text-primary transition-colors">API Reference</Link>
                </li>
                <li>
                  <Link to="/open-screen" className="hover:text-primary transition-colors">Terms & Security</Link>
                </li>
                <li>
                  <Link to="/open-screen" className="hover:text-primary transition-colors">Privacy Settings</Link>
                </li>
              </ul>
            </div>

            {/* Column 5: Support */}
            <div className="space-y-4 col-span-2 sm:col-span-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Support</h4>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/open-screen" className="hover:text-primary transition-colors">Help Center</Link>
                </li>
                <li>
                  <Link to="/login/student" className="hover:text-primary transition-colors">Contact Support</Link>
                </li>
                <li>
                  <Link to="/login/student" className="hover:text-primary transition-colors">Feature Requests</Link>
                </li>
                <li>
                  <Link to="/login/student" className="hover:text-primary transition-colors">Community Forums</Link>
                </li>
              </ul>
            </div>

          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 font-medium">
            © 2026 Skyllx Technologies. All rights reserved.
          </p>
          
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-slate-400">
            <Link to="/open-screen" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link to="/open-screen" className="hover:text-primary transition-colors">Terms of Service</Link>
            <Link to="/orghome" className="hover:text-primary transition-colors">Schedule Walkthrough</Link>
            <Link to="/login/admin" className="hover:text-primary transition-colors">LMS Admin Login</Link>
          </div>
        </div>

      </div>
    </footer>
  );
}

export default HomeFooter;

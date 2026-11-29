import React, { useState } from "react";
import PageHeader from "../common-components/PageHeader";
import { useOrg } from "../../context/OrgContext";
import { useAuth } from "../../context/AuthContext";
import { Upload, Trash2, Image, Building, Check } from "lucide-react";
import { toast } from "react-toastify";
import SideOption from "../common-components/SideOption";
import { MdDashboard, MdSchool, MdLibraryBooks, MdSettings } from "react-icons/md";

function OrgLogoSettings() {
  const { orgLogo, orgName, uploadLogoFile, removeLogo, loading } = useOrg();
  const { auth } = useAuth();
  
  const [dragActive, setDragActive] = useState(false);
  
  // Handle drag events
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle file drop/select
  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await processFile(file);
    }
  };

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await processFile(file);
    }
  };

  const processFile = async (file) => {
    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG, JPG, SVG, etc.)");
      return;
    }
    // Validate size (limit to 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2MB");
      return;
    }

    try {
      await uploadLogoFile(file);
      toast.success("Logo uploaded and updated successfully!");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to upload logo file");
    }
  };

  // Handle Remove Logo
  const handleRemove = async () => {
    if (window.confirm("Are you sure you want to remove your custom branding logo?")) {
      try {
        await removeLogo();
        toast.success("Branding logo removed successfully");
      } catch (err) {
        console.error(err);
        toast.error("Failed to remove logo");
      }
    }
  };

  return (
    <div className="py-5 px-4 md:px-8 lg:px-10 w-full min-h-screen flex flex-col font-inter bg-transparent text-[#2D3748]">
      <PageHeader
        title="Branding & Logo"
        subtitle="Customize your organization's look and feel. The logo uploaded here will appear on the sidebar navigation for all admin and student portals."
        icon={Building}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Side: Upload Controls */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card 1: File Upload */}
          <div className="brand-card bg-white p-6 rounded-2xl border border-primary/10 shadow-md">
            <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
              <Upload size={18} className="text-primary" />
              <span>Upload Logo Image</span>
            </h2>
            <p className="text-xs text-gray-500 mb-4 font-medium">
              We recommend a square image (aspect ratio 1:1) with a transparent or clean white background. SVG, PNG or JPEG format (max 2MB).
            </p>

            <div
              className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 relative flex flex-col items-center justify-center ${
                dragActive
                  ? "border-primary bg-purple-50/20"
                  : "border-gray-200 hover:border-gray-300 bg-gray-50/30"
              }`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                className="hidden"
                id="logo-image-upload"
                accept="image/*"
                onChange={handleFileChange}
                disabled={loading}
              />
              
              <div className="w-12 h-12 bg-purple-50 rounded-full flex items-center justify-center text-primary mb-3 border border-purple-100">
                <Image size={24} />
              </div>

              <label htmlFor="logo-image-upload" className="cursor-pointer">
                <span className="text-sm font-bold text-primary hover:text-[var(--primary)] transition">
                  Click to upload logo
                </span>
                <span className="text-xs text-gray-400 block mt-1">
                  or drag and drop your image file here
                </span>
              </label>
            </div>
          </div>

          {/* External Logo URL input card was removed to enforce only direct Cloudinary image uploads */}

          {/* Card 3: Current Logo Details */}
          {orgLogo && (
            <div className="brand-card bg-white p-6 rounded-2xl border border-primary/10 shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl border border-gray-100 shadow-inner flex items-center justify-center p-2 bg-slate-50/50">
                  <img src={orgLogo} alt="Current Logo" className="max-w-full max-h-full object-contain" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Active Custom Branding</h3>
                  <p className="text-xs text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                    <Check size={14} /> Enabled
                  </p>
                  <p className="text-xs text-gray-400 mt-1 truncate max-w-[200px] md:max-w-md">
                    {orgLogo}
                  </p>
                </div>
              </div>

              <button
                onClick={handleRemove}
                disabled={loading}
                className="brand-btn-secondary border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50 px-4 py-2 flex items-center gap-1.5 text-xs font-semibold"
              >
                <Trash2 size={15} />
                <span>Remove Custom Logo</span>
              </button>
            </div>
          )}

        </div>

        {/* Right Side: Live Mockup Preview */}
        <div className="space-y-6">
          <div className="brand-card bg-white p-6 rounded-2xl border border-primary/10 shadow-md">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Building size={16} />
              <span>Sidebar Preview</span>
            </h2>

            <p className="text-xs text-gray-500 mb-6 font-medium leading-relaxed">
              This preview shows how your logo will display in the main navigation sidebar across the student and admin applications.
            </p>

            {/* Sidebar Mockup Container */}
            <div className="border border-gray-200/80 rounded-2xl overflow-hidden shadow-md bg-white flex h-[380px]">
              
              {/* Fake Sidebar Column */}
              <div className="w-56 border-r border-gray-100 bg-gradient-to-b from-white to-[#F6F1FF] flex flex-col p-4 py-6 gap-6 select-none">
                
                {/* Simulated Logo Header */}
                <div className="flex items-center gap-3 overflow-hidden">
                  {orgLogo ? (
                    <img
                      src={orgLogo}
                      alt="Logo Mockup"
                      className="w-9 h-9 shrink-0 rounded-xl object-contain border border-primary/10 shadow-sm bg-white"
                    />
                  ) : (
                    <div className="w-9 h-9 shrink-0 rounded-xl bg-gradient-to-br from-primary to-[var(--primary)] text-white font-bold flex items-center justify-center text-lg shadow-md shadow-primary/10">
                      {orgName ? orgName.charAt(0).toUpperCase() : "A"}
                    </div>
                  )}
                  <div className="flex flex-col min-w-0">
                    <h4 className="font-bold text-xs text-black truncate leading-tight">
                      {orgName || "Organization Name"}
                    </h4>
                    <span className="text-[9px] text-gray-400 font-medium">Admin Portal</span>
                  </div>
                </div>

                {/* Simulated Nav Items */}
                <div className="flex flex-col gap-0.5 mt-2">
                  <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-primary/5/60 text-primary font-semibold text-xs border border-primary/10/50">
                    <MdDashboard size={16} />
                    <span>Dashboard</span>
                  </div>
                  <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-gray-500 text-xs font-semibold">
                    <MdSchool size={16} />
                    <span>Students</span>
                  </div>
                  <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-gray-500 text-xs font-semibold">
                    <MdLibraryBooks size={16} />
                    <span>Courses</span>
                  </div>
                </div>

                {/* Bottom User Area */}
                <div className="mt-auto pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-3 p-1 rounded-xl bg-gray-50/50 border border-gray-100">
                    <div className="w-7 h-7 rounded-full bg-violet-100 text-primary font-bold flex items-center justify-center text-[10px]">
                      AD
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-bold text-gray-800 truncate leading-none">
                        {auth.name || "Administrator"}
                      </span>
                      <span className="text-[8px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">
                        Admin
                      </span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Fake Dashboard Page Area */}
              <div className="flex-1 bg-slate-50/30 p-6 flex flex-col justify-center items-center text-center">
                <div className="max-w-[140px]">
                  <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider mb-2">Live Preview</span>
                  {orgLogo ? (
                    <p className="text-xs font-semibold text-gray-600">Your logo is active!</p>
                  ) : (
                    <p className="text-xs text-gray-400 font-medium">Default initial logo is showing.</p>
                  )}
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default OrgLogoSettings;

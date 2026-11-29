import React, { useState, useEffect } from "react";
import InstructorSidebar from "./InstructorSidebar";
import Navbar from "../../components/common-components/Navbar";
import { Outlet } from "react-router-dom";

function InstructorHome() {
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme_instructor") || "light";
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    return () => {
      document.documentElement.classList.remove("dark");
    };
  }, []);

  return (
    <div>
      <div className="flex h-screen bg-gradient-to-br from-[#FCFBFE] via-[#F7F4FD] to-[#F1EAFF]">
        <div className="w-1/6 h-screen fixed hidden md:block">
          <InstructorSidebar />
        </div>
        <div className="ml-0 md:ml-[16.666667%] w-full md:w-5/6 flex flex-col h-screen overflow-hidden">
          <div className="relative w-full z-20">
            <Navbar />
          </div>
          <div className="flex-1 overflow-y-auto dashboard-content-workspace">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-4">
              <Outlet />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InstructorHome;

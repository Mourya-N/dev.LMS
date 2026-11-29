import React from "react";
import { LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const LogOutButton = () => {
  const { logout } = useAuth();

  return (
    <button
      onClick={logout}
      className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-red-500 hover:bg-red-50 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer"
    >
      <LogOut size={16} />
      Sign out
    </button>
  );
};

export default LogOutButton;

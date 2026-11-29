import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({
    isLoggedIn: !!localStorage.getItem("token"),
    user: null,
    adminId: localStorage.getItem("userId") || null,
    role: localStorage.getItem("role") || null,
    token: localStorage.getItem("token") || null,
    name: localStorage.getItem("name") || null,
    organizationId: localStorage.getItem("organizationId") || null,
    organizationName: localStorage.getItem("organizationName") || null,
  });

  const [studentAuth, setStudentAuth] = useState({
    token: localStorage.getItem("token") || null,
    email: localStorage.getItem("email") || null,
    name: localStorage.getItem("name") || null,
    refreshToken: localStorage.getItem("refreshToken") || null,
    userId: localStorage.getItem("userId") || null,
    organizationId: localStorage.getItem("organizationId") || null,
  });

  const [loading, setLoading] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    localStorage.removeItem("email");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userId");
    localStorage.removeItem("organizationId");
    localStorage.removeItem("organizationName");
    localStorage.removeItem("role");

    setAuth({
      isLoggedIn: false,
      user: null,
      adminId: null,
      role: null,
      token: null,
      name: null,
      organizationId: null,
      organizationName: null,
    });

    setStudentAuth({
      token: null,
      email: null,
      name: null,
      refreshToken: null,
      userId: null,
      organizationId: null,
    });

    window.location.href = "/";
  };

  // Sync state if localStorage changes from other parts of the app
  useEffect(() => {
    const handleStorageChange = () => {
      setAuth({
        isLoggedIn: !!localStorage.getItem("token"),
        user: null,
        adminId: localStorage.getItem("userId") || null,
        role: localStorage.getItem("role") || null,
        token: localStorage.getItem("token") || null,
        name: localStorage.getItem("name") || null,
        organizationId: localStorage.getItem("organizationId") || null,
        organizationName: localStorage.getItem("organizationName") || null,
      });

      setStudentAuth({
        token: localStorage.getItem("token") || null,
        email: localStorage.getItem("email") || null,
        name: localStorage.getItem("name") || null,
        refreshToken: localStorage.getItem("refreshToken") || null,
        userId: localStorage.getItem("userId") || null,
        organizationId: localStorage.getItem("organizationId") || null,
      });
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        auth,
        setAuth,
        studentAuth,
        setStudentAuth,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

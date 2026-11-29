// import React, {
//   createContext,
//   useContext,
//   useState,
//   useEffect,
//   useRef,
// } from "react";
// import { useNavigate } from "react-router-dom";
// import { jwtDecode } from "jwt-decode";
// import axios from "axios";

// const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const navigate = useNavigate();
//   const logoutTimeoutRef = useRef(null);

//   const [auth, setAuth] = useState({
//     isLoggedIn: false,
//     user: null,
//     adminId: null,
//     role: null,
//     token: null,
//     name: null,
//     organizationId: null,
//     organizationName: null,
//   });

//   const [studentAuth, setStudentAuth] = useState({
//     token: null,
//     email: null,
//     name: null,
//     refreshToken: null,
//     userId: null,
//     organizationId: null,
//   });

//   const [loading, setLoading] = useState(true);

//   const logout = () => {
//     localStorage.removeItem("token");
//     localStorage.removeItem("name");
//     localStorage.removeItem("email");
//     localStorage.removeItem("refreshToken");
//     localStorage.removeItem("userId");
//     localStorage.removeItem("organizationId");

//     setAuth({
//       isLoggedIn: false,
//       user: null,
//       adminId: null,
//       role: null,
//       token: null,
//       name: null,
//       organizationId: null,
//       organizationName: null,
//     });

//     setStudentAuth({
//       token: null,
//       email: null,
//       name: null,
//       refreshToken: null,
//       userId: null,
//       organizationId: null,
//     });

//     if (logoutTimeoutRef.current) clearTimeout(logoutTimeoutRef.current);

//     //navigate("/");
//   };

//   const scheduleLogout = (exp, isStudent = false) => {
//     if (logoutTimeoutRef.current) clearTimeout(logoutTimeoutRef.current);

//     const now = Date.now();
//     const expiryTime = exp * 1000;
//     let timeoutDuration;

//     if (isStudent) {
//       // Refresh 1 minute before expiry
//       timeoutDuration = expiryTime - now - 60 * 1000;
//       if (timeoutDuration < 0) timeoutDuration = 0; // refresh immediately if already close
//       logoutTimeoutRef.current = setTimeout(() => {
//         refreshStudentToken();
//       }, timeoutDuration);
//     } else {
//       // Admin or other role → logout at expiry
//       timeoutDuration = expiryTime - now;
//       if (timeoutDuration < 0) timeoutDuration = 0;
//       logoutTimeoutRef.current = setTimeout(() => {
//         logout();
//       }, timeoutDuration);
//     }
//   };

//   const refreshStudentToken = async () => {
//     console.log("Refreshing student token...");
//     const email = localStorage.getItem("email");
//     const userId = localStorage.getItem("userId");
//     const organizationId = localStorage.getItem("organizationId");
//     const refreshToken = localStorage.getItem("refreshToken");

//     if (!email || !refreshToken) {
//       logout();
//       return;
//     }

//     try {
//       const token = (
//         await axios.post("http://localhost:8080/api/users/refresh-token", {
//           email,
//           refreshToken,
//         })
//       ).data; // backend returns only the token string

//       if (!token || typeof token !== "string") {
//         console.error("Invalid token received");
//         logout();
//         return;
//       }

//       const decoded = jwtDecode(token);
//       console.log("Decoded new token:", decoded);

//       localStorage.setItem("token", token);

//       setStudentAuth({
//         token,
//         email,
//         name: localStorage.getItem("name") || null,
//         userId: localStorage.getItem("userId") || null,
//         organizationId: localStorage.getItem("organizationId") || null,
//         refreshToken, // keep old refresh token
//       });

//       scheduleLogout(decoded.exp, true); // refresh before expiry
//     } catch (err) {
//       console.error("Failed to refresh token:", err);
//       logout();
//     }
//   };

//   useEffect(() => {
//     const token = localStorage.getItem("token");

//     if (token && typeof token === "string") {
//       try {
//         const decoded = jwtDecode(token);
//         const {
//           exp,
//           sub: user,
//           id: adminId,
//           role,
//           name,
//           organizationId,
//           organizationName,
//         } = decoded;

//         const isExpired = Date.now() >= exp * 1000;

//         if (!isExpired) {
//           if (role === "USER") {
//             setStudentAuth({
//               token,
//               email: user,
//               name: localStorage.getItem("name") || null,
//               userId: localStorage.getItem("userId") || null,
//               organizationId: localStorage.getItem("organizationId") || null,
//               refreshToken: localStorage.getItem("refreshToken") || null,
//             });
//             scheduleLogout(exp, true); // student → refresh before expiry
//           } else {
//             setAuth({
//               isLoggedIn: true,
//               user,
//               adminId,
//               role,
//               token,
//               name,
//               organizationId,
//               organizationName,
//             });
//             scheduleLogout(exp, false); // admin → logout at expiry
//           }
//         } else if (role === "USER") {
//           refreshStudentToken(); // student token expired → try refresh
//         } else {
//           logout(); // admin token expired → logout
//         }
//       } catch (err) {
//         console.error("Invalid token:", err);
//         logout();
//       }
//     } else {
//       logout();
//     }

//     setLoading(false);

//     return () => {
//       if (logoutTimeoutRef.current) clearTimeout(logoutTimeoutRef.current);
//     };
//   }, []);

//   return (
//     <AuthContext.Provider
//       value={{
//         auth,
//         setAuth,
//         studentAuth,
//         setStudentAuth,
//         logout,
//         loading,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => useContext(AuthContext);

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import { useNavigate } from "react-router-dom";
// ⬇️ v3/v4-compatible import
import * as jwt from "jwt-decode"; // NEW
import axios from "axios";
import axiosInstance from "../utils/axiosInstance";
import { toast } from "react-toastify";

const AuthContext = createContext();

const getDeviceDetails = () => {
  let deviceId = localStorage.getItem("lms_device_id");
  if (!deviceId) {
    deviceId = "dev_" + Math.random().toString(36).substring(2, 15) + "_" + Date.now();
    localStorage.setItem("lms_device_id", deviceId);
  }

  const userAgent = navigator.userAgent;
  let deviceType = "Desktop/Laptop";
  let deviceCompany = "Unknown";

  if (/iPad|iPhone|iPod/.test(userAgent)) {
    deviceType = "Mobile/Tablet";
    deviceCompany = "Apple";
  } else if (/Macintosh|Mac OS X/.test(userAgent)) {
    deviceType = "MacBook/Mac Desktop";
    deviceCompany = "Apple";
  } else if (/Windows/.test(userAgent)) {
    deviceType = "Windows PC";
    deviceCompany = "Microsoft";
  } else if (/Android/.test(userAgent)) {
    deviceType = "Android Device";
    deviceCompany = "Google/Android";
  } else if (/Linux/.test(userAgent)) {
    deviceType = "Linux PC";
    deviceCompany = "Linux";
  }

  let browserName = "Browser";
  if (userAgent.indexOf("Chrome") > -1) browserName = "Chrome";
  else if (userAgent.indexOf("Safari") > -1) browserName = "Safari";
  else if (userAgent.indexOf("Firefox") > -1) browserName = "Firefox";
  else if (userAgent.indexOf("MSIE") > -1 || !!document.documentMode) browserName = "IE";
  else if (userAgent.indexOf("Edge") > -1) browserName = "Edge";

  return {
    deviceId,
    deviceType: `${deviceType} (${browserName})`,
    deviceCompany,
    location: "Local Network"
  };
};

// Helper that works with jwt-decode v3 (default) and v4 (named)
const decodeJwt = (t) => (jwt.jwtDecode ? jwt.jwtDecode(t) : jwt.default(t)); // NEW

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const logoutTimeoutRef = useRef(null);

  const [auth, setAuth] = useState({
    isLoggedIn: false,
    user: null,
    adminId: null,
    role: null,
    token: null,
    name: null,
    organizationId: null,
    organizationName: null,
  });

  const [studentAuth, setStudentAuth] = useState({
    token: null,
    email: null,
    name: null,
    userId: null,
    organizationId: null,
  });

  const [loading, setLoading] = useState(true);

  const logout = async () => {
    const userRole = localStorage.getItem("userRole");
    const email = localStorage.getItem("email");

    if (userRole === "USER") {
      if (email) {
        try {
          await axiosInstance.post("/users/logout", { email });
        } catch (e) {
          // ignore – session may have already expired
        }
      }
    } else if (userRole) {
      try {
        await axiosInstance.post("/auth/logout");
      } catch (e) {
        // ignore
      }
    }

    silentLogout();
  };

  // Silently clears auth state without calling backend APIs.
  // Use when the refresh token is expired/missing on page load to avoid
  // a failed-refresh → logout-API-call → another-error cascade.
  const silentLogout = () => {
    localStorage.removeItem("userRole");
    localStorage.removeItem("name");
    localStorage.removeItem("email");
    localStorage.removeItem("userId");
    localStorage.removeItem("adminId");
    localStorage.removeItem("organizationId");
    localStorage.removeItem("organizationName");
    localStorage.removeItem("learningMode");
    localStorage.removeItem("sessionActive");


    delete axiosInstance.defaults.headers.common.Authorization;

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
      userId: null,
      organizationId: null,
    });

    if (logoutTimeoutRef.current) clearTimeout(logoutTimeoutRef.current);
  };

  const scheduleLogout = (exp, isStudent = false) => {
    if (logoutTimeoutRef.current) clearTimeout(logoutTimeoutRef.current);

    const now = Date.now();
    const expiryTime = exp * 1000;
    let timeoutDuration = expiryTime - now - 60 * 1000; // Refresh 1 minute before expiry
    if (timeoutDuration < 0) timeoutDuration = 0;

    logoutTimeoutRef.current = setTimeout(() => {
      if (isStudent) {
        refreshStudentToken();
      } else {
        refreshAdminToken();
      }
    }, timeoutDuration);
  };

  // silent=true: called on page-load mount; suppresses console noise when
  // the refresh token cookie has simply expired (expected behaviour).
  const refreshStudentToken = async (silent = false) => {
    if (!silent) console.log("Refreshing student token...");
    const email = localStorage.getItem("email");

    if (!email) {
      silentLogout();
      return null;
    }

    try {
      const res = await axiosInstance.post("/users/refresh-token", { email });
      const token = res.data;

      if (!token || typeof token !== "string") {
        silentLogout();
        return null;
      }

      const decoded = decodeJwt(token);
      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;
      // Token intentionally NOT saved to localStorage — memory-only for XSS safety.

      setStudentAuth({
        token,
        email,
        name: localStorage.getItem("name") || null,
        userId: localStorage.getItem("userId") || null,
        organizationId: localStorage.getItem("organizationId") || null,
      });

      scheduleLogout(decoded.exp, true);
      return token;
    } catch (err) {
      if (!silent) console.error("Student token refresh failed:", err);
      silentLogout();
      return null;
    } finally {
      setLoading(false);
    }
  };

  const refreshAdminToken = async (silent = false) => {
    if (!silent) console.log("Refreshing admin token...");
    const email = localStorage.getItem("email");

    if (!email) {
      silentLogout();
      return null;
    }

    try {
      const res = await axiosInstance.post("/auth/refresh-token", { email });
      const { token } = res.data;

      if (!token || typeof token !== "string") {
        silentLogout();
        return null;
      }

      const decoded = decodeJwt(token);
      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;
      // Token intentionally NOT saved to localStorage — memory-only for XSS safety.

      const {
        role,
        sub: user,
        id: adminId,
        name,
        organizationId,
        organizationName,
      } = decoded;

      setAuth({
        isLoggedIn: true,
        user,
        adminId,
        role,
        token,
        name,
        organizationId,
        organizationName,
      });

      scheduleLogout(decoded.exp, false);
      return token;
    } catch (err) {
      if (!silent) console.error("Admin token refresh failed:", err);
      silentLogout();
      return null;
    } finally {
      setLoading(false);
    }
  };

  const checkSessionValidity = async () => {
    const userRole = localStorage.getItem("userRole");
    const userId = localStorage.getItem("userId");
    const deviceId = localStorage.getItem("lms_device_id");
    const email = localStorage.getItem("email");
    const name = localStorage.getItem("name");
    const sessionActive = localStorage.getItem("sessionActive");

    if (userRole === "USER" && userId && deviceId && sessionActive) {
      const details = getDeviceDetails();
      try {
        const response = await axiosInstance.post("/devices/check", {
          userId: parseInt(userId),
          deviceUsername: name || "Student",
          deviceId,
          deviceType: details.deviceType,
          deviceCompany: details.deviceCompany,
          location: details.location,
          force: false
        });
        if (response.data && !response.data.allowed) {
          toast.warning("Your session has been terminated because you logged in on another device.");
          silentLogout();
          navigate("/login/student");
        }
      } catch (err) {
        if (err.response && err.response.status === 409) {
          toast.warning("Your session has been terminated because you logged in on another device.");
          silentLogout();
          navigate("/login/student");
        }
      }
    }
  };

  useEffect(() => {
    const userRole = localStorage.getItem("userRole");
    const email = localStorage.getItem("email");
    const sessionActive = localStorage.getItem("sessionActive");

    // No session markers at all — nothing to restore
    if (!userRole || !email || !sessionActive) {
      silentLogout();
      setLoading(false);
      return;
    }

    // Session markers exist — silently get a fresh access token via the httpOnly
    // refresh-token cookie. The Vite proxy makes this same-origin, so the cookie
    // is sent automatically by the browser. No token is read from localStorage.
    if (userRole === "USER") {
      refreshStudentToken(true);
    } else {
      refreshAdminToken(true);
    }

    // Set up active device session periodic checks (every 5 seconds)
    const intervalId = setInterval(checkSessionValidity, 5000);

    return () => {
      clearInterval(intervalId);
      if (logoutTimeoutRef.current) clearTimeout(logoutTimeoutRef.current);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        auth,
        setAuth,
        studentAuth,
        setStudentAuth,
        logout,
        silentLogout,
        loading,
        refreshStudentToken,
        refreshAdminToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

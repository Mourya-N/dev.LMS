import axios from "axios";

const BASE_URL = "http://localhost:8080/api";

const codingLabAxios = axios.create({
  baseURL: BASE_URL,
});

// Attach current token from localStorage to every outgoing request
codingLabAxios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token"); // matches studentAuth or admin token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let pendingRequests = [];

const processQueue = (error, token = null) => {
  pendingRequests.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token);
  });
  pendingRequests = [];
};

codingLabAxios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    const email = localStorage.getItem("email");
    const refreshToken = localStorage.getItem("refreshToken");

    if (!email || !refreshToken) {
      // Clear localStorage and redirect to login if we can't refresh
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("email");
      localStorage.removeItem("userId");
      localStorage.removeItem("name");
      localStorage.removeItem("organizationId");
      window.location.href = "/";
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingRequests.push({ resolve, reject });
      }).then((newToken) => {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return codingLabAxios(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const response = await axios.post(`${BASE_URL}/users/refresh-token`, {
        email,
        refreshToken,
      });

      const newToken = response.data;
      if (!newToken || typeof newToken !== "string") {
        throw new Error("Invalid token returned from refresh");
      }

      localStorage.setItem("token", newToken);
      codingLabAxios.defaults.headers.common.Authorization = `Bearer ${newToken}`;

      processQueue(null, newToken);

      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return codingLabAxios(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("email");
      localStorage.removeItem("userId");
      localStorage.removeItem("name");
      localStorage.removeItem("organizationId");
      window.location.href = "/";
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default codingLabAxios;

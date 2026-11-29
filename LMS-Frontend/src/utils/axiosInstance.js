// src/utils/axiosInstance.js
import axios from "axios";

const axiosInstance = axios.create({
  // Relative URL: in dev, Vite proxy forwards /api/* → https://erp.vinayhp.in/api/*
  // In production, the deployed frontend serves from the same domain, so /api/* works natively.
  // This makes the browser treat all requests as same-origin → httpOnly cookies work correctly.
  baseURL: "/api",
  withCredentials: true,
});

export default axiosInstance;

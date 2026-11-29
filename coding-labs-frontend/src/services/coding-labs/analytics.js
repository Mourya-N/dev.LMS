import axiosInstance from "./codingLabAxios";

export const getDashboardSummary = (trendDays, batchId) => {
  return axiosInstance.get("/admin/coding-labs/analytics/dashboard", {
    params: { trendDays, batchId }
  });
};

export const getStats = (batchId) => {
  return axiosInstance.get("/admin/coding-labs/analytics/stats", {
    params: { batchId }
  });
};

export const getPassRates = () => {
  return axiosInstance.get("/admin/coding-labs/analytics/pass-rates");
};

export const getVerdictDistribution = (from, to) => {
  return axiosInstance.get("/admin/coding-labs/analytics/verdicts", {
    params: { from, to }
  });
};

export const getTrend = (days) => {
  return axiosInstance.get("/admin/coding-labs/analytics/trends", {
    params: { days }
  });
};

export const getProblemAnalytics = () => {
  return axiosInstance.get("/admin/coding-labs/analytics/problems");
};

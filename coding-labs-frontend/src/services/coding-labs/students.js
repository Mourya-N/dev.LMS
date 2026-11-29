import axiosInstance from "./codingLabAxios";

export const getStudentPerformanceList = (params) => {
  return axiosInstance.get("/admin/coding-labs/students", { params });
};

export const getStudentPerformanceDetails = (studentId) => {
  return axiosInstance.get(`/admin/coding-labs/students/${studentId}`);
};

import axiosInstance from "./codingLabAxios";

// Student Problem APIs
export const getProblems = (params) => {
  return axiosInstance.get("/coding-labs/problems", { params });
};

export const getProblemDetails = (id) => {
  return axiosInstance.get(`/coding-labs/problems/${id}`);
};

export const getEditorial = (id) => {
  return axiosInstance.get(`/coding-labs/problems/${id}/solution`);
};

// Admin Problem APIs
export const getAdminProblems = (params) => {
  return axiosInstance.get("/admin/coding-labs/problems", { params });
};

export const createProblem = (data) => {
  return axiosInstance.post("/admin/coding-labs/problems", data);
};

export const updateProblem = (id, data) => {
  return axiosInstance.put(`/admin/coding-labs/problems/${id}`, data);
};

export const deleteProblem = (id) => {
  return axiosInstance.delete(`/admin/coding-labs/problems/${id}`);
};

export const updateProblemStatus = (id, status) => {
  return axiosInstance.patch(`/admin/coding-labs/problems/${id}/status`, { status });
};

export const addTestCase = (id, testcase) => {
  return axiosInstance.post(`/admin/coding-labs/problems/${id}/test-cases`, testcase);
};

export const deleteTestCase = (id, testCaseId) => {
  return axiosInstance.delete(`/admin/coding-labs/problems/${id}/test-cases/${testCaseId}`);
};

export const updateSolutions = (id, solutions) => {
  return axiosInstance.put(`/admin/coding-labs/problems/${id}/solutions`, { solutions });
};

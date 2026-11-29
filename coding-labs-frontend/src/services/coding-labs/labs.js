import axiosInstance from "./codingLabAxios";

// Student Lab APIs
export const getMyLabs = (batchId) => {
  return axiosInstance.get("/coding-labs/labs", { params: { batchId } });
};

export const getLab = (labId) => {
  return axiosInstance.get(`/coding-labs/labs/${labId}`);
};

export const isLabActive = (labId) => {
  return axiosInstance.get(`/coding-labs/labs/${labId}/active`);
};

export const getMyLabSubmissions = (labId) => {
  return axiosInstance.get(`/coding-labs/labs/${labId}/submissions`);
};

// Admin Lab APIs
export const getAllLabs = (params) => {
  return axiosInstance.get("/admin/coding-labs/labs", { params });
};

export const getAdminLab = (id) => {
  return axiosInstance.get(`/admin/coding-labs/labs/${id}`);
};

export const createLab = (data) => {
  return axiosInstance.post("/admin/coding-labs/labs", data);
};

export const updateLab = (id, data) => {
  return axiosInstance.put(`/admin/coding-labs/labs/${id}`, data);
};

export const deleteLab = (id) => {
  return axiosInstance.delete(`/admin/coding-labs/labs/${id}`);
};

export const addProblemsToLab = (id, problemIds) => {
  return axiosInstance.post(`/admin/coding-labs/labs/${id}/problems`, { problemIds });
};

export const removeProblemFromLab = (id, problemId) => {
  return axiosInstance.delete(`/admin/coding-labs/labs/${id}/problems/${problemId}`);
};

export const reorderProblemsInLab = (id, problemIds) => {
  return axiosInstance.patch(`/admin/coding-labs/labs/${id}/problems/reorder`, { problemIds });
};

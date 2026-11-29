import axiosInstance from "../utils/axiosInstance";

// Resume CRUD
export const createResume = (payload) => {
  return axiosInstance.post("/resumes", payload);
};

export const updateResume = (id, payload) => {
  return axiosInstance.put(`/resumes/${id}`, payload);
};

export const getResumesByUser = (userId) => {
  return axiosInstance.get(`/resumes/user/${userId}`);
};

export const getResumeById = (id) => {
  return axiosInstance.get(`/resumes/${id}`);
};

export const deleteResume = (id) => {
  return axiosInstance.delete(`/resumes/${id}`);
};

// PDF Download
export const downloadResumePdf = (id) => {
  return axiosInstance.get(`/resumes/${id}/download`, {
    responseType: "blob",
  });
};

// Resume Score (ATS)
export const checkResumeScore = (id, jobRole, jobDescription) => {
  const params = new URLSearchParams();
  params.append("jobRole", jobRole);
  if (jobDescription) {
    params.append("jobDescription", jobDescription);
  }
  return axiosInstance.post(`/resumes/${id}/score?${params.toString()}`);
};

// User Profile (for Autofill)
export const getUserProfile = (userId) => {
  return axiosInstance.get(`/users/${userId}`);
};

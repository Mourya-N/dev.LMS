import axiosInstance from "./codingLabAxios";

export const runCode = (data) => {
  return axiosInstance.post("/coding-labs/submissions/run", data);
};

/**
 * Free-form practice run — no problem ID needed.
 * Payload: { code, language, stdin? }
 */
export const practiceRun = (data) => {
  return axiosInstance.post("/coding-labs/practice/run", data);
};

export const submitCode = (data) => {
  return axiosInstance.post("/coding-labs/submissions", data);
};

export const getMySubmissions = (problemId) => {
  return axiosInstance.get(`/coding-labs/problems/${problemId}/submissions`);
};

export const getAdminSubmissions = (params) => {
  return axiosInstance.get("/admin/coding-labs/submissions", { params });
};

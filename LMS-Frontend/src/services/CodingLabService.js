import axiosInstance from "../utils/axiosInstance";

// ============================================================================
// 🧪 Student & Admin Labs
// ============================================================================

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


// ============================================================================
// 📝 Student & Admin Problems
// ============================================================================

export const getProblems = (params) => {
  return axiosInstance.get("/coding-labs/problems", { params });
};

export const getProblemDetails = (id) => {
  return axiosInstance.get(`/coding-labs/problems/${id}`);
};

export const getEditorial = (id) => {
  return axiosInstance.get(`/coding-labs/problems/${id}/solution`);
};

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


// ============================================================================
// 👥 Student Performance
// ============================================================================

export const getStudentPerformanceList = (params) => {
  return axiosInstance.get("/admin/coding-labs/students", { params });
};

export const getStudentPerformanceDetails = (studentId) => {
  return axiosInstance.get(`/admin/coding-labs/students/${studentId}`);
};


// ============================================================================
// 💻 Submissions
// ============================================================================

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


// ============================================================================
// 📊 Analytics
// ============================================================================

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

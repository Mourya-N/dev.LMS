import axiosInstance from "../utils/axiosInstance";
import axios from "axios";

export const startInterview = async (topic) =>
  await axiosInstance.post("/interview/start", { topic });

export const sendAnswer = async (payload) =>
  await axiosInstance.post("/interview/answer", payload);

export const submitCodingRound = async (payload) =>
  await axiosInstance.post("/interview/submit-coding", payload);

export const evaluateSession = async (sessionId) =>
  await axiosInstance.post(`/interview/session/${sessionId}/evaluate`);

export const getSessionDetails = async (sessionId) =>
  await axiosInstance.get(`/interview/session/${sessionId}`);

export const runInterviewCode = async (payload) =>
  await axiosInstance.post("/interview/run-code", payload);



export const getAllCourses = (orgId) => {
  return axiosInstance.get(`/courses/org/${orgId}`);
};

export const getCourseById = (cId) => {
  return axiosInstance.get(`/courses/${cId}`);
};

export const getCourseEnrollments = (cId) => {
  return axiosInstance.get(`/enrollments/course/${cId}`);
};

export const getActiveCoursesById = (uId) => {
  return axiosInstance.get(`/enrollments/user/${uId}`);
};

export const enrollCourse = (cId) => {
  return axiosInstance.post(`/users/create-order`, { courseId: cId });
};

//Sections and Contents

export const getSections = (cId) => {
  return axiosInstance.get(`/sections/course/${cId}`);
};

export const getContents = (cId) => {
  return axiosInstance.get(`/contents/course/${cId}`);
};

export const getContentsBySectionId = (sId) => {
  return axiosInstance.get(`/contents/section/${sId}`);
};



// Exams

export const getExamsByOrgId = (oId) => {
  return axiosInstance.get(`/exams/org/${oId}`);
}

export const getExamById = (id) => {
  return axiosInstance.get(`/exams/${id}`);
}

export const getQuestionById = (id) => {
  return axiosInstance.get(`/exams/questions/${id}`);
}

export const submitExamAttempt = (payload) => {
  return axiosInstance.post(`/exams/submit`, payload);
}

export const runExamCode = (questionId, payload) => {
  return axiosInstance.post(`/exams/questions/${questionId}/run`, payload);
}

export const logProctoringViolation = (payload) => {
  return axiosInstance.post(`/exams/proctoring/log`, payload);
}

export const getExamAttemptsByUser = (examId, userId) => {
  return axiosInstance.get(`/exams/by-user`, {
    params: { examId, userId }
  });
}


// Progress
export const updateProgressOnContent = (payload) => {
  return axiosInstance.post(`/contents/watched`, payload);

}

export const getProgressByUserAndCourse = (uId, cId) => {
  return axiosInstance.get(`/progress/user/${uId}/course/${cId}`);
}


// Payments
export const createOrder = (payload) => {
  return axiosInstance.post(`/payments/create`, payload);
}

export const refreshPayment = (orderId) =>
  axiosInstance.post(`/payments/refresh`, null, { params: { orderId } });

export const verifyPayment = ({ userId, courseId }) =>
  axiosInstance.get(`/payments/verify`, { params: { userId, courseId } });

export const getOrgPaymentKey = (orgId) => {
  return axiosInstance.get(`/payments/key/${orgId}`);
};

// AI Bro

export const getAiResponse = (question) => {
  return axiosInstance.post(`/ai-chat/ask`, { question });
}

// Assignments
export const getAssignmentQuestionsForStudent = (contentId) => {
  return axiosInstance.get(`/assignments/questions/student/${contentId}`);
};

export const submitAssignment = (payload) => {
  return axiosInstance.post(`/assignments/submit`, payload);
};

export const getAssignmentStatusByCourse = (studentId, courseId) => {
  return axiosInstance.get(`/assignments/course-status`, {
    params: { studentId, courseId }
  });
};

export const getTasksByCourseId = (courseId, onlyPublished = true) => {
  return axiosInstance.get(`/assignments/tasks/course/${courseId}`, {
    params: { onlyPublished }
  });
};

export const submitTask = (formData) => {
  return axiosInstance.post(`/assignments/tasks/submit`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
};

export const getStudentTaskSubmission = (taskId, studentId) => {
  return axiosInstance.get(`/assignments/tasks/${taskId}/student-submission/${studentId}`);
};

// Reviews (Forum Service)
export const getReviews = (cId) => {
  return axiosInstance.get(`/forum/courses/${cId}/reviews`);
};

export const addReview = (cId, payload) => {
  return axiosInstance.post(`/forum/courses/${cId}/reviews`, payload);
};

export const updateReview = (reviewId, payload) => {
  return axiosInstance.put(`/forum/reviews/${reviewId}`, payload);
};

// Profile Management
export const getStudentProfile = (userId) => {
  return axiosInstance.get(`/users/${userId}`);
};

export const updateStudentProfile = (payload) => {
  return axiosInstance.put(`/users/update-profile`, payload);
};

// Video Progress
export const updateVideoProgress = (payload) => {
  return axiosInstance.post(`/progress/video`, payload);
};

export const getVideoProgressByCourse = (userId, courseId) => {
  return axiosInstance.get(`/progress/video/course-status`, {
    params: { userId, courseId }
  });
};

export const getProgressSummary = (userId) => {
  return axiosInstance.get(`/progress-summary/${userId}`);
};

// Certificates
export const getUserCertificates = (userId) => {
  return axiosInstance.get(`/certificates/user/${userId}`);
};

export const getCertificateProgress = (userId, courseId) => {
  return axiosInstance.get(`/progress/getCertificate`, {
    params: { userId, courseId }
  });
};

export const getCertificateFileContent = (path) => {
  return axiosInstance.get(`/certificates/view`, {
    params: { path }
  });
};

export const uploadFile = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return axiosInstance.post("/storage/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
};

export const uploadResumeAndParse = (formData) => {
  return axiosInstance.post("/users/upload-resume", formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
};

export const getLeaderboard = (orgId) => {
  return axiosInstance.get(`/users/leaderboard`, {
    params: { organizationId: orgId }
  });
};

export const getStudentActivityReport = (studentId) => {
  return axiosInstance.get(`/reports/students/${studentId}/activity`);
};


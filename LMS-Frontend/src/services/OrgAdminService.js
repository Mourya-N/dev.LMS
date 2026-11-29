

// src/services/OrgAdminService.js
import axiosInstance from "../utils/axiosInstance";

// COURSES
export const getAllCourses = (orgId) => {
  return axiosInstance.get(`/courses/org/${orgId}`);
};

export const createCourse = (formData) => {
  return axiosInstance.post(`/courses`, formData);
};

export const getCourseById = (cId) => {
  return axiosInstance.get(`/courses/${cId}`);
};

export const EditCourse = (cId, updatedData) => {
  return axiosInstance.put(`/courses/${cId}`, updatedData);
};

export const deleteCourse = (cId) => {
  return axiosInstance.delete(`/courses/${cId}`);
};

export const deleteCourseContent = (cId) => {
  return axiosInstance.delete(`/contents/course/${cId}`);
};

export const deleteCourseEnrollments = (cId) => {
  return axiosInstance.delete(`/enrollments/course/${cId}`);
};

export const publishCourse = (cId) => {
  return axiosInstance.put(`/courses/${cId}/publish`);
};

export const unpublishCourse = (cId) => {
  return axiosInstance.put(`/courses/${cId}/unpublish`);
};

export const cloneCourse = (dto) => {
  return axiosInstance.post(`/courses/clone`, dto);
};

export const getCourseStudents = (courseId) => {
  return axiosInstance.get(`/courses/${courseId}/students`);
};

export const unenrollStudent = (courseId, userId) => {
  return axiosInstance.delete(`/courses/${courseId}/students/${userId}`);
};

// FAQS
export const getFaq = (cId) => {
  return axiosInstance.get(`/courses/${cId}/faqs`);
};

export const createFaq = (cId, newFaq) => {
  return axiosInstance.post(`/courses/${cId}/faqs`, {
    courseId: cId,
    question: newFaq.question,
    answer: newFaq.answer,
  });
};

export const deleteFaq = (cId, fId) => {
  return axiosInstance.delete(`/courses/${cId}/faqs/${fId}`);
};

// INSTRUCTORS
export const addInstructor = (cId, newInstructor) => {
  return axiosInstance.post(`/courses/${cId}/instructors`, {
    courseId: cId,
    name: newInstructor.name,
    bio: newInstructor.bio,
    profileImageUrl: newInstructor.profileImageUrl,
  });
};

export const getInstructors = (cId) => {
  return axiosInstance.get(`/courses/${cId}/instructors`);
};

export const updateInstructor = (cId, instructorId, updatedData) => {
  return axiosInstance.put(`/courses/${cId}/instructors/${instructorId}`, updatedData);
};

export const deleteInstructor = (cId, instructorId) => {
  return axiosInstance.delete(`/courses/${cId}/instructors/${instructorId}`);
};

// OUTCOMES
export const getOutcomes = (cId) => {
  return axiosInstance.get(`/courses/outcomes/${cId}`);
};

export const addOutcome = (cId, newOutcome) => {
  return axiosInstance.post(`/courses/outcomes`, {
    courseId: cId,
    description: newOutcome.description,
    sequenceNumber: newOutcome.sequenceNumber,
  });
};

export const updateOutcome = (cId, outcomeId, newOutcome) => {
  return axiosInstance.put(`/courses/outcomes/${outcomeId}`, {
    courseId: cId,
    description: newOutcome.description,
    sequenceNumber: newOutcome.sequenceNumber,
  });
};

export const deleteOutcome = (outcomeId) => {
  return axiosInstance.delete(`/courses/outcomes/${outcomeId}`);
};

// REVIEWS
export const getReviews = (cId) => {
  return axiosInstance.get(`/forum/courses/${cId}/reviews`);
};

export const addReview = (cId, newReview) => {
  return axiosInstance.post(`/forum/courses/${cId}/reviews`, {
    rating: newReview.rating,
    comment: newReview.comment,
    studentId: newReview.studentId,
  });
};

export const updateReview = (cId, reviewId, newReview) => {
  return axiosInstance.put(`/forum/reviews/${reviewId}`, {
    rating: newReview.rating,
    comment: newReview.comment,
  });
};

export const deleteReview = (cId, reviewId) => {
  return axiosInstance.delete(`/forum/reviews/${reviewId}`);
};

export const replyToReview = (reviewId, replyText) => {
  return axiosInstance.post(`/forum/reviews/${reviewId}/reply`, { reply: replyText });
};

// SECTIONS
export const addSection = (newSection) => {
  return axiosInstance.post(`/sections`, newSection);
};

export const getSections = (cId) => {
  return axiosInstance.get(`/sections/course/${cId}`);
};

export const publishSection = (sId) => {
  return axiosInstance.put(`/sections/${sId}/publish`);
};

export const unpublishSection = (sId) => {
  return axiosInstance.put(`/sections/${sId}/unpublish`);
};

export const deleteSection = (sId) => {
  return axiosInstance.delete(`/sections/${sId}`);
};

// CONTENTS
export const addContent = (newContent) => {
  return axiosInstance.post(`/contents`, newContent);
};

export const getContents = (cId) => {
  return axiosInstance.get(`/contents/course/${cId}`);
};

export const getContentsBySectionId = (sId) => {
  return axiosInstance.get(`/contents/section/${sId}`);
};

export const deleteContent = (contentId) => {
  return axiosInstance.delete(`/contents/${contentId}`);
};

export const publishContent = (contentId) => {
  return axiosInstance.put(`/contents/${contentId}/publish`);
};

export const unpublishContent = (contentId) => {
  return axiosInstance.put(`/contents/${contentId}/unpublish`);
};

export const updateContent = (contentId, updatedContent) => {
  return axiosInstance.put(`/contents/${contentId}`, updatedContent);
};

//FILES

export const uploadFile = (file, contentId) => {
  const formData = new FormData();
  formData.append("file", file);
  return axiosInstance.post(`/files/upload/${contentId}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

export const getFileByContentId = (contentId) => {
  return axiosInstance.get(`/files/content/${contentId}`);
}

export const getFileById = (fileId) => {
  return axiosInstance.get(`/files/${fileId}`);
}

export const previewFile = (fileId) => {
  return axiosInstance.get(`/files/${fileId}/preview`, { responseType: 'blob' });
}

export const downloadFile = (fileId) => {
  return axiosInstance.get(`/files/${fileId}/download`, { responseType: 'blob' });
}


//EXAMS

export const addQuestion = (payload) => {
  return axiosInstance.post(`/exams/questions`, payload);
}

export const addQuestionsBulk = (payload) => {
  return axiosInstance.post(`/exams/questions/bulk`, payload);
}

export const uploadBulkQuestionsFile = (file, questionBankId) => {
  const formData = new FormData();
  formData.append("file", file);
  return axiosInstance.post(`/exams/questions/bulk-upload-file`, formData, {
    params: { questionBankId },
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const getAllQuestions = (params) => {
  return axiosInstance.get(`/exams/questions`, { params });
}

export const createQuestionBank = (payload) => {
  return axiosInstance.post(`/exams/question-banks`, payload);
};

export const getAllQuestionBanks = (params) => {
  return axiosInstance.get(`/exams/question-banks`, { params });
};

export const getExamQuestionBankCourses = () => {
  return axiosInstance.get(`/exams/question-banks/courses`);
};

export const bulkAllotMarks = (questionBankId, marks) => {
  return axiosInstance.put(`/exams/questions/bulk-allot-marks`, null, {
    params: { questionBankId, marks }
  });
};

export const getQuestionBankById = (id) => {
  return axiosInstance.get(`/exams/question-banks/${id}`);
};

export const updateQuestionBank = (id, payload) => {
  return axiosInstance.put(`/exams/question-banks/${id}`, payload);
};

export const deleteQuestionBank = (id) => {
  return axiosInstance.delete(`/exams/question-banks/${id}`);
};

export const deleteQuestion = (id) => {
  return axiosInstance.delete(`/exams/questions/${id}`);
}

export const createExam = (payload) => {
  return axiosInstance.post(`/exams`, payload);
}

export const getExams = () => {
  return axiosInstance.get(`/exams`);
}

export const getExamsByOrgId = (oId) => {
  return axiosInstance.get(`/exams/org/${oId}`);
}

export const getQuestionById = (id) => {
  return axiosInstance.get(`/exams/questions/${id}`);
}

export const editQuestionById = (id, payload) => {
  return axiosInstance.put(`/exams/questions/${id}`, payload);
}

export const getExamById = (id) => {
  return axiosInstance.get(`/exams/${id}`);
}

export const deleteExam = (id) => {
  return axiosInstance.delete(`/exams/${id}`);
}

export const editExamById = (id, payload) => {
  return axiosInstance.put(`/exams/${id}`, payload);
}


//STUDENTS
export const getAllStudents = () => {
  return axiosInstance.get(`/orgs/get-all-by-org`);
};

export const getDashboardStats = () => {
  return axiosInstance.get(`/orgs/dashboard/stats`);
};


export const registerStudent = (studentData) => {
  return axiosInstance.post(`/users/register-student`, studentData);
}


export const registerStudentBulk = (file, learningMode) => {
  const formData = new FormData();
  formData.append("file", file);

  return axiosInstance.post(`/orgs/register/student-bulk`, formData, {
    params: { learningMode },
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const registerCourseStudent = (courseId, studentData) => {
  return axiosInstance.post(`/orgs/register-course-student`, studentData, { params: { courseId } });
};

export const registerCourseStudentBulk = (courseId, file, learningMode) => {
  const formData = new FormData();
  formData.append("file", file);
  return axiosInstance.post(`/orgs/register-course-student-bulk`, formData, {
    params: { courseId, learningMode },
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const deleteStudent = (sid) => {
    return axiosInstance.delete(`/orgs/students/${sid}`);

}



//CLOUD MANAGEMENT

// Upload media (video/image)
export const uploadMedia = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const res = await axiosInstance.post("/storage/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return res.data;
};

export const directUploadMedia = async (fileName, fileType) => {
  const res = await axiosInstance.post("/storage/direct-upload", {
    fileName,
    fileType,
  });

  return res.data;
};



export const getVideos = async (orgId, params = {}) => {
  const res = await axiosInstance.get(`/storage/org/${orgId}/videos`, { params });
  return res.data;
}

export const getImages = async (orgId) => {
  const res = await axiosInstance.get(`/storage/org/${orgId}/images`);
  return res.data;
}

export const getRawFiles = async (orgId) => {
  const res = await axiosInstance.get(`/storage/org/${orgId}/raw`);
  return res.data;
}

export const getVideosByCourse = async (courseId) => {
  const res = await axiosInstance.get(`/storage/course/${courseId}/videos`);
  return res.data;
}

export const getImagesByCourse = async (courseId) => {
  const res = await axiosInstance.get(`/storage/course/${courseId}/images`);
  return res.data;
}

export const getRawFilesByCourse = async (courseId) => {
  const res = await axiosInstance.get(`/storage/course/${courseId}/raw`);
  return res.data;
}

export const deleteCloudinaryMedia = async (id) => {
  const res = await axiosInstance.delete(`/storage/cloudinary/${id}`);
  return res.data;
}

// ASSIGNMENTS
export const saveAssignmentQuestions = (contentId, questions) => {
  return axiosInstance.post(`/assignments/questions/${contentId}`, questions);
};

export const getAssignmentQuestionsForAdmin = (contentId) => {
  return axiosInstance.get(`/assignments/questions/admin/${contentId}`);
};

export const publishAssignments = (contentId) => {
  return axiosInstance.put(`/assignments/publish/${contentId}`);
};

// TASKS
export const createTask = (formData) => {
  return axiosInstance.post(`/assignments/tasks`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
};

export const getTasksByCourseId = (courseId, onlyPublished = false) => {
  return axiosInstance.get(`/assignments/tasks/course/${courseId}`, {
    params: { onlyPublished }
  });
};

export const publishTask = (taskId) => {
  return axiosInstance.put(`/assignments/tasks/publish/${taskId}`);
};

export const getTaskSubmissions = (taskId) => {
  return axiosInstance.get(`/assignments/tasks/${taskId}/submissions`);
};

export const unpublishTask = (taskId) => {
  return axiosInstance.put(`/assignments/tasks/unpublish/${taskId}`);
};

export const deleteTask = (taskId) => {
  return axiosInstance.delete(`/assignments/tasks/${taskId}`);
};

export const updateTask = (taskId, formData) => {
  return axiosInstance.put(`/assignments/tasks/${taskId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" }
  });
};

export const gradeSubmission = (submissionId, allocatedMarks) => {
  return axiosInstance.put(`/assignments/tasks/submissions/${submissionId}/grade`, null, {
    params: { allocatedMarks }
  });
};

export const getCourseEnrollments = (courseId) => {
  return axiosInstance.get(`/enrollments/course/${courseId}`);
};

export const getExamResults = (examId) => {
  return axiosInstance.get(`/reports/exams/${examId}/results`);
};

export const getProctoringReport = (attemptId) => {
  return axiosInstance.get(`/exams/proctoring/report/${attemptId}`);
};

export const getStudentActivityReport = (studentId) => {
  return axiosInstance.get(`/reports/students/${studentId}/activity`);
};

export const getAssignmentReportList = (orgId, courseId) => {
  return axiosInstance.get(`/reports/assignments/list`, {
    params: { orgId, courseId }
  });
};

export const getAssignmentReportResults = (id, type) => {
  return axiosInstance.get(`/reports/assignments/${id}/results`, {
    params: { type }
  });
};

// Certificates
export const getCourseCertificates = (courseId) => {
  return axiosInstance.get(`/certificates/course/${courseId}`);
};

export const issueCertificate = (userId, courseId, approvedByAdmin = true) => {
  return axiosInstance.post(`/certificates/issue`, {
    userId,
    courseId,
    approvedByAdmin
  });
};

export const approveCertificate = (certId) => {
  return axiosInstance.put(`/certificates/${certId}/approve`);
};

export const getCertificateFileContent = (path) => {
  return axiosInstance.get(`/certificates/view`, {
    params: { path }
  });
};

export const getCertificateEligibility = (userId, courseId) => {
  return axiosInstance.get(`/certificates/user/${userId}/course/${courseId}/eligibility`);
};

export const unissueCertificate = (userId, courseId) => {
  return axiosInstance.delete(`/certificates/user/${userId}/course/${courseId}`);
};

// PAYMENTS
export const getAllPayments = () => {
  return axiosInstance.get(`/payments/all`);
};

export const updatePaymentStatus = (paymentId, status) => {
  return axiosInstance.put(`/payments/${paymentId}/status`, null, { params: { status } });
};

export const deletePayment = (paymentId) => {
  return axiosInstance.delete(`/payments/${paymentId}`);
};

export const createManualPayment = (paymentData) => {
  return axiosInstance.post(`/payments/manual`, paymentData);
};

export const getPaymentConfig = () => {
  return axiosInstance.get(`/payments/config`);
};

export const savePaymentConfig = (configData) => {
  return axiosInstance.post(`/payments/config`, configData);
};

export const deletePaymentConfig = () => {
  return axiosInstance.delete(`/payments/config`);
};

export const getPendingCertificates = () => {
  return axiosInstance.get(`/certificates/pending`);
};




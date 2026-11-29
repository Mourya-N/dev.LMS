import axiosInstance from "../utils/axiosInstance";

export const getAllJobs = () => {
    return axiosInstance.get(`/jobs`);
};

export const getJobById = (id) => {
    return axiosInstance.get(`/jobs/${id}`);
};

export const getJobsByAdmin = (adminId) => {
    return axiosInstance.get(`/jobs/admin/${adminId}`);
};

export const createJob = (adminId, payload) => {
    return axiosInstance.post(`/jobs/admin/${adminId}`, payload);
};

export const updateJob = (id, payload) => {
    return axiosInstance.put(`/jobs/${id}`, payload);
};

export const deleteJob = (id) => {
    return axiosInstance.delete(`/jobs/${id}`);
};

export const closeJob = (id) => {
    return axiosInstance.put(`/jobs/${id}/close`);
};

export const applyForJob = (id, studentId, payload, file) => {
    const formData = new FormData();
    formData.append("name", payload.name);
    formData.append("email", payload.email);
    formData.append("phone", payload.phone);
    if (payload.linkedin) formData.append("linkedin", payload.linkedin);
    if (payload.skills) {
        if (Array.isArray(payload.skills)) {
            payload.skills.forEach(s => formData.append("skills", s));
        } else {
            formData.append("skills", payload.skills);
        }
    }
    if (payload.note) formData.append("note", payload.note);
    if (file) {
        formData.append("file", file);
    }
    return axiosInstance.post(`/jobs/${id}/apply/${studentId}`, formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    });
};

export const saveJob = (id, studentId) => {
    return axiosInstance.post(`/jobs/${id}/save/${studentId}`);
};

export const unsaveJob = (id, studentId) => {
    return axiosInstance.delete(`/jobs/${id}/unsave/${studentId}`);
};

export const getSavedJobs = (studentId) => {
    return axiosInstance.get(`/jobs/saved/${studentId}`);
};

export const updateApplicantStatus = (applicantId, status) => {
    return axiosInstance.put(`/jobs/applicants/${applicantId}/status`, { status });
};

export const updateApplicantNote = (applicantId, note) => {
    return axiosInstance.put(`/jobs/applicants/${applicantId}/note`, { note });
};

export const extractPdf = (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return axiosInstance.post(`/jobs/extract-pdf`, formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    });
};

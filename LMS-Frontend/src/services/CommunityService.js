import axiosInstance from "../utils/axiosInstance";

export const getFeed = (search = "") => {
  return axiosInstance.get("/community/posts", { params: { search } });
};

export const createPost = (payload) => {
  return axiosInstance.post("/community/posts", payload);
};

export const uploadFile = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return axiosInstance.post("/storage/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const likePost = (postId) => {
  return axiosInstance.post(`/community/posts/${postId}/like`);
};

export const deletePost = (postId) => {
  return axiosInstance.delete(`/community/posts/${postId}`);
};

export const togglePinPost = (postId) => {
  return axiosInstance.put(`/community/posts/${postId}/pin`);
};

export const addComment = (postId, payload) => {
  return axiosInstance.post(`/community/posts/${postId}/comments`, payload);
};

export const getAnnouncements = () => {
  return axiosInstance.get("/community/announcements");
};

export const createAnnouncement = (payload) => {
  return axiosInstance.post("/community/announcements", payload);
};

export const togglePinAnnouncement = (id) => {
  return axiosInstance.put(`/community/announcements/${id}/pin`);
};

export const deleteAnnouncement = (id) => {
  return axiosInstance.delete(`/community/announcements/${id}`);
};

export const getEvents = () => {
  return axiosInstance.get("/community/events");
};

export const createEvent = (payload) => {
  return axiosInstance.post("/community/events", payload);
};

export const deleteEvent = (id) => {
  return axiosInstance.delete(`/community/events/${id}`);
};

export const getDocuments = () => {
  return axiosInstance.get("/community/documents");
};

export const shareDocument = (payload) => {
  return axiosInstance.post("/community/documents", payload);
};

export const deleteDocument = (id) => {
  return axiosInstance.delete(`/community/documents/${id}`);
};

export const getStats = () => {
  return axiosInstance.get("/community/stats");
};

export const createReport = (payload) => {
  return axiosInstance.post("/community/moderation/reports", payload);
};

export const getReports = () => {
  return axiosInstance.get("/community/moderation/reports");
};

export const resolveReport = (id, action) => {
  return axiosInstance.post(`/community/moderation/reports/${id}/resolve`, null, {
    params: { action },
  });
};

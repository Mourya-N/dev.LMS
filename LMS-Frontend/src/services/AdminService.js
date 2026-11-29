// src/services/AdminService.js
import axiosInstance from "../utils/axiosInstance";

export const getAllAdmins = () => {
  return axiosInstance.get("/admins");
};

export const approveAdmin = (adminId) => {
  return axiosInstance.put(`/admins/${adminId}/approve`, null);
};

export const rejectAdmin = (adminId) => {
  return axiosInstance.patch(`/admins/${adminId}/reject`, null);
};

export const deleteAdmin = (adminId) => {
  return axiosInstance.delete(`/admins/${adminId}`);
};

export const getAllOrgs = () => {
  return axiosInstance.get("/organizations");
};

export const registerOrg = (formData) => {
  return axiosInstance.post("/organizations", formData);
};

export const registerAdmin = (formData) => {
  return axiosInstance.post("/admins/register", formData);
};

export const suspendOrg = (orgId) => {
  return axiosInstance.put(`/organizations/${orgId}/suspend`, null);
};

export const activateOrg = (orgId) => {
  return axiosInstance.put(`/organizations/${orgId}/activate`, null);
};

export const deleteOrg = (orgId) => {
  return axiosInstance.delete(`/organizations/${orgId}/force-delete`);
};

export const getRecentActivities = (page = 0, size = 20) => {
  return axiosInstance.get("/activity-logs/recent", {
    params: { page, size }
  });
};

export const getTotalOrganizations = () => {
  return axiosInstance.get("/organizations/count");
};

export const pendingRequests = () => {
  return axiosInstance.get("/admins/pending");
};

export const pendingCount = () => {
  return axiosInstance.get("/admins/pending/count");
};
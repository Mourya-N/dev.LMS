import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext";

const OrgContext = createContext({
  orgLogo: null,
  orgName: null,
  updateLogoByUrl: async () => {},
  uploadLogoFile: async () => {},
  removeLogo: async () => {},
  loading: false,
});

const API_BASE = "http://localhost:8080/api/organizations";

export const OrgProvider = ({ children }) => {
  const { auth, studentAuth } = useAuth();
  const [orgLogo, setOrgLogo] = useState(null);
  const [orgName, setOrgName] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch logo for the current org (public endpoint — no auth needed)
  const fetchLogo = useCallback(async (orgId) => {
    if (!orgId) return;
    try {
      const res = await axios.get(`${API_BASE}/${orgId}/logo`);
      setOrgLogo(res.data.logoUrl || null);
      if (res.data.name) {
        setOrgName(res.data.name);
      }
    } catch (err) {
      console.error("Failed to fetch org logo:", err);
      setOrgLogo(null);
    }
  }, []);

  // When auth changes (login/logout), load or clear the logo
  useEffect(() => {
    const orgId = auth?.organizationId || studentAuth?.organizationId;
    const name = auth?.organizationName || null;
    if (orgId) {
      if (name) {
        setOrgName(name);
      }
      fetchLogo(orgId);
    } else {
      setOrgLogo(null);
      setOrgName(null);
    }
  }, [auth?.organizationId, auth?.organizationName, studentAuth?.organizationId, fetchLogo]);

  // Set logo by URL — needs auth
  const updateLogoByUrl = async (logoUrl) => {
    if (!auth?.organizationId || !auth?.token) throw new Error("Not authenticated");
    setLoading(true);
    try {
      const res = await axios.put(
        `${API_BASE}/${auth.organizationId}/logo/url`,
        { logoUrl },
        { headers: { Authorization: `Bearer ${auth.token}` } }
      );
      setOrgLogo(res.data.logoUrl || null);
      return res.data;
    } finally {
      setLoading(false);
    }
  };

  // Upload logo file — needs auth (stored in Cloudinary)
  const uploadLogoFile = async (file) => {
    if (!auth?.organizationId || !auth?.token) throw new Error("Not authenticated");
    setLoading(true);
    try {
      // 1. Get Cloudinary signature from storage-service
      const sigRes = await axios.post(
        `http://localhost:8080/api/storage/cloudinary/signature`,
        null,
        {
          params: { resourceType: "image" },
          headers: { Authorization: `Bearer ${auth.token}` }
        }
      );
      const signatureData = sigRes.data;

      // 2. Upload directly to Cloudinary
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);
      uploadFormData.append("api_key", signatureData.apiKey);
      uploadFormData.append("timestamp", signatureData.timestamp);
      uploadFormData.append("signature", signatureData.signature);
      uploadFormData.append("folder", signatureData.folder);

      const uploadRes = await fetch(signatureData.uploadUrl, {
        method: "POST",
        body: uploadFormData,
      });

      if (!uploadRes.ok) {
        const errJson = await uploadRes.json().catch(() => ({}));
        throw new Error(errJson.error?.message || `Cloudinary upload failed with status ${uploadRes.status}`);
      }

      const uploadData = await uploadRes.json();
      const secureUrl = uploadData.secure_url;

      // 3. Complete the upload metadata on storage-service
      await axios.post(
        `http://localhost:8080/api/storage/cloudinary/complete`,
        {
          fileName: file.name,
          publicId: uploadData.public_id,
          secureUrl: secureUrl,
          mediaType: "IMAGE",
          fileSize: file.size
        },
        { headers: { Authorization: `Bearer ${auth.token}` } }
      );

      // 4. Update the organization logo URL in admin-service
      const res = await axios.put(
        `${API_BASE}/${auth.organizationId}/logo/url`,
        { logoUrl: secureUrl },
        { headers: { Authorization: `Bearer ${auth.token}` } }
      );
      
      setOrgLogo(res.data.logoUrl || null);
      return res.data;
    } finally {
      setLoading(false);
    }
  };

  // Remove logo — set to empty
  const removeLogo = async () => {
    return updateLogoByUrl("");
  };

  return (
    <OrgContext.Provider value={{ orgLogo, orgName, updateLogoByUrl, uploadLogoFile, removeLogo, loading }}>
      {children}
    </OrgContext.Provider>
  );
};

export const useOrg = () => useContext(OrgContext);
export default OrgContext;

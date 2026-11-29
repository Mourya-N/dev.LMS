import React, { useEffect, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { toast } from "react-toastify";
import {
  HardDrive,
  Video,
  Image as ImageIcon,
  FileText,
  Search,
  X,
  Database,
  Info,
  Server,
  ChevronRight
} from "lucide-react";

function SuperAdminStorage() {
  const [stats, setStats] = useState(null);
  const [cloudinaryUsage, setCloudinaryUsage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  
  // Modal states for breakdown
  const [breakdown, setBreakdown] = useState({
    videos: { size: 0, count: 0 },
    images: { size: 0, count: 0 },
    raw: { size: 0, count: 0 },
  });
  const [limitInput, setLimitInput] = useState("");

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [statsRes, cloudinaryRes] = await Promise.allSettled([
        axiosInstance.get("/storage/stats"),
        axiosInstance.get("/storage/cloudinary/usage")
      ]);
      
      if (statsRes.status === "fulfilled") {
        setStats(statsRes.value.data);
      } else {
        console.error("Failed to fetch storage stats:", statsRes.reason);
        toast.error("Failed to load storage statistics.");
      }
      
      if (cloudinaryRes.status === "fulfilled") {
        setCloudinaryUsage(cloudinaryRes.value.data);
      } else {
        console.error("Failed to fetch Cloudinary usage:", cloudinaryRes.reason);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0 || !bytes) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  const handleCardClick = async (org) => {
    setSelectedOrg(org);
    setLimitInput((org.allocatedSize / (1024 * 1024 * 1024)).toFixed(2));
    setModalLoading(true);
    try {
      // Parallel fetch for videos, images, raw files
      const [videosRes, imagesRes, rawRes] = await Promise.all([
        axiosInstance.get(`/storage/org/${org.organizationId}/videos`),
        axiosInstance.get(`/storage/org/${org.organizationId}/images`),
        axiosInstance.get(`/storage/org/${org.organizationId}/raw`),
      ]);

      const videos = videosRes.data || [];
      const images = imagesRes.data || [];
      const raw = rawRes.data || [];

      const videoSize = videos.reduce((acc, curr) => acc + (curr.fileSize || 0), 0);
      const imageSize = images.reduce((acc, curr) => acc + (curr.fileSize || 0), 0);
      const rawSize = raw.reduce((acc, curr) => acc + (curr.fileSize || 0), 0);

      setBreakdown({
        videos: { size: videoSize, count: videos.length },
        images: { size: imageSize, count: images.length },
        raw: { size: rawSize, count: raw.length },
      });
    } catch (error) {
      console.error("Failed to fetch organization storage breakdown:", error);
      toast.error("Failed to fetch storage breakdown details.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateLimit = async () => {
    if (!limitInput || isNaN(limitInput) || parseFloat(limitInput) <= 0) {
      toast.warning("Please enter a valid positive number for storage limit.");
      return;
    }

    const limitInBytes = Math.round(parseFloat(limitInput) * 1024 * 1024 * 1024);
    
    // Calculate total allocated excluding current organization
    const totalAllocatedOthers = stats?.organizations
      ?.filter((org) => org.organizationId !== selectedOrg.organizationId)
      ?.reduce((acc, org) => acc + (org.allocatedSize || 0), 0) || 0;

    if (totalAllocatedOthers + limitInBytes > totalLimit) {
      toast.error(
        `Cannot update storage limit. The total allocated storage across all organizations (${formatBytes(
          totalAllocatedOthers + limitInBytes
        )}) would exceed the Cloudinary plan limit of ${formatBytes(totalLimit)}.`
      );
      return;
    }

    try {
      await axiosInstance.put(`/storage/org/${selectedOrg.organizationId}/limit`, null, {
        params: { limit: limitInBytes },
      });

      toast.success("Storage limit updated successfully!");
      
      // Update selectedOrg locally so the Modal UI updates
      setSelectedOrg((prev) => ({
        ...prev,
        allocatedSize: limitInBytes,
      }));

      // Refresh global stats list
      fetchStats();
    } catch (error) {
      console.error("Failed to update storage limit:", error);
      const serverMessage = error.response?.data?.error || error.response?.data?.message;
      toast.error(serverMessage || "Failed to update storage limit.");
    }
  };

  const filteredOrgs = stats?.organizations?.filter((org) =>
    org.organizationName.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const totalConsumed = cloudinaryUsage?.storage?.usage || stats?.totalConsumed || 0;
  const totalLimit = cloudinaryUsage?.storage?.limit || (cloudinaryUsage?.credits?.limit ? cloudinaryUsage.credits.limit * 1024 * 1024 * 1024 : (stats?.totalLimit || 107374182400));
  const globalProgress = totalLimit > 0 ? (totalConsumed / totalLimit) * 100 : 0;

  const totalAllocated = stats?.organizations?.reduce((acc, org) => acc + (org.allocatedSize || 0), 0) || 0;
  const allocatedProgress = totalLimit > 0 ? (totalAllocated / totalLimit) * 100 : 0;

  return (
    <div className="mx-auto w-full px-8 py-12 space-y-12 min-h-screen font-inter">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight flex items-center gap-3">
            <HardDrive className="w-8 h-8 text-primary" />
            Website Storage Management
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Global Cloudinary allocation, organization storage thresholds, and consumption analytics.
          </p>
        </div>
        <button
          onClick={fetchStats}
          className="brand-btn-secondary px-4 py-2 text-xs"
        >
          Refresh Data
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          {/* Global usage Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 brand-card p-8 bg-gradient-to-br from-white via-white to-[#F6F1FF] flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <Server className="w-5 h-5 text-primary" />
                    Total Website Cloud Storage
                  </h2>
                  <span className="text-xs font-semibold px-2.5 py-1 bg-[#F1E9FF] text-[var(--primary)] rounded-full">
                    {globalProgress.toFixed(2)}% Used
                  </span>
                </div>
                
                <div className="w-full bg-gray-200/60 rounded-full h-3 mb-4 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-primary to-[var(--primary)] h-3 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(globalProgress, 100)}%` }}
                  ></div>
                </div>

                <div className="flex justify-between text-sm text-gray-600 mt-2">
                  <div>
                    <span className="text-xs text-gray-400 block">CONSUMED</span>
                    <span className="font-bold text-gray-800 text-base">{formatBytes(totalConsumed)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-gray-400 block">TOTAL LIMIT</span>
                    <span className="font-bold text-gray-800 text-base">{formatBytes(totalLimit)}</span>
                  </div>
                </div>

                {/* Total Allocated to Organizations Progress */}
                <div className="mt-6 pt-6 border-t border-gray-100/85">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5 uppercase tracking-wider">
                      <Database className="w-3.5 h-3.5 text-primary" />
                      Total Allocated to Organizations
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-1 bg-[#F1E9FF] text-[var(--primary)] rounded-full">
                      {allocatedProgress.toFixed(2)}% Allocated
                    </span>
                  </div>
                  <div className="w-full bg-gray-200/60 rounded-full h-2.5 mb-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-violet-400 to-violet-600 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(allocatedProgress, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>{formatBytes(totalAllocated)} Assigned</span>
                    <span>{formatBytes(totalLimit)} Capacity Limit</span>
                  </div>
                </div>

                {/* Dynamic Media Breakdown */}
                <div className="mt-6 pt-6 border-t border-gray-100/85 grid grid-cols-3 gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Videos</span>
                      <span className="font-bold text-gray-700 text-xs">{formatBytes(stats?.totalVideoSize || 0)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Images</span>
                      <span className="font-bold text-gray-700 text-xs">{formatBytes(stats?.totalImageSize || 0)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">Documents</span>
                      <span className="font-bold text-gray-700 text-xs">{formatBytes(stats?.totalRawSize || 0)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="brand-card p-8 flex flex-col justify-between bg-primary/5/20 border border-primary/10">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-gray-800 text-sm">Cloud Limits Notice</h3>
                  <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                    This control panel handles Cloudinary configurations. Storage allocated to each organization will limit their maximum asset size submissions.
                  </p>
                </div>
              </div>
              <div className="text-xs text-gray-400 mt-4 border-t border-gray-100 pt-3">
                System default storage limit is 10 GB per organization.
              </div>
            </div>
          </div>

          {/* Cloudinary usage stats */}
          {cloudinaryUsage && (() => {
            const creditsLimitGb = cloudinaryUsage.credits?.limit || 25;
            const fallbackLimitBytes = creditsLimitGb * 1024 * 1024 * 1024;
            
            const storageLimit = cloudinaryUsage.storage?.limit || fallbackLimitBytes;
            const storageUsedPercent = cloudinaryUsage.storage?.limit > 0 
              ? cloudinaryUsage.storage.used_percent 
              : (cloudinaryUsage.storage?.usage / storageLimit) * 100;

            const bandwidthLimit = cloudinaryUsage.bandwidth?.limit || fallbackLimitBytes;
            const bandwidthUsedPercent = cloudinaryUsage.bandwidth?.limit > 0 
              ? cloudinaryUsage.bandwidth.used_percent 
              : (cloudinaryUsage.bandwidth?.usage / bandwidthLimit) * 100;

            return (
              <div className="brand-card p-8 bg-gradient-to-br from-white to-[#F0FAFF] border border-sky-100 border-l-4 border-l-sky-500">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <Database className="w-5 h-5 text-sky-500" />
                    Cloudinary Provider Account Stats ({cloudinaryUsage.plan})
                  </h2>
                  <span className="text-xs font-semibold px-2.5 py-1 bg-sky-50 text-sky-700 rounded-full border border-sky-100">
                    Active Subscription
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Cloudinary Storage */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-gray-600">
                      <span>Cloudinary Storage</span>
                      <span>
                        {formatBytes(cloudinaryUsage.storage?.usage)} / {formatBytes(storageLimit)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200/60 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-sky-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(storageUsedPercent || 0, 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1 block">
                      {(storageUsedPercent || 0).toFixed(3)}% of storage limit consumed
                    </span>
                  </div>

                  {/* Cloudinary Credits */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-gray-600">
                      <span>Cloudinary Credits</span>
                      <span>
                        {(cloudinaryUsage.credits?.usage || 0).toFixed(2)} / {(cloudinaryUsage.credits?.limit || 0).toFixed(1)} Credits
                      </span>
                    </div>
                    <div className="w-full bg-gray-200/60 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-amber-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(cloudinaryUsage.credits?.used_percent || 0, 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1 block">
                      {(cloudinaryUsage.credits?.used_percent || 0).toFixed(2)}% of credits consumed
                    </span>
                  </div>

                  {/* Cloudinary Bandwidth */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-gray-600">
                      <span>Cloudinary Bandwidth</span>
                      <span>
                        {formatBytes(cloudinaryUsage.bandwidth?.usage)} / {formatBytes(bandwidthLimit)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200/60 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(bandwidthUsedPercent || 0, 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1 block">
                      {(bandwidthUsedPercent || 0).toFixed(3)}% of bandwidth limit consumed
                    </span>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Search bar */}
          <div className="flex flex-col sm:flex-row items-center gap-4 border-b border-gray-100 pb-6">
            <h2 className="text-lg font-bold text-gray-800 shrink-0">Organizations Storage Limits</h2>
            <div className="relative w-full sm:max-w-md ml-auto">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                <Search className="h-4 w-4 text-gray-400" />
              </span>
              <input
                type="text"
                placeholder="Search organizations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="brand-input pl-9 w-full"
              />
            </div>
          </div>

          {/* Org list grid */}
          {filteredOrgs.length === 0 ? (
            <div className="brand-card text-center text-gray-500 py-16">
              No organizations found matching search criteria.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredOrgs.map((org, idx) => {
                const orgProgress = org.allocatedSize > 0 ? (org.consumedSize / org.allocatedSize) * 100 : 0;
                return (
                  <div
                    key={idx}
                    onClick={() => handleCardClick(org)}
                    className="brand-card brand-card-hover p-6 flex flex-col justify-between cursor-pointer border-l-4 border-l-[#9D5CFF]"
                  >
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="text-base font-bold text-gray-800 line-clamp-1">
                          {org.organizationName}
                        </h3>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>

                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-xs text-gray-500 mb-1">
                            <span>Usage</span>
                            <span className="font-semibold text-gray-700">
                              {orgProgress.toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200/50 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-primary h-2 rounded-full transition-all"
                              style={{ width: `${Math.min(orgProgress, 100)}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs pt-2">
                          <div>
                            <span className="text-gray-400 block font-medium">Consumed</span>
                            <span className="font-semibold text-gray-700">
                              {formatBytes(org.consumedSize)}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-400 block font-medium">Allocated</span>
                            <span className="font-semibold text-gray-700">
                              {formatBytes(org.allocatedSize)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Detail & Config Modal */}
      {selectedOrg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-lg text-gray-900">
                  {selectedOrg.organizationName}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">Storage Statistics & Allocations</p>
              </div>
              <button
                onClick={() => setSelectedOrg(null)}
                className="p-1 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 flex-grow">
              {modalLoading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                </div>
              ) : (
                <>
                  {/* Breakdown Stats */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                      Media Consumption Breakdown
                    </h4>
                    <div className="grid grid-cols-3 gap-3">
                      {/* Video */}
                      <div className="bg-primary/5/30 border border-primary/10 rounded-xl p-3 flex flex-col justify-between">
                        <div className="flex items-center gap-1.5 text-xs text-primary font-bold">
                          <Video className="w-3.5 h-3.5" />
                          Videos
                        </div>
                        <div className="mt-2">
                          <span className="block text-sm font-bold text-gray-800">
                            {formatBytes(breakdown.videos.size)}
                          </span>
                          <span className="text-[10px] text-gray-400 block mt-0.5">
                            {breakdown.videos.count} files
                          </span>
                        </div>
                      </div>

                      {/* Image */}
                      <div className="bg-emerald-50/30 border border-emerald-100 rounded-xl p-3 flex flex-col justify-between">
                        <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold">
                          <ImageIcon className="w-3.5 h-3.5" />
                          Images
                        </div>
                        <div className="mt-2">
                          <span className="block text-sm font-bold text-gray-800">
                            {formatBytes(breakdown.images.size)}
                          </span>
                          <span className="text-[10px] text-gray-400 block mt-0.5">
                            {breakdown.images.count} files
                          </span>
                        </div>
                      </div>

                      {/* Raw Documents */}
                      <div className="bg-amber-50/30 border border-amber-100 rounded-xl p-3 flex flex-col justify-between">
                        <div className="flex items-center gap-1.5 text-xs text-amber-700 font-bold">
                          <FileText className="w-3.5 h-3.5" />
                          Documents
                        </div>
                        <div className="mt-2">
                          <span className="block text-sm font-bold text-gray-800">
                            {formatBytes(breakdown.raw.size)}
                          </span>
                          <span className="text-[10px] text-gray-400 block mt-0.5">
                            {breakdown.raw.count} files
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Summary bar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-gray-500 font-medium">
                      <span>Total Consumed</span>
                      <span>
                        {formatBytes(selectedOrg.consumedSize)} / {formatBytes(selectedOrg.allocatedSize)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200/50 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-primary to-[var(--primary)] h-2.5 rounded-full"
                        style={{
                          width: `${Math.min(
                            selectedOrg.allocatedSize > 0
                              ? (selectedOrg.consumedSize / selectedOrg.allocatedSize) * 100
                              : 0,
                            100
                          )}%`,
                        }}
                      ></div>
                    </div>
                  </div>

                  {/* Input limit form */}
                  <div className="bg-gray-50/80 border border-gray-100 rounded-xl p-4 space-y-3">
                    <label className="block text-xs font-bold text-gray-600">
                      Assign Storage Limit (in GB)
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-grow">
                        <input
                          type="number"
                          step="0.01"
                          placeholder="e.g. 10"
                          value={limitInput}
                          onChange={(e) => setLimitInput(e.target.value)}
                          className="brand-input pr-10"
                        />
                        <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-xs text-gray-400 font-bold">
                          GB
                        </span>
                      </div>
                      <button
                        onClick={handleUpdateLimit}
                        className="brand-btn-primary px-5 py-2.5 text-xs whitespace-nowrap"
                      >
                        Update Limit
                      </button>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1 flex items-start gap-1">
                      <Database className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                      Assigning limits determines total storage space available for the organization in Cloudinary. Default is 10 GB.
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setSelectedOrg(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-50 transition"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SuperAdminStorage;

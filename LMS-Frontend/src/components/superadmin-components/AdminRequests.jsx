import React, { useEffect, useState } from "react";
import AdminRequestCard from "./AdminRequestCard";
import { getAllAdmins } from "../../services/AdminService";

function AdminRequests() {
  const [adminRequests, setAdminRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    getAdminRequests();
  }, []);

  const getAdminRequests = () => {
    getAllAdmins()
      .then((response) => {
        setAdminRequests(response.data);
      })
      .catch((error) => {
        console.error("Failed to fetch admin requests:", error);
      });
  };

  // Filter by name or email
  const filteredRequests = adminRequests.filter(
    (admin) =>
      admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      admin.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      admin.organizationName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-[1440px] mx-auto p-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Admin Requests</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Review, approve, or reject pending registration requests from organization administrators.
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="mb-8">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="brand-input w-full sm:w-96"
        />
      </div>

      {filteredRequests.length === 0 ? (
        <div className="brand-card text-center text-gray-500 py-16">
          No admin requests found.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRequests.map((item) => (
            <AdminRequestCard
              key={item.id}
              id={item.id}
              name={item.name}
              email={item.email}
              organization={item.organizationName}
              phone={item.phoneNumber}
              approved={item.approved}
              onActionComplete={getAdminRequests}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminRequests;

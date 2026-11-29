import React, { useEffect, useState } from "react";
import {
  activateOrg,
  deleteOrg,
  getAllOrgs,
  suspendOrg,
} from "../../services/AdminService";
import { Link } from "react-router-dom";
//import { activateOrg } from "../../services/AdminService";

function Orgs() {
  const [organizations, setOrganizations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    getOrganizations();
  }, []);

  const getOrganizations = () => {
    getAllOrgs()
      .then((response) => {
        setOrganizations(response.data);
      })
      .catch((error) => {
        console.error(error);
      });
  };

  const handleActivate = async (orgId) => {
    try {
      await activateOrg(orgId);
      getOrganizations();
    } catch (error) {
      console.error("Activation failed", error);
    }
  };

  const handleDeactivate = async (orgId) => {
    try {
      await suspendOrg(orgId);
      getOrganizations();
    } catch (error) {
      console.error("Deactivation failed", error);
    }
  };

  const handleDelete = async (orgId) => {
    try {
      await deleteOrg(orgId);
      getOrganizations();
    } catch (error) {
      console.error("Deletion failed", error);
    }
  };

  const filteredOrgs = organizations.filter(
    (org) =>
      org.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      org.domain.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Organizations</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            System overview and active client management panel.
          </p>
        </div>

        <Link to="/superadmin/organizations/addorg">
          <button className="brand-btn-primary px-5 py-2.5">
            + Add Organization
          </button>
        </Link>
      </div>

      {/* Search Input */}
      <div className="mb-8">
        <input
          type="text"
          placeholder="Search by name or domain..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="brand-input w-full sm:w-96"
        />
      </div>

      {filteredOrgs.length === 0 ? (
        <div className="brand-card text-center text-gray-500 py-16">
          No organizations found.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOrgs.map((org, index) => (
            <div
              key={index}
              className="brand-card brand-card-hover p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start mb-4 gap-2">
                  <h2 className="text-lg font-bold text-gray-800 line-clamp-1">
                    {org.name}
                  </h2>
                  <Link to={`/superadmin/organizations/addadmin/${org.id}`} className="shrink-0">
                    <button className="brand-btn-primary px-3 py-1.5 text-xs font-semibold">
                      Add Admin
                    </button>
                  </Link>
                </div>
                
                <div className="space-y-2 text-sm text-gray-600 mb-6">
                  <p className="flex justify-between">
                    <span className="font-medium text-gray-400">Domain:</span> 
                    <span className="font-semibold text-gray-700">{org.domain}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="font-medium text-gray-400">License:</span> 
                    <span className="font-semibold text-gray-700">{org.licenseType}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="font-medium text-gray-400">Max Admins:</span> 
                    <span className="font-semibold text-gray-700">{org.maxAdmins}</span>
                  </p>
                  <p className="flex justify-between">
                    <span className="font-medium text-gray-400">Max Students:</span> 
                    <span className="font-semibold text-gray-700">{org.maxStudents}</span>
                  </p>
                  <p className="flex justify-between items-center">
                    <span className="font-medium text-gray-400">Status:</span>
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-xxs font-bold shadow-sm ${
                        org.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                          : "bg-red-50 text-red-700 border border-red-100"
                      }`}
                    >
                      {org.isActive ? "Active" : "Inactive"}
                    </span>
                  </p>
                  <p className="text-xxs text-gray-400 pt-2 border-t border-gray-100/50">
                    Created: {new Date(org.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-gray-100/50 flex flex-wrap gap-2">
                <button
                  onClick={() => handleActivate(org.id)}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-emerald-200 text-emerald-600 hover:bg-emerald-50 transition-all cursor-pointer"
                >
                  Activate
                </button>
                <button
                  onClick={() => handleDeactivate(org.id)}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-amber-200 text-amber-600 hover:bg-amber-50 transition-all cursor-pointer"
                >
                  Deactivate
                </button>
                <button
                  onClick={() => handleDelete(org.id)}
                  className="px-3.5 py-1.5 text-xs font-semibold rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-all cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Orgs;

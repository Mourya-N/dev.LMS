import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
//import { registerAdmin } from "../services/AdminService";
import { toast } from "react-toastify";
import { registerAdmin } from "../../services/AdminService";
import { Eye, EyeOff } from "lucide-react";

function AdminReg() {
  const { orgId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phoneNumber: "",
    role: "ORG_ADMIN",
    organizationId: orgId,
  });
  
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await registerAdmin(formData);
      console.log(response.data);
      toast.success("Admin registration successful");
      setFormData({
        name: "",
        email: "",
        password: "",
        phoneNumber: "",
        role: "ORG_ADMIN",
        organizationId: orgId,
      });
    } catch (err) {
      toast.error("Admin registration failed");
    }
  };

  return (
    <div className="flex items-center justify-center py-12 px-4">
      <div className="brand-card p-8 w-full max-w-lg">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">Admin Registration</h2>
          <button
            onClick={() => navigate("/superadmin/organizations")}
            className="brand-btn-secondary px-3.5 py-1.5 text-xs font-semibold"
          >
            Go Back
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="brand-input"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="brand-input"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="brand-input pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer flex items-center"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">Phone Number</label>
            <input
              type="tel"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              required
              className="brand-input"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">Organization ID</label>
            <input
              type="text"
              name="organizationId"
              value={formData.organizationId}
              onChange={handleChange}
              required
              className="brand-input bg-gray-50/50 cursor-not-allowed"
              readOnly
            />
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="brand-btn-primary w-full py-3 text-sm font-bold shadow-md"
            >
              Register Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminReg;

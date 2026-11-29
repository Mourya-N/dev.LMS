import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  addInstructor,
  deleteInstructor,
  getInstructors,
  updateInstructor,
} from "../../services/OrgAdminService";
import { toast } from "react-toastify";
import { UserPlus, Edit, Trash2, X, Plus } from "lucide-react";

function CourseInstructors() {
  const [newInstructor, setNewInstructor] = useState({
    name: "",
    bio: "",
    profileImageUrl: "",
  });
  const [instructors, setInstructors] = useState([]);
  const [editInstructorIndex, setEditInstructorIndex] = useState(null);
  const [showAddInstructor, setShowAddInstructor] = useState(false);

  const { cId } = useParams();

  const fetchInstructors = async () => {
    try {
      const response = await getInstructors(cId);
      setInstructors(response.data || []);
    } catch (error) {
      console.error("Error fetching instructors:", error);
    }
  };

  useEffect(() => {
    fetchInstructors();
  }, [cId]);

  const handleInstructorSubmit = async (e) => {
    e.preventDefault();
    if (
      !newInstructor.name ||
      !newInstructor.bio ||
      !newInstructor.profileImageUrl
    ) {
      toast.warning("Please fill all fields");
      return;
    }

    try {
      if (editInstructorIndex !== null) {
        const instructorToUpdate = instructors[editInstructorIndex];
        const instructorId = instructorToUpdate.id;

        await updateInstructor(cId, instructorId, newInstructor);
        toast.success("Instructor updated successfully");
      } else {
        await addInstructor(cId, newInstructor);
        toast.success("Instructor added successfully");
      }

      setNewInstructor({ name: "", bio: "", profileImageUrl: "" });
      setShowAddInstructor(false);
      setEditInstructorIndex(null);
      fetchInstructors();
    } catch (error) {
      console.error("Error saving instructor:", error);
      toast.error("Failed to save instructor");
    }
  };

  const handleRemoveInstructor = async (instructorId) => {
    try {
      await deleteInstructor(cId, instructorId);
      fetchInstructors();
      toast.success("Instructor removed successfully");
    } catch (error) {
      console.error("Error removing instructor:", error);
      toast.error("Failed to remove instructor");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <span className="w-1.5 h-5 bg-primary/90 rounded-full" />
          Instructors
        </h3>
        
        {!showAddInstructor && (
          <button
            onClick={() => {
              setShowAddInstructor(true);
              setEditInstructorIndex(null);
              setNewInstructor({ name: "", bio: "", profileImageUrl: "" });
            }}
            className="flex items-center gap-1 text-xs font-bold text-primary hover:text-primary transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New
          </button>
        )}
      </div>

      {/* Existing Instructors */}
      {instructors.length > 0 ? (
        <div className="space-y-4">
          {instructors.map((instructor, idx) => (
            <div
              key={idx}
              className="flex gap-4 p-4 border border-slate-100 rounded-2xl bg-slate-50/50 hover:bg-slate-50 transition"
            >
              <img
                src={instructor.profileImageUrl}
                alt={instructor.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-gray-800 truncate">
                  {instructor.name}
                </h4>
                <p className="text-xs text-slate-500 line-clamp-2 mt-0.5 leading-relaxed font-medium">
                  {instructor.bio}
                </p>
                <div className="flex gap-3 mt-2.5">
                  <button
                    onClick={() => {
                      setEditInstructorIndex(idx);
                      setNewInstructor(instructor);
                      setShowAddInstructor(true);
                    }}
                    className="flex items-center gap-1 text-xxs font-bold text-slate-500 hover:text-primary transition cursor-pointer"
                  >
                    <Edit className="w-3 h-3" /> Update
                  </button>
                  <button
                    onClick={() => handleRemoveInstructor(instructor.id)}
                    className="flex items-center gap-1 text-xxs font-bold text-red-500 hover:text-red-700 transition cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-400">No instructors assigned yet.</p>
      )}

      {/* Add / Update Instructor Form Modal */}
      {showAddInstructor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 p-4 transition-all duration-300">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl relative border border-gray-100 space-y-6">
            <button
              onClick={() => {
                setShowAddInstructor(false);
                setEditInstructorIndex(null);
                setNewInstructor({ name: "", bio: "", profileImageUrl: "" });
              }}
              className="absolute top-4 right-4 cursor-pointer text-gray-400 hover:text-red-500 font-bold p-1 bg-gray-50 hover:bg-gray-100 rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mx-auto w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center text-primary">
              <UserPlus className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h2 className="text-xl font-bold text-gray-800">
                {editInstructorIndex !== null ? "Update Instructor" : "Add Instructor"}
              </h2>
              <p className="text-xs text-gray-500">Provide name, bio, and image URL details.</p>
            </div>

            <form onSubmit={handleInstructorSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Name</label>
                <input
                  type="text"
                  name="name"
                  value={newInstructor.name}
                  onChange={(e) =>
                    setNewInstructor((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  className="brand-input w-full"
                  placeholder="Instructor name"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Bio</label>
                <textarea
                  name="bio"
                  rows={3}
                  value={newInstructor.bio}
                  onChange={(e) =>
                    setNewInstructor((prev) => ({
                      ...prev,
                      bio: e.target.value,
                    }))
                  }
                  className="brand-input w-full"
                  placeholder="Short bio description..."
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Profile Image URL</label>
                <input
                  type="url"
                  name="profileImageUrl"
                  value={newInstructor.profileImageUrl}
                  onChange={(e) =>
                    setNewInstructor((prev) => ({
                      ...prev,
                      profileImageUrl: e.target.value,
                    }))
                  }
                  className="brand-input w-full font-mono text-xs"
                  placeholder="https://example.com/image.jpg"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddInstructor(false);
                    setEditInstructorIndex(null);
                    setNewInstructor({
                      name: "",
                      bio: "",
                      profileImageUrl: "",
                    });
                  }}
                  className="brand-btn-secondary flex-1 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="brand-btn-primary flex-1 py-2 text-xs"
                >
                  {editInstructorIndex !== null ? "Update" : "Add Instructor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseInstructors;

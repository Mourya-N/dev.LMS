import React, { useEffect, useState } from "react";
import {
  addOutcome,
  deleteOutcome,
  getOutcomes,
  updateOutcome,
} from "../../services/OrgAdminService";
import { toast } from "react-toastify";
import { useParams } from "react-router-dom";
import { CheckCircle2, Edit, Trash2, Plus, X } from "lucide-react";

function CourseOutcomes() {
  const { cId } = useParams();

  const [newOutcome, setNewOutcome] = useState({
    description: "",
    sequenceNumber: 0,
  });
  const [outcomes, setOutcomes] = useState([]);
  const [editOutcomeIndex, setEditOutcomeIndex] = useState(null);
  const [showAddOutcome, setShowAddOutcome] = useState(false);

  const fetchOutcomes = async () => {
    try {
      const response = await getOutcomes(cId);
      setOutcomes(response.data || []);
    } catch (error) {
      console.error("Error fetching outcomes:", error);
      toast.error("Failed to fetch outcomes");
    }
  };

  useEffect(() => {
    fetchOutcomes();
  }, [cId]);

  const handleOutcomeSubmit = async (e) => {
    e.preventDefault();

    if (!newOutcome.description || newOutcome.sequenceNumber <= 0) {
      toast.warning("Please fill all fields");
      return;
    }

    try {
      if (editOutcomeIndex !== null) {
        const outcomeToUpdate = outcomes[editOutcomeIndex];
        await updateOutcome(cId, outcomeToUpdate.id, newOutcome);
        toast.success("Outcome updated successfully");
      } else {
        await addOutcome(cId, newOutcome);
        toast.success("Outcome added successfully");
      }

      setNewOutcome({ description: "", sequenceNumber: 0 });
      setShowAddOutcome(false);
      setEditOutcomeIndex(null);
      fetchOutcomes();
    } catch (error) {
      console.error("Error saving outcome:", error);
      toast.error("Failed to save outcome");
    }
  };

  const handleDeleteOutcome = async (outcomeId) => {
    try {
      await deleteOutcome(outcomeId);
      toast.success("Outcome deleted successfully");
      fetchOutcomes();
    } catch (error) {
      toast.error("Failed to delete outcome");
      console.error("Delete outcome error:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <span className="w-1.5 h-5 bg-primary/90 rounded-full" />
          Course Learning Outcomes
        </h3>
        
        {!showAddOutcome && (
          <button
            onClick={() => {
              let nextSeq = 1;
              if (outcomes && outcomes.length > 0) {
                const existingNumbers = outcomes
                  .map((o) => o.sequenceNumber)
                  .sort((a, b) => a - b);
                for (let i = 0; i < existingNumbers.length; i++) {
                  if (existingNumbers[i] !== i + 1) {
                    nextSeq = i + 1;
                    break;
                  }
                  nextSeq = existingNumbers.length + 1;
                }
              }

              setShowAddOutcome(true);
              setEditOutcomeIndex(null);
              setNewOutcome({
                description: "",
                sequenceNumber: nextSeq,
              });
            }}
            className="flex items-center gap-1 text-xs font-bold text-primary hover:text-primary transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Outcome
          </button>
        )}
      </div>

      {/* Existing Outcomes */}
      {outcomes && outcomes.length > 0 ? (
        <div className="space-y-4">
          {[...outcomes]
            .sort((a, b) => a.sequenceNumber - b.sequenceNumber)
            .map((outcome) => (
              <div
                key={outcome.id}
                className="flex items-start justify-between gap-4 p-4.5 bg-slate-50/50 hover:bg-slate-50 rounded-2xl border border-slate-100/60 transition"
              >
                <div className="flex gap-3 min-w-0">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-700 leading-relaxed font-semibold">
                    {outcome.description}
                  </span>
                </div>
                
                <div className="flex items-center gap-3 shrink-0 ml-2">
                  <button
                    onClick={() => {
                      setEditOutcomeIndex(
                        outcomes.findIndex((o) => o.id === outcome.id)
                      );
                      setNewOutcome({
                        description: outcome.description,
                        sequenceNumber: outcome.sequenceNumber,
                      });
                      setShowAddOutcome(true);
                    }}
                    className="flex items-center gap-1 text-xxs font-bold text-slate-500 hover:text-primary transition cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      const ok = window.confirm("Delete this learning outcome?");
                      if (ok) handleDeleteOutcome(outcome.id);
                    }}
                    className="text-red-500 hover:text-red-700 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
        </div>
      ) : (
        <p className="text-xs text-gray-400 text-center py-6">No learning outcomes listed yet.</p>
      )}

      {/* Add Outcome Form Modal */}
      {showAddOutcome && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 p-4 transition-all duration-300">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl relative border border-gray-100 space-y-6">
            <button
              onClick={() => {
                setShowAddOutcome(false);
                setEditOutcomeIndex(null);
                setNewOutcome({ description: "", sequenceNumber: 0 });
              }}
              className="absolute top-4 right-4 cursor-pointer text-gray-400 hover:text-red-500 font-bold p-1 bg-gray-50 hover:bg-gray-100 rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mx-auto w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center text-primary">
              <CheckCircle2 className="w-6 h-6 text-violet-500" />
            </div>

            <div className="text-center space-y-1">
              <h2 className="text-xl font-bold text-gray-800">
                {editOutcomeIndex !== null ? "Update Outcome" : "Add Outcome"}
              </h2>
              <p className="text-xs text-gray-500">Provide what students will achieve in this course.</p>
            </div>

            <form onSubmit={handleOutcomeSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Outcome Description</label>
                <textarea
                  value={newOutcome.description}
                  onChange={(e) =>
                    setNewOutcome((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="brand-input w-full"
                  placeholder="Describe the course outcome..."
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Sequence Position</label>
                <input
                  type="number"
                  min="1"
                  value={newOutcome.sequenceNumber}
                  disabled
                  className="brand-input w-full bg-slate-50 text-slate-400 cursor-not-allowed border-slate-100"
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddOutcome(false);
                    setEditOutcomeIndex(null);
                    setNewOutcome({ description: "", sequenceNumber: 0 });
                  }}
                  className="brand-btn-secondary flex-1 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="brand-btn-primary flex-1 py-2 text-xs"
                >
                  {editOutcomeIndex !== null ? "Update" : "Add Outcome"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseOutcomes;

import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { Search, Plus, X, GripVertical, ChevronDown } from "lucide-react";
import { Breadcrumb } from "./Breadcrumb";
import { DIFFICULTY_STYLE } from "./types";
import { getAdminLab, createLab, updateLab } from "../../../services/coding-labs/labs";
import { getAdminProblems } from "../../../services/coding-labs/problems";

const BATCHES = [
  { id: "batch-001", name: "CS101 — Fall 2024 (batch-001)" },
  { id: "batch-002", name: "CS201 — Fall 2024 (batch-002)" },
  { id: "batch-003", name: "CS301 — Spring 2025 (batch-003)" },
];

export function LabEditorPage() {
  const navigate = useNavigate();
  const { labId } = useParams();
  const location = useLocation();
  const labName = location.state?.labName;

  const isNew = !labId;
  const [loading, setLoading] = useState(false);
  const [allProblems, setAllProblems] = useState([]);
  
  // Default deadline date: 7 days from now
  const defaultDateStr = () => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split("T")[0];
  };

  const [form, setForm] = useState({
    name: labName || "",
    description: "",
    batch: BATCHES[0].id,
    deadline: defaultDateStr(),
    time: "23:59",
  });
  const [search, setSearch] = useState("");
  const [added, setAdded] = useState([]);
  const [dragOver, setDragOver] = useState(null);
  const dragging = useRef(null);

  // Fetch all published problems
  useEffect(() => {
    const loadProblems = async () => {
      try {
        const res = await getAdminProblems({ status: "PUBLISHED", size: 1000 });
        const probs = res.data?.data?.content || [];
        setAllProblems(
          probs.map((p) => ({
            id: p.id,
            title: p.title,
            difficulty: p.difficulty.charAt(0) + p.difficulty.slice(1).toLowerCase(), // e.g. EASY -> Easy
          }))
        );
      } catch (err) {
        console.error("Failed to load published problems:", err);
      }
    };
    loadProblems();
  }, []);

  // Fetch lab details if editing
  useEffect(() => {
    if (!isNew) {
      const loadLabDetails = async () => {
        try {
          setLoading(true);
          const res = await getAdminLab(labId);
          const lab = res.data?.data;
          if (lab) {
            let deadlineDate = "";
            let deadlineTime = "23:59";
            if (lab.deadline) {
              const dt = new Date(lab.deadline);
              deadlineDate = dt.toISOString().split("T")[0];
              const hours = String(dt.getHours()).padStart(2, "0");
              const mins = String(dt.getMinutes()).padStart(2, "0");
              deadlineTime = `${hours}:${mins}`;
            }
            setForm({
              name: lab.name || "",
              description: lab.description || "",
              batch: lab.batchId || "batch-001",
              deadline: deadlineDate,
              time: deadlineTime,
            });

            // Map and sort problems by orderIndex
            const mappedProblems = (lab.problems || [])
              .sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0))
              .map((p, i) => ({
                id: p.problemId,
                title: p.title,
                difficulty: p.difficulty.charAt(0) + p.difficulty.slice(1).toLowerCase(),
                order: i + 1,
              }));
            setAdded(mappedProblems);
          }
        } catch (err) {
          console.error("Failed to load lab details:", err);
        } finally {
          setLoading(false);
        }
      };
      loadLabDetails();
    }
  }, [labId, isNew]);

  const available = allProblems.filter(
    (p) =>
      !added.find((a) => a.id === p.id) &&
      p.title.toLowerCase().includes(search.toLowerCase())
  );

  const addProblem = (p) => {
    setAdded((prev) => [...prev, { ...p, order: prev.length + 1 }]);
  };

  const removeProblem = (id) => {
    setAdded((prev) =>
      prev.filter((p) => p.id !== id).map((p, i) => ({ ...p, order: i + 1 }))
    );
  };

  const handleDragStart = (id) => {
    dragging.current = id;
  };

  const handleDrop = (targetId) => {
    if (!dragging.current || dragging.current === targetId) return;
    setAdded((prev) => {
      const fromIdx = prev.findIndex((p) => p.id === dragging.current);
      const toIdx = prev.findIndex((p) => p.id === targetId);
      const next = [...prev];
      const [item] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, item);
      return next.map((p, i) => ({ ...p, order: i + 1 }));
    });
    dragging.current = null;
    setDragOver(null);
  };

  const handleSave = async () => {
    if (!form.name || form.name.trim().length < 3) {
      toast.error("Lab name must be at least 3 characters.");
      return;
    }
    if (!form.deadline) {
      toast.error("Please select a deadline date.");
      return;
    }

    const combinedDeadline = new Date(`${form.deadline}T${form.time}:00`);
    if (combinedDeadline <= new Date()) {
      toast.error("Deadline must be in the future.");
      return;
    }

    const payload = {
      name: form.name,
      description: form.description,
      batchId: form.batch,
      deadline: combinedDeadline.toISOString().split(".")[0], // format: YYYY-MM-DDTHH:mm:ss
      problemIds: added.map((p) => p.id),
    };

    try {
      setLoading(true);
      if (isNew) {
        await createLab(payload);
        toast.success("Lab created successfully!");
      } else {
        await updateLab(labId, payload);
        toast.success("Lab updated successfully!");
      }
      navigate("/orgadmin/coding-lab/labs");
    } catch (err) {
      console.error("Failed to save lab:", err);
      toast.error(err.response?.data?.message || "Failed to save lab.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#8B5CF6] transition-colors";

  if (loading && isNew) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#F9FAFB]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8B5CF6]"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#F9FAFB]">
      {/* Header */}
      <div className="px-6 pt-4 pb-3 border-b border-gray-100 bg-white">
        <Breadcrumb
          crumbs={[
            { label: "Admin", onClick: () => navigate("/orgadmin/coding-lab") },
            { label: "Labs", onClick: () => navigate("/orgadmin/coding-lab/labs") },
            { label: isNew ? "New Lab" : labName || "Edit Lab" },
          ]}
        />

        <h1 className="text-xl font-bold text-gray-900 mt-2">
          {isNew ? "New Lab" : `Edit: ${labName || ""}`}
        </h1>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left: form fields */}
          <div className="space-y-4">
            <div
              className="bg-white rounded-xl p-5"
              style={{
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                borderRadius: 12,
              }}
            >
              <h3 className="text-sm font-semibold text-gray-900 mb-4">
                Lab Details
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Lab Name
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    placeholder="e.g. Arrays & Hashing Fundamentals"
                    className={inputClass}
                    style={{ borderRadius: 8 }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    rows={3}
                    placeholder="Brief description of this lab…"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 outline-none focus:border-[#8B5CF6] resize-none transition-colors"
                    style={{ borderRadius: 8 }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Assign to Batch
                  </label>
                  <div className="relative">
                    <select
                      value={form.batch}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, batch: e.target.value }))
                      }
                      className={inputClass + " appearance-none pr-8"}
                      style={{ borderRadius: 8 }}
                    >
                      {BATCHES.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={14}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Deadline Date
                    </label>
                    <input
                      type="date"
                      value={form.deadline}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, deadline: e.target.value }))
                      }
                      className={inputClass}
                      style={{ borderRadius: 8 }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Deadline Time
                    </label>
                    <input
                      type="time"
                      value={form.time}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, time: e.target.value }))
                      }
                      className={inputClass}
                      style={{ borderRadius: 8 }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Available problems */}
            <div
              className="bg-white rounded-xl p-5"
              style={{
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                borderRadius: 12,
              }}
            >
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                Published Problems
              </h3>
              <div
                className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 mb-3"
                style={{ borderRadius: 8 }}
              >
                <Search size={14} className="text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search problems…"
                  className="flex-1 text-sm outline-none bg-transparent text-gray-900 placeholder-gray-400"
                />
              </div>
              <div className="space-y-2 max-h-64 overflow-auto">
                {available.map((p) => {
                  const ds = DIFFICULTY_STYLE[p.difficulty] || { bg: "#F3F4F6", color: "#6B7280" };
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between px-3 py-2.5 rounded-lg border border-gray-100 hover:border-[#8B5CF6] hover:bg-[#F3EEFF] transition-all"
                      style={{ borderRadius: 8 }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">
                          {p.title}
                        </span>
                        <span
                          className="px-1.5 py-0.5 rounded-full text-xs font-medium"
                          style={{ background: ds.bg, color: ds.color }}
                        >
                          {p.difficulty}
                        </span>
                      </div>
                      <button
                        onClick={() => addProblem(p)}
                        className="flex items-center gap-1 text-xs text-[#8B5CF6] hover:underline cursor-pointer"
                      >
                        <Plus size={12} /> Add
                      </button>
                    </div>
                  );
                })}
                {available.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-4">
                    No available problems
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right: added problems */}
          <div
            className="bg-white rounded-xl p-5"
            style={{
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              borderRadius: 12,
              alignSelf: "flex-start",
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-gray-900">
                Lab Problems
              </h3>
              <span className="text-xs text-gray-400">
                {added.length} problem{added.length !== 1 ? "s" : ""}
              </span>
            </div>
            {added.length === 0 ? (
              <div
                className="py-12 text-center text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-lg"
                style={{ borderRadius: 8 }}
              >
                Add problems from the left panel
              </div>
            ) : (
              <div className="space-y-2">
                {added.map((p) => {
                  const ds = DIFFICULTY_STYLE[p.difficulty] || { bg: "#F3F4F6", color: "#6B7280" };
                  return (
                    <div
                      key={p.id}
                      draggable
                      onDragStart={() => handleDragStart(p.id)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOver(p.id);
                      }}
                      onDragLeave={() => setDragOver(null)}
                      onDrop={() => handleDrop(p.id)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all"
                      style={{
                        borderRadius: 8,
                        borderColor: dragOver === p.id ? "#8B5CF6" : "#E5E7EB",
                        background: dragOver === p.id ? "#F3EEFF" : "#FAFAFA",
                        cursor: "grab",
                      }}
                    >
                      <GripVertical
                        size={14}
                        className="text-gray-400 shrink-0"
                      />
                      <span className="text-xs text-gray-400 w-5 shrink-0">
                        {p.order}.
                      </span>
                      <span className="flex-1 text-sm font-medium text-gray-900">
                        {p.title}
                      </span>
                      <span
                        className="px-1.5 py-0.5 rounded-full text-xs font-medium shrink-0"
                        style={{ background: ds.bg, color: ds.color }}
                      >
                        {p.difficulty}
                      </span>
                      <button
                        onClick={() => removeProblem(p.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors shrink-0 cursor-pointer"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom action bar */}
      <div className="px-6 py-3 bg-white border-t border-gray-100 flex items-center justify-between">
        <button
          onClick={() => navigate("/orgadmin/coding-lab/labs")}
          className="px-4 py-2 text-sm rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer"
          style={{ borderRadius: 8 }}
        >
          Cancel
        </button>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 text-sm rounded-lg border transition-colors hover:bg-[#F3EEFF] cursor-pointer"
            style={{
              borderRadius: 8,
              borderColor: "#8B5CF6",
              color: "#8B5CF6",
            }}
          >
            Save as Draft
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 text-sm text-white rounded-lg hover:opacity-90 transition-opacity cursor-pointer font-medium"
            style={{ background: "#8B5CF6", borderRadius: 8 }}
          >
            {loading ? "Saving..." : "Publish Lab"}
          </button>
        </div>
      </div>
    </div>
  );
}

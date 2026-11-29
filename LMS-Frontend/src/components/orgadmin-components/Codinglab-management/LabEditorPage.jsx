import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { Search, Plus, X, GripVertical, ChevronDown, Activity, Clock } from "lucide-react";
import { Breadcrumb } from "./Breadcrumb";
import { DIFFICULTY_STYLE } from "./types";
import { getAdminLab, createLab, updateLab } from "../../../services/CodingLabService";
import { getAdminProblems } from "../../../services/CodingLabService";

const BATCHES = [
  { id: "batch-001", name: "CS101 — Fall 2024 (batch-001)" },
  { id: "batch-002", name: "CS201 — Fall 2024 (batch-002)" },
  { id: "batch-003", name: "CS301 — Spring 2025 (batch-003)" },
];

const diffStyleMap = {
  Easy: 'bg-emerald-50 text-emerald-600 border border-emerald-100/50',
  Medium: 'bg-amber-50 text-amber-600 border border-amber-100/50',
  Hard: 'bg-rose-50 text-rose-600 border border-rose-100/50',
};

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
    "w-full border border-slate-200 bg-white rounded-xl px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all font-medium placeholder:text-slate-400";

  if (loading && isNew) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50/60">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/5 flex items-center justify-center animate-pulse border border-primary/10 text-primary">
            <Clock className="w-5 h-5 animate-spin" />
          </div>
          <p className="text-sm font-semibold text-slate-500 font-sans">Loading lab configuration…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        
        {/* Page Header card */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
          
          <div className="relative z-10">
            <Breadcrumb
              crumbs={[
                { label: "Admin", onClick: () => navigate("/orgadmin/coding-lab") },
                { label: "Labs", onClick: () => navigate("/orgadmin/coding-lab/labs") },
                { label: isNew ? "New Lab" : labName || "Edit Lab" },
              ]}
            />
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight leading-none mt-4">
              {isNew ? "New Lab" : `Edit: ${labName || ""}`}
            </h1>
            <p className="text-slate-500 text-xs font-semibold mt-1.5 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-primary" />
              Configure lab details and curriculum problems
            </p>
          </div>
        </div>

        {/* Content body split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          
          {/* Left panel: Lab Details & available problems */}
          <div className="space-y-6">
            
            {/* Lab Details Form card */}
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <h3 className="text-sm font-bold text-slate-855 uppercase tracking-wider mb-6">
                Lab Details
              </h3>

              <div className="space-y-5">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Lab Name
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    placeholder="e.g. Arrays & Hashing Fundamentals"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    rows={3}
                    placeholder="Brief description of this lab…"
                    className="w-full border border-slate-200 bg-white rounded-xl px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 resize-none transition-all font-medium placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Assign to Batch
                  </label>
                  <div className="relative">
                    <select
                      value={form.batch}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, batch: e.target.value }))
                      }
                      className={inputClass + " appearance-none pr-8"}
                    >
                      {BATCHES.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={14}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Deadline Date
                    </label>
                    <input
                      type="date"
                      value={form.deadline}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, deadline: e.target.value }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Deadline Time
                    </label>
                    <input
                      type="time"
                      value={form.time}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, time: e.target.value }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Published problems available list card */}
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
              <h3 className="text-sm font-bold text-slate-855 uppercase tracking-wider mb-4">
                Published Problems
              </h3>
              <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3.5 py-2 mb-4 bg-slate-50">
                <Search size={14} className="text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search problems by name…"
                  className="flex-1 text-sm outline-none bg-transparent text-slate-800 placeholder-slate-400 font-medium"
                />
              </div>
              <div className="space-y-2 max-h-64 overflow-auto pr-1">
                {available.map((p) => {
                  const diffStyle = diffStyleMap[p.difficulty] || 'bg-slate-100 text-slate-500 border border-slate-200';
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between px-4 py-3 rounded-2xl border border-slate-100 bg-white hover:border-primary/20 hover:bg-primary/5 transition-all"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-semibold text-slate-800">
                          {p.title}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${diffStyle}`}>
                          {p.difficulty}
                        </span>
                      </div>
                      <button
                        onClick={() => addProblem(p)}
                        className="flex items-center gap-1 text-xs font-bold text-primary hover:text-primary/80 transition-colors uppercase tracking-wider cursor-pointer"
                      >
                        <Plus size={12} /> Add
                      </button>
                    </div>
                  );
                })}
                {available.length === 0 && (
                  <p className="text-xs font-semibold text-slate-400 text-center py-6">
                    No available problems matching search.
                  </p>
                )}
              </div>
            </div>

          </div>

          {/* Right panel: added problems (The curriculum order list) */}
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-855 uppercase tracking-wider">
                Lab Problems
              </h3>
              <span className="text-xs font-semibold text-slate-400">
                {added.length} problem{added.length !== 1 ? "s" : ""}
              </span>
            </div>
            
            {added.length === 0 ? (
              <div className="py-16 text-center text-slate-405 text-sm font-semibold border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                Add problems from the left panel
              </div>
            ) : (
              <div className="space-y-2 max-h-[580px] overflow-auto pr-1">
                {added.map((p) => {
                  const diffStyle = diffStyleMap[p.difficulty] || 'bg-slate-100 text-slate-500 border border-slate-200';
                  const isDragOver = dragOver === p.id;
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
                      className={`flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all ${
                        isDragOver 
                          ? "border-primary bg-primary/5 shadow-inner" 
                          : "border-slate-200 bg-slate-50/50 hover:bg-slate-100/50"
                      }`}
                      style={{ cursor: "grab" }}
                    >
                      <GripVertical
                        size={14}
                        className="text-slate-400 shrink-0 cursor-grab"
                      />
                      <span className="text-xs font-semibold text-slate-400 font-mono w-5 shrink-0">
                        {p.order}.
                      </span>
                      <span className="flex-1 text-sm font-semibold text-slate-850">
                        {p.title}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${diffStyle}`}>
                        {p.difficulty}
                      </span>
                      <button
                        onClick={() => removeProblem(p.id)}
                        className="text-slate-400 hover:text-rose-600 transition-colors shrink-0 cursor-pointer p-0.5"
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

        {/* Bottom actions bar card widget */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between gap-4 mt-6">
          <button
            onClick={() => navigate("/orgadmin/coding-lab/labs")}
            className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl border border-slate-350 text-slate-655 bg-white hover:bg-slate-50 transition-all cursor-pointer"
          >
            Cancel
          </button>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl border border-primary text-primary hover:bg-primary/5 transition-all cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-primary hover:bg-primary/95 rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer font-bold"
            >
              {loading ? "Saving..." : "Publish Lab"}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

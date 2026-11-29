import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Activity
} from "lucide-react";
import { LAB_STATUS_STYLE } from "./types";
import { AdminSecondaryNav } from "./AdminSecondaryNav";
import { getAllLabs, deleteLab as deleteLabApi } from "../../../services/CodingLabService";

const PAGE_SIZE = 5;

const statusStyleMap = {
  Active: 'bg-emerald-50 text-emerald-600 border border-emerald-100/50',
  Upcoming: 'bg-amber-50 text-amber-600 border border-amber-100/50',
  Ended: 'bg-slate-50 text-slate-500 border border-slate-200',
};

export function LabsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalElements, setTotalElements] = useState(0);

  const fetchLabs = async () => {
    try {
      setLoading(true);
      const res = await getAllLabs({
        search: search || undefined,
        page: page - 1,
        size: PAGE_SIZE
      });
      const data = res.data?.data;
      setLabs(data?.content || []);
      setTotalElements(data?.totalElements || 0);
    } catch (err) {
      console.error("Failed to load admin labs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLabs();
  }, [search, page]);

  const totalPages = Math.max(1, Math.ceil(totalElements / PAGE_SIZE));

  const handleDeleteLab = async (id) => {
    if (window.confirm("Are you sure you want to delete this lab?")) {
      try {
        await deleteLabApi(id);
        fetchLabs();
      } catch (err) {
        console.error("Failed to delete lab:", err);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60">
      <div className="mx-auto max-w-7xl space-y-6 p-6">
        <AdminSecondaryNav />
        
        {/* Page Header */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
          
          <div className="relative z-10">
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight leading-none">Labs</h1>
            <p className="text-slate-500 text-xs font-semibold mt-1.5 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-primary" />
              Manage coding lab assignments
            </p>
          </div>

          <button
            onClick={() => navigate("/orgadmin/coding-lab/labs/new")}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/95 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-sm active:scale-95 cursor-pointer relative z-10"
          >
            <Plus size={15} />
            New Lab
          </button>
        </div>

        {/* Search and Filters card */}
        <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 w-full sm:max-w-xs">
            <Search size={16} className="text-slate-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search labs by name…"
              className="flex-1 text-sm outline-none bg-transparent text-slate-800 placeholder-slate-400"
            />
          </div>
        </div>

        {/* Table Container Bento card */}
        <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm overflow-hidden p-0">
          {loading ? (
            <div className="flex flex-col justify-center items-center py-20 gap-3">
              <div className="w-8 h-8 border-2 border-primary/20 border-b-primary rounded-full animate-spin"></div>
              <p className="text-xs font-semibold text-slate-400">Loading labs list…</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    {[
                      "Lab Name",
                      "Assigned Batch",
                      "Problems",
                      "Deadline",
                      "Status",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="py-4 px-6 text-left text-[10px] font-bold text-slate-700 uppercase tracking-[0.2em]"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {labs.map((lab) => {
                    const displayStatus = lab.status === "ACTIVE" ? "Active" : lab.status === "UPCOMING" ? "Upcoming" : "Ended";
                    const statusStyle = statusStyleMap[displayStatus] || 'bg-slate-100 text-slate-500 border border-slate-200';
                    return (
                      <tr
                        key={lab.id}
                        className="hover:bg-slate-50/50 transition-all duration-300"
                      >
                        <td className="py-4 px-6">
                          <button
                            className="font-semibold text-slate-800 hover:text-primary transition-colors text-left cursor-pointer"
                            onClick={() =>
                              navigate(`/orgadmin/coding-lab/labs/${lab.id}/edit`, {
                                state: { labName: lab.name },
                              })
                            }
                          >
                            {lab.name}
                          </button>
                        </td>
                        <td className="py-4 px-6 text-slate-500 font-semibold text-xs">{lab.batchId || "All Batches"}</td>
                        <td className="py-4 px-6 text-slate-500 font-semibold text-xs">{lab.problemCount || 0} Problems</td>
                        <td className="py-4 px-6 text-slate-500 font-semibold text-xs">
                          {lab.deadline ? (
                            new Date(lab.deadline).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          ) : (
                            <span className="text-slate-405">No Deadline</span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${statusStyle}`}>
                            {displayStatus}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() =>
                                navigate(`/orgadmin/coding-lab/labs/${lab.id}/edit`, {
                                  state: { labName: lab.name },
                                })
                              }
                              className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/5 transition-all cursor-pointer"
                              title="Edit"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteLab(lab.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {labs.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-16 text-center text-slate-400 text-sm font-semibold"
                      >
                        No labs found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/50">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Showing {Math.min((page - 1) * PAGE_SIZE + 1, totalElements)}–
              {Math.min(page * PAGE_SIZE, totalElements)} of {totalElements}{" "}
              labs
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl border border-slate-200 text-slate-600 disabled:opacity-40 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft size={13} /> Prev
              </button>
              <span className="text-xs text-slate-600 px-1 font-semibold">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold uppercase tracking-wider rounded-xl border border-slate-200 text-slate-600 disabled:opacity-40 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all disabled:cursor-not-allowed cursor-pointer"
              >
                Next <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

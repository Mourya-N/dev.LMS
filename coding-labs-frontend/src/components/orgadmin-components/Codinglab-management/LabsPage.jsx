import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { LAB_STATUS_STYLE } from "./types";
import { AdminSecondaryNav } from "./AdminSecondaryNav";
import { getAllLabs, deleteLab as deleteLabApi } from "../../../services/coding-labs/labs";

const PAGE_SIZE = 5;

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
    <div className="flex flex-col h-full bg-[#F9FAFB]">
      <AdminSecondaryNav />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-gray-900">Labs</h1>
          <button
            onClick={() => navigate("/orgadmin/coding-lab/labs/new")}
            className="flex items-center gap-2 px-4 py-2 text-white text-sm rounded-lg hover:opacity-90 transition-opacity cursor-pointer font-medium"
            style={{ background: "#8B5CF6", borderRadius: 8 }}
          >
            <Plus size={16} />
            New Lab
          </button>
        </div>

        {/* Search */}
        <div
          className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 max-w-xs mb-5"
          style={{ borderRadius: 8 }}
        >
          <Search size={16} className="text-gray-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search labs…"
            className="flex-1 text-sm outline-none bg-transparent text-gray-900 placeholder-gray-400"
          />
        </div>

        {/* Table */}
        <div
          className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100"
          style={{ borderRadius: 12 }}
        >
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8B5CF6]"></div>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #F3F4F6" }}>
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
                      className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {labs.map((lab) => {
                  const displayStatus = lab.status === "ACTIVE" ? "Active" : lab.status === "UPCOMING" ? "Upcoming" : "Ended";
                  const ss = LAB_STATUS_STYLE[displayStatus] || { color: "#6B7280", bg: "#F3F4F6" };
                  return (
                    <tr
                      key={lab.id}
                      className="border-b border-gray-50 transition-colors"
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = "#F9FAFB")
                      }
                      onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                    >
                      <td className="py-3 px-4">
                        <button
                          className="font-semibold text-gray-900 hover:text-[#8B5CF6] transition-colors text-left cursor-pointer"
                          onClick={() =>
                            navigate(`/orgadmin/coding-lab/labs/${lab.id}/edit`, {
                              state: { labName: lab.name },
                            })
                          }
                        >
                          {lab.name}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-gray-600 font-medium">{lab.batchId || "All Batches"}</td>
                      <td className="py-3 px-4 text-gray-600 font-medium">
                        {lab.problemCount || 0}
                      </td>
                      <td className="py-3 px-4 text-gray-600 font-medium">
                        {lab.deadline ? (
                          new Date(lab.deadline).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        ) : (
                          "No Deadline"
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                          style={{ background: ss.bg, color: ss.color }}
                        >
                          {displayStatus}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() =>
                              navigate(`/orgadmin/coding-lab/labs/${lab.id}/edit`, {
                                state: { labName: lab.name },
                              })
                            }
                            className="p-1.5 rounded-lg text-gray-400 hover:text-[#8B5CF6] hover:bg-[#F3EEFF] transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteLab(lab.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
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
                      className="py-12 text-center text-gray-400 text-sm"
                    >
                      No labs found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-xs text-gray-500">
              Showing {Math.min((page - 1) * PAGE_SIZE + 1, totalElements)}–
              {Math.min(page * PAGE_SIZE, totalElements)} of {totalElements}{" "}
              labs
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 disabled:opacity-40 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft size={13} /> Prev
              </button>
              <span className="text-xs text-gray-600 px-1 font-semibold">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 disabled:opacity-40 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors disabled:cursor-not-allowed cursor-pointer"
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

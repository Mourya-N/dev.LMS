import React, { useEffect, useState } from "react";
import PageHeader from "../common-components/PageHeader";
import { useParams, useNavigate } from "react-router-dom";
import { 
  createTask, 
  getTasksByCourseId, 
  publishTask, 
  getTaskSubmissions,
  unpublishTask,
  deleteTask,
  updateTask,
  gradeSubmission
} from "../../services/OrgAdminService";
import { getCourseById } from "../../services/OrgAdminService";
import { toast } from "react-toastify";
import { 
  FileText, Plus, Calendar, Award, ExternalLink, 
  Download, CheckCircle, Clock, Eye, AlertCircle, ChevronDown, ChevronUp, Trophy 
} from "lucide-react";

export default function AdminAssignments() {
  const { cId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Create/Edit Task Form States
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState(null);
  const [totalMarks, setTotalMarks] = useState("");
  const [xp, setXp] = useState(100);
  const [dueDate, setDueDate] = useState("");
  const [creating, setCreating] = useState(false);

  // Submissions State (mapped by taskId -> list of submissions)
  const [submissionsByTask, setSubmissionsByTask] = useState({});
  const [expandedTaskSubmissions, setExpandedTaskSubmissions] = useState({}); // { [taskId]: boolean }
  const [searchQuery, setSearchQuery] = useState("");

  // Grading state
  const [gradingSubmissionId, setGradingSubmissionId] = useState(null);
  const [allocatedMarksInput, setAllocatedMarksInput] = useState("");

  useEffect(() => {
    fetchCourseDetails();
    fetchTasks();
  }, [cId]);

  const fetchCourseDetails = async () => {
    try {
      const res = await getCourseById(cId);
      setCourse(res.data);
    } catch (err) {
      console.error("Error fetching course details:", err);
    }
  };

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await getTasksByCourseId(cId, false);
      const taskList = res.data || [];
      setTasks(taskList);
      
      // Pre-fetch submissions for all tasks
      taskList.forEach(task => {
        fetchSubmissionsForTask(task.id);
      });
    } catch (err) {
      console.error("Error fetching tasks:", err);
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissionsForTask = async (taskId) => {
    try {
      const res = await getTaskSubmissions(taskId);
      setSubmissionsByTask(prev => ({
        ...prev,
        [taskId]: res.data || []
      }));
    } catch (err) {
      console.error(`Error fetching submissions for task ${taskId}:`, err);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !totalMarks || !xp || !dueDate) {
      toast.warning("Please fill all required fields");
      return;
    }

    setCreating(true);
    try {
      const formData = new FormData();
      formData.append("courseId", cId);
      formData.append("title", title);
      formData.append("description", description);
      if (url) formData.append("url", url);
      formData.append("totalMarks", totalMarks);
      formData.append("xp", xp);
      formData.append("dueDate", dueDate);
      if (file) formData.append("file", file);

      if (editingTaskId) {
        await updateTask(editingTaskId, formData);
        toast.success("Task updated successfully!");
      } else {
        await createTask(formData);
        toast.success("Task created successfully!");
      }
      
      // Reset form & reload
      setTitle("");
      setDescription("");
      setUrl("");
      setFile(null);
      setTotalMarks("");
      setXp(100);
      setDueDate("");
      setEditingTaskId(null);
      setShowCreateModal(false);
      fetchTasks();
    } catch (err) {
      console.error("Error saving task:", err);
      toast.error(editingTaskId ? "Failed to update task" : "Failed to create task");
    } finally {
      setCreating(false);
    }
  };

  const handleTogglePublishTask = async (task) => {
    try {
      if (task.published) {
        await unpublishTask(task.id);
        toast.success("Task unpublished successfully!");
      } else {
        await publishTask(task.id);
        toast.success("Task published successfully!");
      }
      fetchTasks();
    } catch (err) {
      console.error("Error changing publish state:", err);
      toast.error("Failed to change task publish state");
    }
  };

  const handleDeleteTaskClick = async (taskId) => {
    try {
      await deleteTask(taskId);
      toast.success("Task deleted successfully!");
      fetchTasks();
    } catch (err) {
      console.error("Error deleting task:", err);
      toast.error("Failed to delete task");
    }
  };

  const handleEditTaskClick = (task) => {
    setEditingTaskId(task.id);
    setTitle(task.title || "");
    setDescription(task.description || "");
    setUrl(task.url || "");
    setTotalMarks(task.totalMarks || "");
    setXp(task.xp || 100);
    setDueDate(task.dueDate || "");
    setFile(null);
    setShowCreateModal(true);
  };

  const handleGradeSubmit = async (submissionId, taskId) => {
    if (allocatedMarksInput === "" || isNaN(allocatedMarksInput)) {
      toast.warning("Please enter valid marks");
      return;
    }
    
    const marks = parseFloat(allocatedMarksInput);
    const task = tasks.find(t => t.id === taskId);
    if (task && marks > task.totalMarks) {
      toast.warning(`Marks cannot exceed the total marks of ${task.totalMarks}`);
      return;
    }
    if (marks < 0) {
      toast.warning("Marks cannot be negative");
      return;
    }

    try {
      await gradeSubmission(submissionId, marks);
      toast.success("Marks allocated successfully!");
      setGradingSubmissionId(null);
      fetchSubmissionsForTask(taskId);
    } catch (err) {
      console.error("Error grading submission:", err);
      toast.error("Failed to allot marks");
    }
  };

  const toggleSubmissions = (taskId) => {
    setExpandedTaskSubmissions(prev => ({
      ...prev,
      [taskId]: !prev[taskId]
    }));
    setSearchQuery("");
  };

  if (loading && !course) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto p-6 md:p-8 bg-gray-50 min-h-screen">
      <PageHeader
        title="Assignments & Tasks"
        subtitle={
          <span>
            Manage practice tasks and quiz sessions for <span className="text-primary font-bold">{course?.title || "Course"}</span>
          </span>
        }
        icon={FileText}
        extra={
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-primary/90 hover:bg-violet-700 text-white font-bold px-5 py-3 rounded-xl shadow-lg hover:shadow-xl hover:shadow-violet-100 flex items-center gap-2 transition-all cursor-pointer transform hover:-translate-y-0.5"
          >
            <Plus size={18} /> Create Task
          </button>
        }
      />

      {/* 2. Tasks List */}
      {tasks.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-gray-200 shadow-sm">
          <div className="mx-auto w-20 h-20 bg-primary/5 text-violet-500 rounded-full flex items-center justify-center mb-6">
            <FileText size={40} />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Tasks Created Yet</h3>
          <p className="text-gray-500 font-medium max-w-md mx-auto mb-8">
            Create professional assignments or hands-on tasks to assess your students' progress.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-6 py-3 bg-primary/90 text-white rounded-xl font-bold hover:bg-violet-700 transition"
          >
            Create Your First Task
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {tasks.map((task) => {
            const submissions = submissionsByTask[task.id] || [];
            const isExpanded = !!expandedTaskSubmissions[task.id];

            return (
              <div 
                key={task.id}
                className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-all"
              >
                {/* Tile Header Content */}
                <div className="p-6 md:p-8 flex flex-col md:flex-row justify-between items-start gap-6 border-b border-gray-100 bg-white">
                  <div className="flex-1 space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        task.published 
                          ? "bg-emerald-100 text-emerald-700" 
                          : "bg-amber-100 text-amber-700"
                      }`}>
                        {task.published ? "Published" : "Draft"}
                      </span>

                      <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400">
                        <Calendar size={14} />
                        <span>Due: {task.dueDate}</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400">
                        <Award size={14} />
                        <span>{task.totalMarks} Marks</span>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400">
                        <Trophy size={14} className="text-amber-500" />
                        <span>{task.xp || 100} XP</span>
                      </div>
                    </div>

                    <h3 className="text-2xl font-bold text-gray-900 leading-tight">
                      {task.title}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
                      {task.description}
                    </p>

                    {/* Task resources links */}
                    <div className="flex flex-wrap gap-4 pt-2">
                      {task.url && (
                        <a 
                          href={task.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline"
                        >
                          <ExternalLink size={14} /> Reference Link
                        </a>
                      )}
                      
                      {task.filePath && (
                        <a 
                          href={`http://localhost:8080/api/assignments/tasks/${task.id}/download`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary hover:underline"
                        >
                          <Download size={14} /> Reference Document
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Actions column */}
                  <div className="flex flex-col gap-3 shrink-0 w-full md:w-auto">
                    <button
                      onClick={() => handleTogglePublishTask(task)}
                      className={`w-full md:w-auto px-5 py-2.5 font-bold text-xs rounded-xl shadow transition cursor-pointer text-center text-white ${
                        task.published 
                          ? "bg-amber-500 hover:bg-amber-600 shadow-amber-100" 
                          : "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-100"
                      }`}
                    >
                      {task.published ? "Unpublish Task" : "Publish Task"}
                    </button>
                    
                    <button
                      onClick={() => toggleSubmissions(task.id)}
                      className="w-full md:w-auto px-5 py-2.5 border border-gray-300 text-gray-700 hover:bg-gray-50 font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>Submissions ({submissions.length})</span>
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    <div className="flex gap-2 w-full">
                      <button
                        onClick={() => handleEditTaskClick(task)}
                        className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs rounded-xl transition cursor-pointer text-center"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteTaskClick(task.id)}
                        className="flex-1 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs rounded-xl transition cursor-pointer text-center"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Submissions panel */}
                {isExpanded && (
                  <div className="p-6 bg-gray-50 border-t border-gray-100">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                      <h4 className="text-xs font-bold uppercase text-gray-400 tracking-wider">
                        Received Submissions
                      </h4>
                      <input
                        type="text"
                        placeholder="Search submissions by student name..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full sm:w-64 border border-gray-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white font-semibold"
                      />
                    </div>

                    {submissions.length === 0 ? (
                      <p className="text-sm italic text-gray-500 py-2">
                        No submissions received for this task yet.
                      </p>
                    ) : submissions.filter(sub => (sub.studentName || "").toLowerCase().includes(searchQuery.toLowerCase())).length === 0 ? (
                      <p className="text-sm italic text-gray-500 py-2">
                        No submissions found matching "{searchQuery}".
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {submissions
                          .filter(sub => (sub.studentName || "").toLowerCase().includes(searchQuery.toLowerCase()))
                          .map((sub) => (
                            <div 
                              key={sub.id}
                              className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-4 text-left"
                            >
                              <div className="flex justify-between items-start flex-wrap gap-2">
                                <div>
                                  <h5 className="font-bold text-gray-800 text-sm">{sub.studentName}</h5>
                                  <p className="text-xs text-gray-500 font-semibold">{sub.studentEmail}</p>
                                </div>
                                <span className="text-[10px] text-gray-400 font-semibold flex items-center gap-1">
                                  <Clock size={12} />
                                  {new Date(sub.submittedAt).toLocaleDateString()}
                                </span>
                              </div>

                              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-600 leading-relaxed whitespace-pre-wrap">
                                {sub.completedDescription}
                              </div>

                              {/* Student links and files */}
                              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-gray-100">
                                <div className="flex flex-wrap items-center gap-3">
                                  {sub.filePath && (
                                    <a 
                                      href={`http://localhost:8080/api/assignments/tasks/submissions/${sub.id}/download`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 text-xs font-bold bg-primary/5 text-primary px-3 py-1.5 rounded-lg border border-primary/10 hover:bg-primary/10 transition"
                                    >
                                      <Download size={14} /> Submission Doc
                                    </a>
                                  )}

                                  {(() => {
                                    const subLinks = [];
                                    if (sub.githubRepo) subLinks.push(sub.githubRepo);
                                    if (sub.liveProjectUrl) subLinks.push(sub.liveProjectUrl);
                                    if (sub.driveLink) subLinks.push(sub.driveLink);

                                    return subLinks.map((linkUrl, idx) => (
                                      <a
                                        key={idx}
                                        href={linkUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#823ff3] text-white px-3 py-1.5 rounded-lg hover:bg-[#6c2ee0] transition cursor-pointer"
                                      >
                                        {subLinks.length === 1 ? "View" : `View Link ${idx + 1}`}
                                      </a>
                                    ));
                                  })()}
                                </div>

                                {/* Grade allotment controls */}
                                <div className="flex items-center gap-3">
                                  {gradingSubmissionId === sub.id ? (
                                    <div className="flex items-center gap-2">
                                      <input
                                        type="number"
                                        value={allocatedMarksInput}
                                        onChange={(e) => setAllocatedMarksInput(e.target.value)}
                                        className="w-16 border border-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 font-semibold"
                                        placeholder="Marks"
                                        max={task.totalMarks}
                                        min={0}
                                      />
                                      <span className="text-xs text-gray-500 font-bold">/ {task.totalMarks}</span>
                                      <button
                                        onClick={() => handleGradeSubmit(sub.id, task.id)}
                                        className="px-2.5 py-1 bg-emerald-500 text-white text-xs font-bold rounded-lg hover:bg-emerald-600 transition cursor-pointer"
                                      >
                                        Save
                                      </button>
                                      <button
                                        onClick={() => setGradingSubmissionId(null)}
                                        className="px-2.5 py-1 bg-gray-200 text-gray-600 text-xs font-bold rounded-lg hover:bg-gray-300 transition cursor-pointer"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-bold text-gray-700">
                                        Marks: {sub.allocatedMarks !== null && sub.allocatedMarks !== undefined ? `${sub.allocatedMarks} / ${task.totalMarks}` : "Not Graded"}
                                      </span>
                                      <button
                                        onClick={() => {
                                          setGradingSubmissionId(sub.id);
                                          setAllocatedMarksInput(sub.allocatedMarks !== null && sub.allocatedMarks !== undefined ? sub.allocatedMarks : "");
                                        }}
                                        className="text-primary hover:text-primary text-xs font-bold hover:underline cursor-pointer"
                                      >
                                        {sub.allocatedMarks !== null && sub.allocatedMarks !== undefined ? "Edit Marks" : "Allot Marks"}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 3. Create Task Modal popup */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl p-8 border border-gray-100 shadow-2xl relative animate-in fade-in zoom-in duration-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">{editingTaskId ? "Edit Assignment Task" : "Create Assignment Task"}</h3>
            <p className="text-gray-400 text-xs font-semibold mb-6">
              Fill in the parameters below to {editingTaskId ? "update the" : "draft a hands-on"} learning task.
            </p>

            <form onSubmit={handleCreateTask} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Building responsive profile landing pages"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-1">
                  Description *
                </label>
                <textarea
                  placeholder="Provide instructions, project requirements, or guidelines..."
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-1">
                    Total Marks *
                  </label>
                  <input
                    type="number"
                    placeholder="100"
                    value={totalMarks}
                    onChange={(e) => setTotalMarks(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-semibold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-1">
                    XP Points *
                  </label>
                  <input
                    type="number"
                    placeholder="100"
                    value={xp}
                    onChange={(e) => setXp(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-semibold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-1">
                    Due Date *
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    min={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-1">
                  Reference Web URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://github.com/..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-400 tracking-wider mb-1">
                  Upload Reference Document (Optional)
                </label>
                <input
                  type="file"
                  onChange={(e) => setFile(e.target.files[0] || null)}
                  className="w-full p-2.5 border border-dashed border-gray-200 rounded-xl text-xs font-bold text-gray-500 bg-gray-50/50 cursor-pointer"
                />
              </div>

              {/* Form Buttons */}
              <div className="flex gap-3 justify-end pt-4 border-t mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingTaskId(null);
                    setTitle("");
                    setDescription("");
                    setUrl("");
                    setTotalMarks("");
                    setDueDate("");
                    setFile(null);
                  }}
                  className="px-5 py-2.5 text-xs font-bold text-gray-500 hover:text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-6 py-2.5 text-xs font-bold text-white bg-primary/90 hover:bg-violet-700 disabled:bg-violet-300 rounded-xl shadow-md transition cursor-pointer"
                >
                  {creating ? "Saving..." : editingTaskId ? "Save Changes" : "Save Draft"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

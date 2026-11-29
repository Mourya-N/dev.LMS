import React, { useEffect, useState } from "react";
import PageHeader from "../common-components/PageHeader";
import { useNavigate } from "react-router-dom";
import { limitTo250Words } from "../../utils/textUtils";
import { 
  getActiveCoursesById, 
  getSections, 
  getContentsBySectionId, 
  getAssignmentQuestionsForStudent, 
  getCourseById,
  getTasksByCourseId,
  submitTask,
  getStudentTaskSubmission,
  getVideoProgressByCourse
} from "../../services/StudentService";
import { useAuth } from "../../context/AuthContext";
import { 
  BookOpen, ChevronRight, FileText, Layout, Calendar, 
  Award, ExternalLink, Download, CheckCircle, Clock, Plus, Upload, X, Search,
  Lock, ArrowLeft, Check
} from "lucide-react";
import { toast } from "react-toastify";


// Helper for dynamic premium card colors
const getCourseStyles = (index) => {
  const styles = [
    {
      gradient: "from-violet-500 to-indigo-600",
      accent: "bg-violet-50/50 text-violet-600 border-violet-100",
      iconBg: "bg-violet-50 text-violet-600 border-violet-100/50",
      shadow: "hover:shadow-violet-100",
      textAccent: "text-violet-600",
    },
    {
      gradient: "from-blue-500 to-sky-600",
      accent: "bg-blue-50/50 text-blue-600 border-blue-100",
      iconBg: "bg-blue-50 text-blue-600 border-blue-100/50",
      shadow: "hover:shadow-blue-100",
      textAccent: "text-blue-600",
    },
    {
      gradient: "from-emerald-500 to-teal-600",
      accent: "bg-emerald-50/50 text-emerald-600 border-emerald-100",
      iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100/50",
      shadow: "hover:shadow-emerald-100",
      textAccent: "text-emerald-600",
    },
    {
      gradient: "from-rose-500 to-pink-600",
      accent: "bg-rose-50/50 text-rose-600 border-rose-100",
      iconBg: "bg-rose-50 text-rose-600 border-rose-100/50",
      shadow: "hover:shadow-rose-100",
      textAccent: "text-rose-600",
    },
    {
      gradient: "from-amber-500 to-orange-600",
      accent: "bg-amber-50/50 text-amber-600 border-amber-100",
      iconBg: "bg-amber-50 text-amber-600 border-amber-100/50",
      shadow: "hover:shadow-amber-100",
      textAccent: "text-amber-600",
    },
  ];
  return styles[index % styles.length];
};

function Assingments() {
  const { studentAuth } = useAuth();
  const uId = studentAuth?.userId;
  const navigate = useNavigate();
  const learningMode = localStorage.getItem("learningMode") || "ONLINE";
  const isOfflineStudent = learningMode === "OFFLINE";

  const [activeTab, setActiveTab] = useState("quiz"); // "quiz" or "task"
  const [loading, setLoading] = useState(true);
  
  // Dashboard consolidated data
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [courseSearchTerm, setCourseSearchTerm] = useState("");

  // Submissions map & detail states
  const [submissions, setSubmissions] = useState({}); // { [taskId]: submissionDTO }
  const [selectedTask, setSelectedTask] = useState(null);

  // Task Submission Form states
  const [completedDescription, setCompletedDescription] = useState("");
  const [submissionFile, setSubmissionFile] = useState(null);
  const [links, setLinks] = useState([""]);
  const [submittingTask, setSubmittingTask] = useState(false);

  const selectedCourse = courses.find(c => c.courseId === selectedCourseId) || { courseName: "", quizzes: [], tasks: [] };
  const filteredQuizzes = (selectedCourse.quizzes || []).filter(quiz =>
    (quiz.title || "").toLowerCase().includes(searchTerm.toLowerCase())
  );
  const filteredTasks = (selectedCourse.tasks || []).filter(task =>
    (task.title || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (task.description || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    if (uId) {
      fetchDashboardData();
    }
  }, [uId]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const coursesRes = await getActiveCoursesById(uId);
      const approvedCourses = (coursesRes.data || []).filter(c => (c.status || "").toUpperCase() === "APPROVED");

      const compiledCourses = await Promise.all(
        approvedCourses.map(async (enrollment) => {
          const courseId = enrollment.courseId;
          
          let courseTitle = `Course ${courseId}`;
          let isDeleted = false;
          try {
            const courseRes = await getCourseById(courseId);
            if (courseRes.data) {
              if (courseRes.data.isDeleted) {
                isDeleted = true;
              }
              courseTitle = courseRes.data.title || courseRes.data.courseName || courseRes.data.courseTitle || courseTitle;
            }
          } catch (err) {
            console.error(`Error fetching course details for ${courseId}`, err);
          }

          if (isDeleted) {
            return null;
          }

          // 1. Fetch video progress for this course
          let videoProgressList = [];
          try {
            const vpRes = await getVideoProgressByCourse(uId, courseId);
            videoProgressList = vpRes.data || [];
          } catch (vpErr) {
            console.error(`Error fetching video progress for course ${courseId}`, vpErr);
          }

          const completedMap = {};
          videoProgressList.forEach(vp => {
            completedMap[vp.contentId] = vp.completed || (vp.watchedPercentage >= 90.0);
          });

          // 2. Fetch quizzes (assignments) for this course
          let courseAssignments = [];
          try {
            const sectionsRes = await getSections(courseId);
            const sections = sectionsRes.data || [];
            
            for (const section of sections) {
              const contentsRes = await getContentsBySectionId(section.id);
              const contents = contentsRes.data || [];

              for (const content of contents) {
                try {
                  const questionsRes = await getAssignmentQuestionsForStudent(content.id);
                  if (questionsRes.data && questionsRes.data.length > 0) {
                    courseAssignments.push({
                      courseId: courseId,
                      courseName: courseTitle,
                      sectionName: section.title,
                      contentName: content.title,
                      contentId: content.id,
                      questionCount: questionsRes.data.length,
                      timer: questionsRes.data[0].timer || 0,
                      isEnabled: isOfflineStudent || !!completedMap[content.id]
                    });
                  }
                } catch (err) {
                  console.error(`Error fetching assignments for content ${content.id}`, err);
                }
              }
            }
          } catch (secErr) {
            console.error(`Error fetching sections/quizzes for course ${courseId}`, secErr);
          }

          // 3. Fetch tasks for this course
          let courseTasks = [];
          try {
            const tasksRes = await getTasksByCourseId(courseId, true); // only published
            const tasksList = tasksRes.data || [];
            
            const tasksWithSubs = await Promise.all(
              tasksList.map(async (task) => {
                let taskSubmission = null;
                try {
                  const subRes = await getStudentTaskSubmission(task.id, uId);
                  if (subRes.data) {
                    taskSubmission = subRes.data;
                  }
                } catch (err) {
                  console.error(`Error fetching submission for task ${task.id}:`, err);
                }
                return {
                  ...task,
                  courseId: courseId,
                  courseName: courseTitle,
                  submission: taskSubmission
                };
              })
            );
            courseTasks = tasksWithSubs;
          } catch (taskErr) {
            console.error(`Error fetching tasks for course ${courseId}`, taskErr);
          }

          return {
            courseId,
            courseName: courseTitle,
            quizzes: courseAssignments,
            tasks: courseTasks
          };
        })
      );

      const validCourses = compiledCourses.filter(Boolean);
      
      // Extract all task submissions for submissions state
      const subsMap = {};
      validCourses.forEach(c => {
        c.tasks.forEach(t => {
          if (t.submission) {
            subsMap[t.id] = t.submission;
          }
        });
      });

      setCourses(validCourses);
      setSubmissions(subsMap);
    } catch (error) {
      console.error("Error fetching assignments dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartAssignment = (assignment) => {
    navigate(`/student/assignments/attempt/${assignment.contentId}`, { state: { assignment } });
  };

  const openTaskModal = (task) => {
    setSelectedTask(task);
    const existingSub = submissions[task.id];
    if (existingSub) {
      setCompletedDescription(existingSub.completedDescription || "");
      
      const loadedLinks = [];
      if (existingSub.githubRepo) loadedLinks.push(existingSub.githubRepo);
      if (existingSub.liveProjectUrl) loadedLinks.push(existingSub.liveProjectUrl);
      if (existingSub.driveLink) loadedLinks.push(existingSub.driveLink);
      
      if (loadedLinks.length === 0) loadedLinks.push("");
      setLinks(loadedLinks);
    } else {
      setCompletedDescription("");
      setLinks([""]);
    }
    setSubmissionFile(null);
  };

  const addLinkField = () => {
    setLinks([...links, ""]);
  };

  const removeLinkField = (index) => {
    const newLinks = [...links];
    newLinks.splice(index, 1);
    setLinks(newLinks.length === 0 ? [""] : newLinks);
  };

  const handleLinkChange = (index, value) => {
    const newLinks = [...links];
    newLinks[index] = value;
    setLinks(newLinks);
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!completedDescription.trim()) {
      toast.warning("Please provide a description of the completed task");
      return;
    }

    setSubmittingTask(true);
    try {
      const formData = new FormData();
      formData.append("taskId", selectedTask.id);
      formData.append("studentId", uId);
      formData.append("studentName", studentAuth.name || "Student");
      formData.append("studentEmail", studentAuth.email || "student@lms.com");
      formData.append("completedDescription", completedDescription);
      
      const nonEmptyLinks = links.filter(link => link.trim() !== "");
      if (nonEmptyLinks[0]) formData.append("githubRepo", nonEmptyLinks[0]);
      if (nonEmptyLinks[1]) formData.append("liveProjectUrl", nonEmptyLinks[1]);
      if (nonEmptyLinks[2]) formData.append("driveLink", nonEmptyLinks[2]);
      
      if (submissionFile) formData.append("file", submissionFile);

      await submitTask(formData);
      toast.success("Task solution submitted successfully!");
      setSelectedTask(null);
      fetchDashboardData(); // reload
    } catch (err) {
      console.error("Error submitting task:", err);
      toast.error("Failed to submit task. Please try again.");
    } finally {
      setSubmittingTask(false);
    }
  };

  if (loading && courses.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const totalCourses = courses.length;
  const totalQuizzes = courses.reduce((acc, c) => acc + (c.quizzes?.length || 0), 0);
  const totalTasks = courses.reduce((acc, c) => acc + (c.tasks?.length || 0), 0);

  const filteredCourses = courses.filter((c) =>
    (c.courseName || "").toLowerCase().includes(courseSearchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50/60 relative overflow-hidden font-inter">
      {/* Decorative background blobs */}
      <div className="blob-purple w-96 h-96 -top-20 -right-20 opacity-60" />
      <div className="blob-rose w-96 h-96 top-1/2 -left-20 opacity-45" />

      <div className="mx-auto max-w-7xl space-y-6 p-6 relative z-10">
        {/* LEVEL 1: COURSE CARDS */}
      {selectedCourseId === null ? (
        <div className="space-y-6">
          {/* Bento Header & Analytics Grid */}
          <div className="grid grid-cols-12 gap-6 mb-8">
            
            {/* Main Welcome/Analytics Bento Card */}
            <div className="col-span-12 lg:col-span-8 bento-card p-6 sm:p-8 relative overflow-hidden flex flex-col justify-between min-h-[220px] bento-animate">
              {/* Inner subtle glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-3.5 mb-4">
                  <div className="p-3 bg-primary/10 text-primary rounded-2xl shadow-sm border border-primary/10">
                    <FileText size={22} className="text-primary" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Learning Assignments</h1>
                    <p className="text-xs font-semibold text-slate-400 mt-0.5">Select a course to view and submit active quizzes or tasks</p>
                  </div>
                </div>
                
                <p className="text-sm text-slate-500 max-w-xl leading-relaxed mt-3">
                  Track your progress, complete assigned course quizzes, and submit coding/theory tasks. Elevate your learning by keeping your assignment sheet clear!
                </p>
              </div>

              {/* Progress bar info */}
              <div className="relative z-10 mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-grow">
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">Activity Level</span>
                  <div className="h-2 flex-grow bg-slate-100 rounded-full overflow-hidden max-w-xs border border-slate-200/50">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-violet-500 rounded-full transition-all duration-500" 
                      style={{ width: `${totalCourses > 0 ? Math.min(100, (totalQuizzes + totalTasks) * 8) : 0}%` }}
                    />
                  </div>
                </div>
                {courses.length > 0 && (
                  <div className="relative w-full sm:w-64">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Search size={14} />
                    </span>
                    <input
                      type="text"
                      placeholder="Search courses..."
                      value={courseSearchTerm}
                      onChange={(e) => setCourseSearchTerm(e.target.value)}
                      className="w-full border border-slate-200 pl-9 pr-4 py-2.5 rounded-2xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all text-xs text-slate-800 placeholder-slate-400 bg-slate-50/50 hover:bg-slate-50"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Quick Stats Bento Card */}
            <div className="col-span-12 lg:col-span-4 bento-card p-6 sm:p-8 relative overflow-hidden flex flex-col justify-between min-h-[220px] bento-animate delay-100">
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-emerald-500/5 blur-2xl pointer-events-none" />
              
              <div>
                <h3 className="bento-label mb-3">Pending Items</h3>
                <div className="grid grid-cols-2 gap-4">
                  
                  {/* Quizzes Pill */}
                  <div className="p-4 rounded-3xl bg-primary/5 border border-primary/10 flex flex-col justify-between hover:bg-primary/[0.08] transition-colors duration-300 cursor-default">
                    <span className="text-3xl font-bold text-primary bento-stat-num">{totalQuizzes}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary/80 mt-1 flex items-center gap-1">
                      <Clock size={10} /> Quizzes
                    </span>
                  </div>

                  {/* Tasks Pill */}
                  <div className="p-4 rounded-3xl bg-slate-50 border border-slate-100 flex flex-col justify-between hover:bg-slate-100/80 transition-colors duration-300 cursor-default">
                    <span className="text-3xl font-bold text-slate-700 bento-stat-num">{totalTasks}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mt-1 flex items-center gap-1">
                      <FileText size={10} /> Tasks
                    </span>
                  </div>

                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs font-semibold text-slate-400">
                <span>Active Enrolled Courses:</span>
                <span className="font-bold text-slate-700 text-sm">{totalCourses}</span>
              </div>
            </div>

          </div>

          {courses.length === 0 ? (
            <div className="bento-card p-12 sm:p-16 text-center bento-animate delay-150">
              <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 text-primary border border-primary/10 shadow-sm">
                <Layout size={40} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">No Active Courses</h3>
              <p className="text-slate-500 max-w-md mx-auto text-sm">You must be enrolled in an approved course to see assignments.</p>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="bento-card p-12 text-center bento-animate delay-150">
              <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-slate-400 border border-primary/10 shadow-sm">
                <Search size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">No Courses Found</h3>
              <p className="text-slate-500 text-sm">No registered courses match your search: "{courseSearchTerm}"</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course, index) => {
                const styles = getCourseStyles(index);
                return (
                  <div
                    key={course.courseId}
                    onClick={() => {
                      setSelectedCourseId(course.courseId);
                      setSearchTerm("");
                      if (course.quizzes.length === 0 && course.tasks.length > 0) {
                        setActiveTab("task");
                      } else {
                        setActiveTab("quiz");
                      }
                    }}
                    className="bento-card p-6 relative overflow-hidden flex flex-col justify-between min-h-[250px] cursor-pointer group bento-animate"
                    style={{ animationDelay: `${(index % 6) * 50}ms` }}
                  >
                    {/* Top Accent Gradient strip */}
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${styles.gradient}`} />
                    
                    <div className="pt-2">
                      <div className="flex justify-between items-start mb-4">
                        <div className={`p-3 rounded-2xl ${styles.iconBg} bg-opacity-15 border border-slate-100 shadow-sm`}>
                          <BookOpen size={18} className={styles.textAccent} />
                        </div>
                        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100/50 text-[10px] font-bold rounded-full">
                          Enrolled
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-800 group-hover:text-primary transition-colors duration-300 line-clamp-2 mb-4">
                        {course.courseName}
                      </h3>
                    </div>

                    <div>
                      {/* Quizzes and Tasks Stats */}
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        <div className="p-3 rounded-2xl bg-slate-50/50 border border-slate-100/50 flex flex-col items-center justify-center group-hover:bg-slate-50 transition-colors duration-300">
                          <span className="text-lg font-bold text-slate-700">{course.quizzes.length}</span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">Quizzes</span>
                        </div>
                        <div className="p-3 rounded-2xl bg-slate-50/50 border border-slate-100/50 flex flex-col items-center justify-center group-hover:bg-slate-50 transition-colors duration-300">
                          <span className="text-lg font-bold text-slate-700">{course.tasks.length}</span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">Tasks</span>
                        </div>
                      </div>

                      {/* Footer Link */}
                      <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-primary transition-colors duration-300">View Assignments</span>
                        <ChevronRight size={14} className="text-slate-400 group-hover:text-primary group-hover:translate-x-1.5 transition-all duration-300" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* LEVEL 2: DETAILED ASSIGNMENTS FOR A SELECTED COURSE */
        <div className="space-y-6">
          {/* Header & Back Action */}
          <div className="mb-6">
            <button
              onClick={() => {
                setSelectedCourseId(null);
                setSearchTerm("");
              }}
              className="flex items-center gap-2 text-slate-500 hover:text-primary text-sm font-semibold transition-all bg-transparent border-0 cursor-pointer mb-6 group hover:-translate-x-1 duration-300"
            >
              <ArrowLeft size={16} className="text-slate-450 group-hover:text-primary transition-colors" /> Back to All Courses
            </button>

            {/* Header Box */}
            <div className="bento-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden bento-animate">
              <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
              
              <div className="relative z-10 flex items-center gap-3">
                <div className="p-3.5 bg-primary/10 rounded-2xl text-primary border border-primary/15 shadow-sm flex items-center justify-center">
                  <FileText size={20} className="text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-800 leading-snug">{selectedCourse.courseName}</h1>
                  <p className="text-xs font-medium text-slate-400 mt-0.5">Complete your active practice evaluations and tasks</p>
                </div>
              </div>

              {/* Toolbar */}
              <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
                {/* Search Input */}
                <div className="relative w-full sm:w-64">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Search size={14} />
                  </span>
                  <input
                    type="text"
                    placeholder={activeTab === "quiz" ? "Search quizzes..." : "Search tasks..."}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full border border-slate-200 pl-9 pr-4 py-2.5 rounded-2xl text-xs focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all placeholder-slate-400 text-slate-800 bg-slate-50/50 hover:bg-slate-50"
                  />
                </div>

                {/* Tab Switcher */}
                <div className="flex bg-slate-100 border border-slate-200/60 p-1 rounded-2xl w-full sm:w-fit">
                  <button
                    onClick={() => {
                      setActiveTab("quiz");
                      setSearchTerm("");
                    }}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex-1 sm:flex-initial text-center border-0 ${
                      activeTab === "quiz" 
                        ? "bg-white text-primary shadow-sm" 
                        : "text-slate-500 hover:text-slate-800 hover:bg-white/50"
                    }`}
                  >
                    Quizzes ({selectedCourse.quizzes.length})
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("task");
                      setSearchTerm("");
                    }}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex-1 sm:flex-initial text-center border-0 ${
                      activeTab === "task" 
                        ? "bg-white text-primary shadow-sm" 
                        : "text-slate-500 hover:text-slate-800 hover:bg-white/50"
                    }`}
                  >
                    Tasks ({selectedCourse.tasks.length})
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* QUIZ TAB VIEW */}
          {activeTab === "quiz" && (
            <div className="animate-in fade-in duration-300">
              {selectedCourse.quizzes.length === 0 ? (
                <div className="bento-card p-12 text-center shadow-sm">
                  <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary border border-primary/10">
                    <Layout size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-1">No Quizzes Available</h3>
                  <p className="text-slate-500 text-sm">There are no quizzes created for this course yet.</p>
                </div>
              ) : filteredQuizzes.length === 0 ? (
                <div className="bento-card p-12 text-center shadow-sm">
                  <div className="mx-auto w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
                    <Search size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-1">No Quizzes Found</h3>
                  <p className="text-slate-500 text-sm">No quizzes match your search query: "{searchTerm}"</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredQuizzes.map((assignment, idx) => (
                    <div 
                      key={idx}
                      className={`bento-card p-6 flex flex-col justify-between group bento-animate`}
                      style={{ animationDelay: `${(idx % 6) * 50}ms` }}
                      onClick={() => {
                        if (assignment.isEnabled) {
                          handleStartAssignment(assignment);
                        } else {
                          toast.info("Please watch the course video to at least 90% to unlock this assignment.");
                          navigate(`/student/courses/${assignment.courseId}/curriculam?contentId=${assignment.contentId}`);
                        }
                      }}
                    >
                      <div>
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex flex-wrap gap-2">
                            <div className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100/50 rounded-lg text-[9px] font-bold uppercase tracking-wider flex items-center gap-1">
                              <Check size={10} /> {assignment.questionCount} Questions
                            </div>
                            {assignment.timer > 0 && (
                              <div className="px-2.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-100/50 rounded-lg text-[9px] font-bold uppercase tracking-wider flex items-center gap-1">
                                <Clock size={10} /> {assignment.timer} Min
                              </div>
                            )}
                          </div>
                          <div className={`p-2 rounded-xl border ${
                            assignment.isEnabled 
                              ? "bg-primary/10 text-primary border-primary/10 shadow-sm" 
                              : "bg-amber-50 text-amber-600 border-amber-100/50"
                          }`}>
                            {assignment.isEnabled ? <BookOpen size={16} /> : <Lock size={16} />}
                          </div>
                        </div>

                        <h3 className={`text-base font-bold mb-1 transition-colors leading-snug ${assignment.isEnabled ? "text-slate-800 group-hover:text-primary" : "text-slate-400"}`}>
                          {assignment.contentName}
                        </h3>
                        <p className="text-xs text-slate-400 mb-4 line-clamp-1">
                          {assignment.sectionName}
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between mt-4">
                        {assignment.isEnabled ? (
                          <>
                            <span className="text-xs font-bold text-primary group-hover:text-primary uppercase tracking-wider transition-colors duration-300">Start Practice</span>
                            <ChevronRight size={14} className="text-primary group-hover:translate-x-1.5 transition-all duration-300" />
                          </>
                        ) : (
                          <>
                            <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">Locked (Watch Video)</span>
                            <ChevronRight size={14} className="text-slate-400" />
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TASK TAB VIEW */}
          {activeTab === "task" && (
            <div className="animate-in fade-in duration-300">
              {selectedCourse.tasks.length === 0 ? (
                <div className="bento-card p-12 text-center shadow-sm">
                  <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary border border-primary/10">
                    <Layout size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-1">No Tasks Assigned</h3>
                  <p className="text-slate-500 text-sm">Your instructors have not posted any practice tasks for this course yet.</p>
                </div>
              ) : filteredTasks.length === 0 ? (
                <div className="bento-card p-12 text-center shadow-sm">
                  <div className="mx-auto w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
                    <Search size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-1">No Tasks Found</h3>
                  <p className="text-slate-500 text-sm">No tasks match your search query: "{searchTerm}"</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredTasks.map((task, idx) => {
                    const isSubmitted = !!submissions[task.id];
                    return (
                      <div 
                        key={task.id}
                        onClick={() => openTaskModal(task)}
                        className="bento-card bg-white p-6 shadow-sm group hover:-translate-y-1 hover:shadow-md hover:border-slate-350 transition-all duration-300 cursor-pointer relative overflow-hidden flex flex-col justify-between bento-animate"
                        style={{ animationDelay: `${(idx % 6) * 50}ms` }}
                      >
                        <div>
                          <div className="flex justify-between items-start mb-4">
                            <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider ${
                              isSubmitted 
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-100/50" 
                                : "bg-amber-50 text-amber-700 border border-amber-100/50"
                            }`}>
                              {isSubmitted ? "Submitted" : "Pending"}
                            </span>
                            
                            <div className="flex gap-2">
                              <span className="p-2 bg-primary/10 text-primary border border-primary/10 rounded-xl">
                                <BookOpen size={16} />
                              </span>
                            </div>
                          </div>

                          <h3 className="text-base font-bold text-slate-800 mb-1 leading-snug group-hover:text-primary transition-colors duration-300 line-clamp-2">
                            {task.title}
                          </h3>

                          <p className="text-xs text-slate-450 mb-4 line-clamp-3 leading-relaxed font-medium">
                            {limitTo250Words(task.description)}
                          </p>
                        </div>

                        <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-450 font-bold mt-4">
                          <div className="flex items-center gap-1">
                            <Calendar size={12} className="text-primary" />
                            <span>Due: {task.dueDate}</span>
                          </div>
                          <div className="flex items-center gap-1 text-slate-650">
                            <Award size={12} className="text-primary" />
                            <span>{task.totalMarks} Marks</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Selected Task Details and Submission Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-[99999] bg-slate-950/40 backdrop-blur-md flex items-center justify-center p-4 bento-animate-scale">
          <div className="bg-white/95 backdrop-blur-xl w-full max-w-2xl rounded-[32px] p-8 border border-slate-200/80 shadow-2xl relative max-h-[90vh] overflow-y-auto text-left">
            <button 
              onClick={() => setSelectedTask(null)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition cursor-pointer bg-transparent border-0"
            >
              <X size={18} />
            </button>

            {/* Task Info */}
            <div className="space-y-4 border-b border-slate-100 pb-6 mb-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                  submissions[selectedTask.id] 
                    ? "bg-emerald-50 text-emerald-750 border border-emerald-100/50" 
                    : "bg-amber-50 text-amber-750 border border-amber-100/50"
                }`}>
                  {submissions[selectedTask.id] ? "Submitted Solution" : "Pending Submission"}
                </span>
                <span className="text-[11px] text-slate-400 font-bold flex items-center gap-1">
                  <Calendar size={13} className="text-slate-400" /> Due: {selectedTask.dueDate}
                </span>
                <span className="text-[11px] text-slate-500 font-bold flex items-center gap-1">
                  <Award size={13} className="text-primary" /> {selectedTask.totalMarks} Marks
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-800 leading-snug">
                {selectedTask.title}
              </h2>
              <p className="text-[10px] font-bold text-primary uppercase tracking-[0.25em] leading-none">
                {selectedTask.courseName}
              </p>

              <div className="p-5 bg-slate-50/50 rounded-2xl border border-slate-200/50 text-sm text-slate-600 leading-relaxed whitespace-pre-wrap font-medium">
                {limitTo250Words(selectedTask.description)}
              </div>

              {/* Task resource attachments */}
              <div className="flex flex-wrap gap-4 pt-1">
                {selectedTask.url && (
                  <a 
                    href={selectedTask.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                  >
                    <ExternalLink size={12} /> Open Reference Link
                  </a>
                )}

                {selectedTask.filePath && (
                  <a 
                    href={`http://localhost:8080/api/assignments/tasks/${selectedTask.id}/download`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                  >
                    <Download size={12} /> Download Instructor Document
                  </a>
                )}
              </div>
            </div>

            {/* Submission Form */}
            <form onSubmit={handleTaskSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 tracking-[0.18em] mb-2">
                  Describe Your Completed Work *
                </label>
                <textarea
                  placeholder="Explain how you built the project, details on features, or notes for your grader..."
                  rows={4}
                  value={completedDescription}
                  onChange={(e) => setCompletedDescription(e.target.value)}
                  className="w-full border border-slate-200 rounded-2xl p-3 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none bg-slate-50/30 hover:bg-slate-50/50 transition-all font-medium placeholder-slate-400 text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 tracking-[0.18em] mb-2">
                  Upload Completion File (PDF, DOC, ZIP)
                </label>
                <div className="relative group">
                  <input
                    type="file"
                    id="task-file-input"
                    onChange={(e) => setSubmissionFile(e.target.files[0] || null)}
                    className="hidden"
                  />
                  <label 
                    htmlFor="task-file-input"
                    className="w-full p-4 border border-dashed border-slate-200 hover:border-primary/40 rounded-2xl text-xs font-semibold text-slate-500 bg-slate-50/30 hover:bg-primary/[0.03] cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-2 border-spacing-2"
                  >
                    <Upload size={18} className="text-slate-400 group-hover:text-primary transition-colors" />
                    <span>{submissionFile ? submissionFile.name : "Click to select a file to upload"}</span>
                  </label>
                </div>
                {submissions[selectedTask.id]?.filePath && (
                  <p className="text-[10px] text-emerald-600 font-bold mt-2 flex items-center gap-1">
                    <CheckCircle size={12} /> You have already uploaded a file. Uploading a new file will overwrite it.
                  </p>
                )}
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex justify-between items-center">
                  <span className="block text-[10px] font-bold uppercase text-slate-400 tracking-[0.18em]">
                    Submission Links
                  </span>
                  {links.length < 3 && (
                    <button
                      type="button"
                      onClick={addLinkField}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-primary hover:text-violet-700 cursor-pointer bg-transparent border-0"
                    >
                      <Plus size={12} /> Add Link
                    </button>
                  )}
                </div>
                
                {links.map((link, index) => (
                   <div key={index} className="flex gap-2 items-center">
                     <input
                       type="url"
                       placeholder={`Submission Link #${index + 1} (e.g. GitHub Repository, Live Demo, Google Drive)`}
                       value={link}
                       onChange={(e) => handleLinkChange(index, e.target.value)}
                       className="w-full border border-slate-200 rounded-2xl p-3 text-xs focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none transition-all bg-slate-50/30 hover:bg-slate-50/50 font-medium text-slate-800 placeholder-slate-400"
                     />
                     {links.length > 1 && (
                       <button
                         type="button"
                         onClick={() => removeLinkField(index)}
                         className="p-3 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition cursor-pointer bg-transparent border-0"
                         title="Remove Link"
                       >
                         <X size={16} />
                       </button>
                     )}
                   </div>
                ))}
              </div>

              {/* Form buttons */}
              <div className="flex gap-3 justify-end pt-5 border-t border-slate-100 mt-6">
                <button
                  type="button"
                  onClick={() => setSelectedTask(null)}
                  className="px-5 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition cursor-pointer bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingTask}
                  className="px-6 py-2.5 text-xs font-bold text-white bg-primary hover:bg-violet-600 disabled:bg-violet-300 rounded-xl shadow-md transition cursor-pointer border-0"
                >
                  {submittingTask ? "Submitting..." : submissions[selectedTask.id] ? "Resubmit Solution" : "Submit Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default Assingments;

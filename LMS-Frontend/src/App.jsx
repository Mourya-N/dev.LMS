import { useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import SignUpPage from "./pages/SignUpPage";
import Courses from "./components/orgadmin-components/Courses";
import Assingments from "./components/student-components/Assingments";
import StudentHome from "./pages/student/StudentHome";
import StudentDashboard from "./pages/student/StudentDashboard";
import ProfilePage from "./pages/student/ProfilePage";
import SuperAdminHome from "./pages/super-admin/SuperAdminHome";
import SuperAdminDashboard from "./pages/super-admin/SuperAdminDashboard";
import OrgAdminHome from "./pages/org-admin/OrgAdminHome";
import OrgAdminDashboard from "./pages/org-admin/OrgAdminDashboard";
import InstructorHome from "./pages/instructor/InstructorHome";
import InstructorDashboard from "./pages/instructor/InstructorDashboard";
import ComingSoon from "./components/common-components/ComingSoon";
import AdminRequests from "./components/superadmin-components/AdminRequests";
import { ToastContainer } from "react-toastify";
import AdminBulkRegistration from "./components/superadmin-components/AdminBulkRegistration";
import Students from "./components/orgadmin-components/Students";
import Leaderboard from "./components/student-components/Leaderboard";
import CoursePage from "./components/orgadmin-components/CoursePage";
import CloneCourse from "./components/orgadmin-components/CloneCourse";
import CourseStudents from "./components/orgadmin-components/CourseStudents";
// import VideoLibrary from "./components/orgadmin-components/VideoLibrary";
import StudentData from "./components/student-components/StudentData";
import AddContent from "./components/orgadmin-components/AddContent";
import AddSection from "./components/orgadmin-components/AddSection";
import ViewNotes from "./components/student-components/ViewNotes";
import AddCourse from "./components/orgadmin-components/AddCourse";
import AddOrg from "./components/superadmin-components/AddOrg";
import AdminReg from "./components/superadmin-components/AdminReg";
import Orgs from "./components/superadmin-components/Orgs";
import CourseSyllabus from "./components/orgadmin-components/CourseSyllabus";
import ProtectedRoute from "./components/common-components/ProtectedRoute";
import OpeningScreen from "./pages/opening-window/OpeningScreen";
import InterviewPage from "./pages/student/InterviewPage";
import Home from "./pages/Home";
import HomeForOrg from "./pages/HomeForOrg";
import LoginStudent from "./components/Login-Form/LoginStudent";
import LoginAdmin from "./components/Login-Form/LoginAdmin";
import QuestionBank from "./components/orgadmin-components/Exam-management/QuestionBank";
import SuperCourses from "./components/superadmin-components/SuperCourses";
import SuperAdminStorage from "./components/superadmin-components/SuperAdminStorage";
import ExamCreationPage from "./components/orgadmin-components/Exam-management/ExamCreationPage";
import ExamsAvailable from "./components/orgadmin-components/Exam-management/ExamsAvailable";
import Question from "./components/orgadmin-components/Exam-management/Question";
import ExamPage from "./components/orgadmin-components/Exam-management/ExamPage";
import CreateQuestion from "./components/orgadmin-components/Exam-management/CreateQuestion";
import StudentCourses from "./components/student-components/StudentCourses";
import StudentActiveCourses from "./components/student-components/StudentActiveCourses";
import CourseDetailsStudent from "./components/student-components/CourseDetailsStudent";
import AvailableExams from "./components/student-components/Exams/AvailableExams";
import AttemptExamPage from "./components/student-components/Exams/AttemptExamPage";
import VideoLibrary from "./components/orgadmin-components/Cloud-management/VideoLibrary";
import GoLive from "./components/orgadmin-components/Cloud-management/GoLive";
import PaymentSuccessful from "./components/student-components/Courses/PaymentSuccessful";
import CourseCurriculam from "./components/student-components/Courses/CourseCurriculam";
import Curriculam from "./components/student-components/Courses/Curriculam";
import ExamInstructions from "./components/student-components/Exams/ExamInstructions";
import MangAndMnc from "./components/orgadmin-components/MaangAndMnc";
import MaangMnc from "./components/student-components/MaangMnc";
import ResumeBuilderPage from "./components/student-components/resume-builder/ResumeBuilderPage";
import CodingLab from "./components/student-components/CodingLab/index";
import CodingLabAdmin from "./components/orgadmin-components/Codinglab-management/index";
import AttemptAssignment from "./components/student-components/AttemptAssignment";
import { Dashboard } from "./components/orgadmin-components/Community/pages/dashboard";
import { AnnouncementsPage } from "./components/orgadmin-components/Community/pages/announcements";
import AdminAssignments from "./components/orgadmin-components/AdminAssignments";
import CommunityPage from "./components/student-components/community/CommunityPage";

import CreateAssignmentPage from "./components/orgadmin-components/CreateAssignmentPage";


import ExamReports from "./components/orgadmin-components/Exam-management/ExamReports";
import AssignmentReports from "./components/orgadmin-components/Exam-management/AssignmentReports";
import OrgLogoSettings from "./components/orgadmin-components/OrgLogoSettings";
import StudentJobs from "./components/student-components/Jobs/StudentJobs";
import AppliedJobs from "./components/student-components/Jobs/AppliedJobs";
import SavedJobs from "./components/student-components/Jobs/SavedJobs";
import JobDetail from "./components/student-components/Jobs/JobDetail";
import ManualApply from "./components/student-components/Jobs/ManualApply";
import JobsPage from "./components/orgadmin-components/Jobs/JobsPage";
import CookieConsentBanner from "./components/common-components/CookieConsentBanner";
import StudentCertificates from "./pages/student/StudentCertificates";
import OrgAdminCertificates from "./pages/org-admin/OrgAdminCertificates";
import CertificateRequests from "./pages/org-admin/CertificateRequests";
import OrgAdminPayments from "./pages/org-admin/OrgAdminPayments";
import OrgAdminPaymentConfig from "./pages/org-admin/OrgAdminPaymentConfig";
import ResetPasswordPage from "./pages/ResetPasswordPage";


function App() {
  useEffect(() => {
    const isDark = localStorage.getItem("theme") === "dark";
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  return (
    <>
      <Routes>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/orghome" element={<HomeForOrg />} />
        <Route path="/" element={<Home />} />
        <Route path="/open-screen" element={<OpeningScreen />} />
        <Route path="/login/admin" element={<LoginAdmin />} />
        <Route path="/login/student" element={<LoginStudent />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/courses/:id" element={<CourseDetailsStudent isPublic={true} />} />

        {/* <Route path="/demo" element={<StudentHome />}>
            <Route index element={<StudentDashboard />} />
            <Route path="assignments" element={<Assingments />} />
            <Route path="exams" element={<ComingSoon />} />
            <Route path="interviews" element={<InterviewPage />} />
            <Route path="courses" element={<ComingSoon />} />
            <Route path="profile" element={<ComingSoon />} />
            <Route path="calendar" element={<ComingSoon />} />
            <Route path="resume-builder" element={<ComingSoon />} />
            <Route path="certificates" element={<ComingSoon />} />
            <Route path="settings" element={<ComingSoon />} />
          </Route> */}


        {/* Student Routes */}
        <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>
          <Route path="/student" element={<StudentHome />}>
            <Route index element={<StudentDashboard />} />
            <Route path="assignments" element={<Assingments />} />
            <Route path="assignments/attempt/:contentId" element={<AttemptAssignment />} />
            <Route path="exams" element={<AvailableExams />} />
            <Route path="exams/:eId/result" element={<AvailableExams />} />
            <Route path="exams/attempt-exam/:eId" element={<AttemptExamPage />} />
            <Route path="exams/exam-instructions/:eId" element={<ExamInstructions />} />
            <Route path="interviews" element={<InterviewPage />} />
            <Route path="active-courses" element={<StudentActiveCourses />} />
            <Route path="courses" element={<StudentCourses />} />
            <Route path="courses/:id" element={<CourseDetailsStudent />} />
            <Route path="courses/:id/curriculam" element={<Curriculam />} />
            <Route path="courses/:id/pay-success" element={<PaymentSuccessful />} />
            <Route path="maang" element={<MaangMnc />} />
            <Route path="community" element={<CommunityPage />} />
            <Route path="jobs" element={<StudentJobs />} />
            <Route path="jobs/applied" element={<AppliedJobs />} />
            <Route path="jobs/saved" element={<SavedJobs />} />
            <Route path="jobs/:id" element={<JobDetail />} />
            <Route path="jobs/:id/apply-manual" element={<ManualApply />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="calendar" element={<ComingSoon />} />
            <Route path="coding-lab/*" element={<CodingLab />} />
            <Route path="resume-builder" element={<ResumeBuilderPage />} />
            <Route path="certificates" element={<StudentCertificates />} />
            <Route path="settings" element={<ComingSoon />} />
          </Route>
        </Route>


        {/* Super Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={["SUPER_ADMIN"]} />}>
          <Route path="/superadmin" element={<SuperAdminHome />}>
            <Route index element={<SuperAdminDashboard />} />
            <Route path="org-admins" element={<AdminRequests />} />
            <Route path="courses" element={<SuperCourses />} />
            <Route path="organizations" element={<Orgs />} />
            <Route path="organizations/addorg" element={<AddOrg />} />
            <Route path="organizations/addadmin/:orgId" element={<AdminReg />} />
            <Route path="organizations/addadmin-bulk/:orgId" element={<AdminBulkRegistration />} />
            <Route path="storage" element={<SuperAdminStorage />} />
            <Route path="settings" element={<ComingSoon />} />
          </Route>
        </Route>



        {/* Org Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={["ORG_ADMIN"]} />}>
          <Route path="/orgadmin" element={<OrgAdminHome />}>
            <Route index element={<OrgAdminDashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="students/:sId" element={<StudentData />} />
            <Route path="leaderboard" element={<Leaderboard />} />
            <Route path="payments" element={<OrgAdminPayments />} />
            <Route path="payments/reports" element={<OrgAdminPayments />} />
            <Route path="payments/configuration" element={<OrgAdminPaymentConfig />} />
            <Route path="courses" element={<Courses />} />
            <Route path="courses/clone" element={<CloneCourse />} />
            <Route path="courses/addcourse" element={<AddCourse />} />
            <Route path="courses/:cId" element={<CoursePage />} />
            <Route path="courses/:cId/students" element={<CourseStudents />} />
            <Route path="courses/:cId/assignments" element={<AdminAssignments />} />
            <Route path="update-course/:cId" element={<AddCourse />} />
            <Route path="courses/:cId/add-content" element={<AddContent />} />
            <Route path="courses/:cId/add-section" element={<AddSection />} />
            <Route path="courses/:cId/go-live" element={<GoLive />} />
            <Route path="courses/:cId/syllabus" element={<CourseSyllabus />} />
            <Route path="courses/:cId/syllabus/:contentId/assignments" element={<CreateAssignmentPage />} />
            <Route path="exams" element={<ExamsAvailable />} />
            <Route path="exams/:eid" element={<ExamPage />} />
            <Route path="exams/create-exam" element={<ExamCreationPage />} />
            <Route path="question-bank" element={<QuestionBank />} />
            <Route path="question-bank/create-question" element={<CreateQuestion />} />
            <Route path="question-bank/:qid" element={<Question />} />
            <Route path="reports/exams" element={<ExamReports />} />
            <Route path="reports/assignments" element={<AssignmentReports />} />
            <Route path="video-library" element={<VideoLibrary />} />
            <Route path="maang" element={<MangAndMnc />} />
            <Route path="community" element={<Dashboard />} />
            <Route path="community/announcements" element={<AnnouncementsPage />} />
            <Route path="coding-lab/*" element={<CodingLabAdmin />} />
            <Route path="jobs" element={<JobsPage />} />
            <Route path="certificates" element={<OrgAdminCertificates />} />
            <Route path="certificates/requests" element={<CertificateRequests />} />
            <Route path="support" element={<ComingSoon />} />
            <Route path="analytics" element={<ComingSoon />} />
            <Route path="settings" element={<ComingSoon />} />
            <Route path="branding" element={<OrgLogoSettings />} />
          </Route>
        </Route>



        {/* Instructor Routes */}
        <Route element={<ProtectedRoute allowedRoles={["instructor"]} />}>
          <Route path="/instructor" element={<InstructorHome />}>
            <Route index element={<InstructorDashboard />} />
            <Route path="my-courses" element={<Courses />} />
            <Route path="students" element={<ComingSoon />} />
            <Route path="assessments" element={<ComingSoon />} />
            <Route path="live-class" element={<ComingSoon />} />
            <Route path="grades" element={<ComingSoon />} />
            <Route path="schedule" element={<ComingSoon />} />
            <Route path="settings" element={<ComingSoon />} />
          </Route>
        </Route>
        <Route path="/view-notes" element={<ViewNotes />} />

      </Routes>
      <CookieConsentBanner />
      <ToastContainer position="top-right" autoClose={2000} />
    </>
  );
}

export default App;

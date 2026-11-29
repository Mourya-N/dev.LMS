import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getExamById } from "../../../services/OrgAdminService";
import QuestionCard from "./QuestionCard";
import {
  CircleAlert,
  FilePenLine,
  Play,
  Clock,
  ListChecks,
  Settings,
  CalendarDays,
  Eye,
  Square,
  Shield,
  LaptopMinimal,
  NotepadText,
  Zap,
  Users,
  FileUser,
  ArrowDownToLine,
  ArrowLeft,
} from "lucide-react";
function ExamPage() {
  const { eid } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);

  const fetchExam = async (eid) => {
    try {
      const response = await getExamById(eid);
      console.log(response.data);
      setExam(response.data);
    } catch (error) {
      console.error("Error fetching exam", error);
      alert("Failed to fetch exam");
    }
  };

  useEffect(() => {
    fetchExam(eid);
  }, [eid]);

  if (!exam) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-gray-500 text-lg animate-pulse">
          Loading exam details...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      {/* Back Button */}
      <button
        onClick={() => navigate("/orgadmin/exams")}
        className="mb-6 text-sm text-slate-500 hover:text-primary flex items-center gap-1.5 bg-transparent border-0 cursor-pointer transition-colors font-medium"
      >
        <ArrowLeft size={16} /> Back to Exams
      </button>

      {/* Exam Header */}
      <div className="flex justify-between items-center bg-white rounded-xl p-6 myshadow">
        <div>
          <h1 className="text-2xl font-semibold text-black mb-1">
            {exam.title}
          </h1>
          <p className="text-black">{exam.description}</p>
        </div>
        <div className="flex gap-3 items-center">
          <button
            onClick={() =>
              navigate("/orgadmin/exams/create-exam", {
                state: { mode: "edit", examId: exam.id, exam },
              })
            }
            className="rounded-3xl border px-3 py-1.5 bg-white flex items-center gap-1 text-xs text-primary border-violet-400"
          >
            <FilePenLine color="#9D5CFF" size={16} /> Edit Exam
          </button>
          <button className="rounded-3xl border px-3 py-1.5 bg-primary/90 flex items-center gap-1 text-xs text-white border-violet-400">
            <Play color="white" size={16} /> Start Exam
          </button>
        </div>
      </div>

      {/* Exam Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {/* Basic Details */}
        <div className="bg-white rounded-2xl myshadow p-4">
          <div className="flex items-center gap-3 mb-4">
            <div>
              <CircleAlert color="#9D5CFF" />
            </div>
            <h3 className="font-bold">Basic Details</h3>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 font-semibold text-sm">
            <div className="flex gap-2 items-center">
              <p className="">MODE</p>
              <span className="px-3 py-1 text-xs rounded-lg bg-[#6E3DB8] text-white">
                {exam.examMode}
              </span>
            </div>
            <div className="flex gap-2 items-center">
              <p className="">TYPE</p>
              <span className="px-3 py-1 text-xs rounded-lg bg-[#BEC7FF] text-[#3343B9] font-medium">
                {exam.type}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <p className=" flex items-center gap-2">Duration</p>
              <p className="font-medium flex gap-2 items-center">
                <Clock size={18} /> {exam.durationMinutes} minutes
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <p className=" flex items-center gap-2">Max Attempts</p>
              <p className="font-medium">{exam.maxAttempts}</p>
            </div>
          </div>
        </div>

        {/* Scoring & Assessment */}
        <div className="bg-white rounded-2xl myshadow p-4 font-semibold">
          <div className="flex items-center gap-3 mb-4">
            <div>
              <ListChecks color="#9D5CFF" />
            </div>
            <h3 className="font-bold">Scoring & Assessment</h3>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div className="flex flex-col gap-1">
              <p className=" flex items-center gap-2">Total Marks</p>
              <p className="font-medium flex gap-2 items-center">
                {exam.totalMarks}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <p className=" flex items-center gap-2">Passing Percentage</p>
              <p className="font-medium">{exam.passingPercentage}%</p>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm flex items-center justify-between">
              Passing Threshold <span className="text-purple-600">25 / 50</span>
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
              <div className="bg-primary h-2.5 rounded-full w-1/2"></div>
            </div>
          </div>
        </div>

        {/* Exam Settings */}
        <div className="bg-white rounded-2xl myshadow p-4 mt-3">
          <div className="flex items-center gap-3 mb-4">
            <div>
              <Settings color="#9D5CFF" />
            </div>
            <h3 className="font-bold">Exam Settings</h3>
          </div>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            <div className="flex items-center justify-between px-3 py-5 rounded-xl bg-[#F1EAFF] border border-[#DBC9FF]">
              <div className="flex items-center gap-3">
                <div className="bg-primary p-1 rounded-full inline-block">
                  <Eye color="white" />
                </div>
                <div>
                  <p className="font-medium ">Exam Visibility</p>
                  <p className=" text-xs">Who can see this exam</p>
                </div>
              </div>
              <span className="px-5 py-1 text-xxs rounded-full bg-primary text-white">
                {exam.visibility}
              </span>
            </div>
            <div className="flex items-center justify-between px-3 py-5 rounded-xl bg-[#FFEEEE] border border-[#FFD7D7]">
              <div className="flex items-center gap-3">
                <div className="bg-[#EB5757] p-1 rounded-full inline-block">
                  <Shield color="white" />
                </div>
                <div>
                  <p className="font-medium ">Proctoring</p>
                  <p className=" text-xs">Monitor students during exam</p>
                </div>
              </div>
              <span className="px-5 py-1 text-xxs rounded-full bg-[#EB5757] text-white">
                DISABLED
              </span>
            </div>
            <div className="flex items-center justify-between px-3 py-5 rounded-xl bg-[#E3EFFF] border border-[#92C1FA]">
              <div className="flex items-center gap-3">
                <div className="bg-[#3B82F6] p-1 rounded-full inline-block">
                  <LaptopMinimal color="white" />
                </div>
                <div>
                  <p className="font-medium ">Tab Switching</p>
                  <p className=" text-xs">
                    Allow switching between browser tabs
                  </p>
                </div>
              </div>
              <span className="px-5 py-1 text-xxs rounded-full bg-[#3B82F6] text-white">
                RESTRICTED
              </span>
            </div>
          </div>
        </div>

        {/* Schedule */}
        <div className="bg-white rounded-2xl myshadow p-4 mt-3">
          <div className="flex items-center gap-3 mb-4">
            <div>
              <CalendarDays color="#9D5CFF" />
            </div>
            <h3 className="font-bold">Schedule</h3>
          </div>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            <div className="px-3 py-5 rounded-xl bg-[#F1EAFF] border border-[#DBC9FF] flex items-center justify-between">
              <div>
                <p className="font-medium text-xs">Start Time</p>
                <p className=" text-sm font-bold">8/12/2025, 2:26:00 AM</p>
              </div>
              <div className="border-1 border-primary p-1 rounded-full inline-block">
                <Play size={10} color="#9D5CFF" />
              </div>{" "}
            </div>
            <div className="px-3 py-5 rounded-xl bg-[#FFEEEE] border border-[#FFD7D7] flex items-center justify-between">
              <div>
                <p className="font-medium text-xs">End Time</p>
                <p className="text-sm font-bold">8/12/2025, 3:27:00 AM</p>
              </div>
              <div className="border-1 border-[#EB5757] p-1 rounded-full inline-block">
                <Square size={10} color="#EB5757" />
              </div>
            </div>
            <div className="px-3 py-5 rounded-xl text-center bg-[#E3EFFF] border border-[#92C1FA]">
              <p className="text-blue-600">Time Remaining</p>
              <p className="text-2xl text-blue-700">Exam Ended</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-4 mt-7 myshadow">
        <div className="flex items-center gap-3 mb-3">
          <div>
            <Zap color="#9D5CFF" />
          </div>
          <h3 className="font-bold">Quick Actions</h3>
        </div>
        <div className="flex gap-5 justify-between mt-6 mb-2 text-sm font-semibold">
          <div className="flex flex-1 gap-3 px-6 py-4 rounded-lg items-center myshadow">
            <div className="bg-[#3B82F6] p-2 rounded-full">
              <Users color="white" size={18} />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="">View Participants</h3>
              <p className="text-xs text-gray-500">Manage Enrolled students</p>
            </div>
          </div>
          <div className="flex flex-1 gap-3 px-6 py-4 rounded-lg items-center myshadow">
            <div className="bg-[#12ab21] p-2 rounded-full">
              <FileUser color="white" size={18} />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="">View Results</h3>
              <p className="text-xs text-gray-500">
                Check perfomance analytics
              </p>
            </div>
          </div>
          <div className="flex flex-1 gap-3 px-6 py-4 rounded-lg items-center myshadow">
            <div className="bg-primary p-2 rounded-full">
              <ArrowDownToLine color="white" size={18} />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="">Export Data</h3>
              <p className="text-xs text-gray-500">Download exam reports</p>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-white rounded-xl p-4 mt-6 myshadow">
        <div className="flex items-center gap-3 mb-3">
          <div>
            <NotepadText color="#9D5CFF" />
          </div>
          <h3 className="font-bold">Instructions</h3>
        </div>
        <p className="text-gray-700 leading-relaxed">{exam.instructions}</p>
      </div>

      {/* Questions */}
      <div className="bg-white rounded-xl p-4 mt-6 myshadow">
        <div className="flex items-center gap-3 mb-6">
          <div>
            <ListChecks color="#9D5CFF" />
          </div>
          <h3 className="font-bold">Questions(4)</h3>
        </div>
        {exam.questions?.length > 0 ? (
          <ul className="space-y-4">
            {exam.questions.map((q, idx) => (
              <QuestionCard key={q.questionId} question={q} index={idx} />
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 italic">No questions added yet.</p>
        )}
      </div>
    </div>
  );
}

// Small reusable detail component
// const Detail = ({ label, value }) => (
//   <p className="bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
//     <strong className="text-gray-800">{label}:</strong>{" "}
//     <span className="text-gray-600">{value}</span>
//   </p>
// );

export default ExamPage;

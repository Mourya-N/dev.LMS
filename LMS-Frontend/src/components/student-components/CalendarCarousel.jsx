import React, { useRef, useState, useEffect } from "react";
import dayjs from "dayjs";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ClassSchedule from "./ClassSchedule";
import { useAuth } from "../../context/AuthContext";
import { getActiveCoursesById, getContents, getCourseById } from "../../services/StudentService";

function CalendarCarousel() {
  const today = dayjs();
  const scrollRef = useRef(null);
  const { studentAuth } = useAuth();
  const uId = studentAuth?.userId;

  const [selectedDate, setSelectedDate] = useState(today);
  const [currentMonth, setCurrentMonth] = useState(today.month());
  const [currentYear, setCurrentYear] = useState(today.year());
  const [liveClasses, setLiveClasses] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch actual live classes started by admin in enrolled courses
  useEffect(() => {
    const fetchLiveClasses = async () => {
      if (!uId) return;
      try {
        const enrollRes = await getActiveCoursesById(uId);
        const enrollments = Array.isArray(enrollRes.data) ? enrollRes.data : [];
        const approved = enrollments.filter(
          (e) => (e.status || "").toUpperCase() === "APPROVED"
        );

        const fetchedLive = [];

        await Promise.all(
          approved.map(async (enrollment) => {
            try {
              const courseRes = await getCourseById(enrollment.courseId);
              const courseName =
                courseRes.data?.title ||
                courseRes.data?.courseName ||
                `Course ${enrollment.courseId}`;

              const contentsRes = await getContents(enrollment.courseId);
              const contents = Array.isArray(contentsRes.data) ? contentsRes.data : [];

              // Filter only published live items that have a stream URL active
              const activeLive = contents.filter(
                (c) =>
                  c.contentType === "LIVE" &&
                  c.videoUrl &&
                  c.videoUrl.trim() !== ""
              );

              activeLive.forEach((item) => {
                fetchedLive.push({
                  id: item.id,
                  title: item.title,
                  type: "Live Class",
                  time: "Live Now",
                  instructor: item.description || `Live class for ${courseName}`,
                  buttonText: "Join Now",
                  buttonType: "primary",
                  videoUrl: item.videoUrl,
                  courseName: courseName,
                });
              });
            } catch (err) {
              console.error("Error fetching course live contents:", enrollment.courseId, err);
            }
          })
        );

        setLiveClasses(fetchedLive);
      } catch (err) {
        console.error("Error retrieving active live classes:", err);
      }
    };

    fetchLiveClasses();
    // Poll every 10 seconds to keep live classes updated in real-time
    const interval = setInterval(fetchLiveClasses, 10000);
    return () => clearInterval(interval);
  }, [uId]);

  useEffect(() => {
    // Scroll active date card into view
    const el = scrollRef.current?.querySelector(".today-date");
    const wrap = scrollRef.current;
    if (wrap && el) {
      const off = el.offsetLeft;
      const cw = wrap.offsetWidth;
      const ew = el.offsetWidth;
      wrap.scrollLeft = off - cw / 2 + ew / 2;
    }
  }, [currentMonth, currentYear]);

  const current = dayjs()
    .year(currentYear)
    .month(currentMonth)
    .startOf("month");

  const days = Array.from({ length: current.daysInMonth() }, (_, i) =>
    current.add(i, "day")
  );

  const isToday = (d) => d.isSame(today, "day");
  const isSelected = (d) => d.isSame(selectedDate, "day");

  // Map live classes to today's date list
  const getEventDetails = () => {
    const isSelectedToday = selectedDate.isSame(today, "day");
    const classDetails = {};
    if (isSelectedToday) {
      const todayKey = today.format("YYYY-MM-DD");
      classDetails[todayKey] = liveClasses;
    }
    return classDetails;
  };

  const activeEventDetails = getEventDetails();

  return (
    <div className="w-full mx-auto my-4 relative font-inter bg-white bento-card flex flex-col min-h-0 h-[380px] lg:h-[410px] p-5 gap-3">
      {/* Header Dropdown */}
      <div className="flex justify-between items-center flex-shrink-0 px-2 pt-1">
        <div className="relative">
          <select
            value={currentMonth}
            onChange={(e) => {
              setCurrentMonth(parseInt(e.target.value));
            }}
            className="appearance-none bg-white border border-slate-200 rounded-xl px-4 py-1.5 pr-10 text-xs font-bold text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i}>
                {dayjs().month(i).format("MMMM")}, {currentYear}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Calendar Row */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-2 flex-shrink-0 px-2 no-scrollbar scroll-smooth"
      >
        {days.map((date) => {
          const key = date.format("YYYY-MM-DD");
          const isSelectedDayToday = date.isSame(today, "day");
          const classCount = isSelectedDayToday ? liveClasses.length : 0;
          const selected = isSelected(date);
          const todayMatch = isToday(date);
          return (
            <div
              key={key}
              onClick={() => setSelectedDate(date)}
              className={`w-24 flex-shrink-0 rounded-2xl p-2.5 text-center border cursor-pointer transition-all duration-200 flex flex-col justify-between h-24
                ${
                  selected
                    ? "bg-primary text-white border-transparent shadow-sm"
                    : "bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 shadow-sm"
                } ${todayMatch ? "today-date" : ""}`}
            >
              <p className={`text-[9px] font-bold uppercase tracking-wider ${selected ? "text-primary-foreground/80" : "text-slate-400"}`}>
                {date.format("ddd")}
              </p>
              <p className="text-2xl font-bold my-0.5 tracking-tight">
                {date.date()}
              </p>
              <p className={`text-[9px] font-bold ${selected ? "text-primary-foreground/80" : "text-slate-500"}`}>
                {classCount} Events
              </p>
            </div>
          );
        })}
      </div>

      {/* Navigation arrows & Pill index indicator */}
      <div className="flex justify-between items-center flex-shrink-0 px-4 mt-0.5">
        <button
          onClick={() => {
            if (scrollRef.current) scrollRef.current.scrollLeft -= 200;
          }}
          className="p-1 text-slate-700 hover:text-primary active:scale-95 transition-all cursor-pointer bg-transparent border-0 outline-none"
          aria-label="Scroll left"
        >
          <ChevronLeft size={18} strokeWidth={2.5} />
        </button>

        {/* Grey pill slider bar */}
        <div className="w-12 h-1 bg-slate-300 rounded-full"></div>

        <button
          onClick={() => {
            if (scrollRef.current) scrollRef.current.scrollLeft += 200;
          }}
          className="p-1 text-slate-700 hover:text-primary active:scale-95 transition-all cursor-pointer bg-transparent border-0 outline-none"
          aria-label="Scroll right"
        >
          <ChevronRight size={18} strokeWidth={2.5} />
        </button>
      </div>

      {/* Class Details — fill & scroll */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2 no-scrollbar">
        <ClassSchedule selectedDate={selectedDate} classData={activeEventDetails} />
      </div>
    </div>
  );
}

export default CalendarCarousel;

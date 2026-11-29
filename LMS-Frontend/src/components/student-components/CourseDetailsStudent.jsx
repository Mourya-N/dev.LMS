import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import HomeNavbar from "../Home-components/HomeNavbar";
import { limitTo250Words } from "../../utils/textUtils";
import {
  getCourseById,
  getActiveCoursesById,
  getSections,
  createOrder,
  getReviews,
  addReview,
  updateReview,
  getOrgPaymentKey,
  getAllCourses,
  getCourseEnrollments,
} from "../../services/StudentService";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import {
  Star,
  Users,
  Tag,
  BookOpen,
  CircleCheckBig,
  Target,
  MessageSquareCode,
  GraduationCap,
  MonitorSmartphone,
} from "lucide-react";
import { getFaq, getInstructors, getOutcomes } from "../../services/OrgAdminService";
import SectionCard from "./SectionCard";
import PaymentSuccessful from "./Courses/PaymentSuccessful";
import RelatedCourseCard from "./Courses/RelatedCourseCard";
import PayNowModal from "./Courses/PayNowModal";
//import PayNowModal from "../../components/payments/PayNowModal";

const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_T4yBcTssL81wHv";

function CourseDetailsStudent({ isPublic }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const { studentAuth } = useAuth();

  const [course, setCourse] = useState({});
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrollmentCount, setEnrollmentCount] = useState(0);
  const [relatedCourses, setRelatedCourses] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");

  const [instructors, setInstructors] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [outcomes, setOutcomes] = useState([]);
  const [sections, setSections] = useState([]);

  const [reviews, setReviews] = useState([]);
  const [showAddReviewModal, setShowAddReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);

  // Payment states
  const [successPaymentModal, setSuccessPaymentModal] = useState(false);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [order, setOrder] = useState(null); // { id, amount, currency }
  const [orderError, setOrderError] = useState("");
  const [orderId, setOrderId] = useState(null); // passed to PaymentSuccessful

  // ----- Data fetching -----
  const fetchRelatedCourses = async (orgId, category, currentCourseId) => {
    try {
      const response = await getAllCourses(orgId);
      const all = response.data || [];
      const filtered = all.filter(
        (c) => c.category === category && String(c.id) !== String(currentCourseId)
      );
      setRelatedCourses(filtered);
    } catch (error) {
      console.error("Error fetching related courses:", error);
    }
  };

  const fetchEnrollmentCount = async () => {
    if (!id) return;
    try {
      const response = await getCourseEnrollments(id);
      setEnrollmentCount(response.data ? response.data.length : 0);
    } catch (error) {
      console.error("Error fetching enrollment count:", error);
    }
  };

  const fetchCourse = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [{ data: courseData }, enrolledResponse] = await Promise.all([
        getCourseById(id),
        studentAuth?.userId
          ? getActiveCoursesById(studentAuth.userId)
          : Promise.resolve({ data: [] }),
      ]);

      setCourse(courseData);
      const alreadyEnrolled = (enrolledResponse.data || []).some(
        (en) =>
          String(en.courseId) === String(id) &&
          (en.status || "").toUpperCase() === "APPROVED"
      );
      setIsEnrolled(alreadyEnrolled);
      
      if (courseData.organizationId) {
        fetchRelatedCourses(courseData.organizationId, courseData.category, id);
      }
      fetchEnrollmentCount();
    } catch (error) {
      console.error("Error while fetching course", error);
      toast.error("Failed to load course details");
    } finally {
      setLoading(false);
    }
  };

  const fetchInstructors = async () => {
    try {
      const response = await getInstructors(id);
      setInstructors(response.data);
    } catch (error) {
      console.error("Error fetching instructors", error);
    }
  };

  const fetchFaqs = async () => {
    try {
      const response = await getFaq(id);
      setFaqs(response.data);
    } catch (error) {
      console.error("Error fetching FAQs:", error);
    }
  };

  const fetchOutcomes = async () => {
    try {
      const response = await getOutcomes(id);
      setOutcomes(response.data);
    } catch (error) {
      console.error("Error fetching outcomes:", error);
      toast.error("Failed to fetch outcomes");
    }
  };

  const fetchSections = async () => {
    try {
      const response = await getSections(id);
      setSections(response.data);
    } catch (error) {
      console.error("Error fetching sections:", error);
    }
  };

  const fetchReviews = async () => {
    if (!id) return;
    try {
      const response = await getReviews(id);
      setReviews(response.data || []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      toast.warning("Please write a comment.");
      return;
    }
    try {
      setSubmittingReview(true);
      if (editingReviewId) {
        await updateReview(editingReviewId, {
          rating: reviewRating,
          comment: reviewComment,
          studentId: studentAuth?.userId,
        });
        toast.success("Review updated successfully!");
      } else {
        await addReview(id, {
          rating: reviewRating,
          comment: reviewComment,
          studentId: studentAuth?.userId,
        });
        toast.success("Thank you for your review!");
      }
      setReviewComment("");
      setReviewRating(5);
      setEditingReviewId(null);
      setShowAddReviewModal(false);
      fetchReviews();
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error(editingReviewId ? "Failed to update review." : "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  useEffect(() => {
    fetchCourse();
    fetchInstructors();
    fetchFaqs();
    fetchOutcomes();
    fetchSections();
    fetchReviews();
    // Reset any old order when course changes
    setOrder(null);
    setOrderId(null);
    setPayModalOpen(false);
    setOrderError("");
  }, [id, studentAuth?.userId]);

  // ----- Razorpay loader -----
  const loadRazorpay = () =>
    new Promise((resolve, reject) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => reject(new Error("Razorpay SDK failed to load"));
      document.body.appendChild(script);
    });

  // ----- Buy Now: create order once & open small modal -----
  const handleBuyNow = async () => {
    if (!studentAuth?.userId) {
      navigate("/login/student");
      return;
    }
    if (isEnrolled || isPaying || creatingOrder) return;

    if (course.isFree || Number(course.price) === 0) {
      setSuccessPaymentModal(true);
      return;
    }

    try {
      setOrderError("");
      // Create order only if we don't already have one
      if (!order?.id) {
        setCreatingOrder(true);
        const amountPaise = Math.round(Number(course.price));
        const receipt = `rcpt_${studentAuth?.userId}_${course.id}_${Date.now()}`;

        const { data: createdOrder } = await createOrder({
          userId: studentAuth?.userId,
          courseId: course.id,
          amount: amountPaise,
          currency: "INR",
          receipt,
          organizationId: course.organizationId,
        });

        if (!createdOrder?.id) {
          toast.error("Failed to create payment order");
          setCreatingOrder(false);
          return;
        }
        setOrder(createdOrder);
        setOrderId(createdOrder.id);
        setCreatingOrder(false);
      }

      // Open small modal
      setPayModalOpen(true);
    } catch (e) {
      console.error(e);
      setCreatingOrder(false);
      setOrderError("Failed to initialize order. Please try again.");
    }
  };

  // ----- Pay Now: open Razorpay with SAME order id -----
  const openRazorpayCheckout = async () => {
    if (!order?.id) {
      setOrderError("No order found. Please click Buy Now again.");
      return;
    }
    try {
      setIsPaying(true);
      await loadRazorpay();

      let activeRazorpayKey = RAZORPAY_KEY;
      if (course.organizationId) {
        try {
          const keyRes = await getOrgPaymentKey(course.organizationId);
          if (keyRes.data) {
            activeRazorpayKey = keyRes.data;
          }
        } catch (keyErr) {
          console.error("Failed to load organization custom Razorpay key, falling back", keyErr);
        }
      }

      const rzp = new window.Razorpay({
        key: activeRazorpayKey,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "LMS Payment",
        description: "Course Enrollment",
        order_id: order.id, // reuse same order id on retries
        prefill: {
          name: studentAuth?.name || "Student",
          email: studentAuth?.email || "student@example.com",
        },
        handler: () => {
          setIsPaying(false);
          setPayModalOpen(false);
          setSuccessPaymentModal(true); // continue existing success flow
        },
        theme: { color: "#3399cc" },
        modal: {
          ondismiss: () => {
            // User closed the Razorpay popup; keep small modal open
            setIsPaying(false);
          },
        },
      });

      rzp.on("payment.failed", () => {
        // Keep the mini modal open so the user can retry with SAME order
        setIsPaying(false);
        setOrderError("Payment failed. You can retry with the same order.");
        toast.error("Payment failed. Please try again.");
      });

      rzp.open();
    } catch (e) {
      console.error(e);
      setIsPaying(false);
      setOrderError("Payment failed to initialize. Please try again.");
    }
  };

  // ----- Local card components -----
  function Tags({ tag }) {
    return (
      <div className="flex gap-1 items-center mt-2 bg-purple-50 text-primary border border-purple-100/40 rounded-full px-3 py-1 text-xs font-semibold shadow-sm">
        <Tag size={13} />
        <span>{tag}</span>
      </div>
    );
  }

  function InstructorCard({ instructor }) {
    return (
      <div className="flex items-center gap-4 p-4 bg-white/60 border border-purple-50/50 rounded-xl shadow-sm">
        <img
          src={instructor.profileImageUrl || "/avatar-placeholder.png"}
          alt={instructor.name}
          className="w-16 h-16 rounded-full object-cover border-2 border-purple-100"
        />
        <div>
          <h3 className="font-semibold text-lg text-gray-900">{instructor.name}</h3>
          <p className="text-sm text-gray-600">{instructor.bio}</p>
        </div>
      </div>
    );
  }

  function OutComesCard({ outcome }) {
    return (
      <div className="flex gap-2 py-2 items-start">
        <CircleCheckBig size={18} className="text-green-500 mt-0.5 flex-shrink-0" />
        <p className="text-sm text-gray-750">{outcome.description}</p>
      </div>
    );
  }

  function FaqCard({ faq }) {
    const [open, setOpen] = useState(false);
    return (
      <div className="brand-card shadow-sm hover:shadow-md border border-purple-100/50 overflow-hidden bg-white/95">
        <div
          className="w-full flex justify-between items-center px-6 py-4 cursor-pointer transition-colors duration-200"
          onClick={() => setOpen((v) => !v)}
        >
          <span className={`font-semibold text-base flex-1 transition-colors ${open ? "text-primary" : "text-gray-800"}`}>
            {faq.question}
          </span>
          <svg
            className={`w-5 h-5 text-gray-500 transform transition-transform duration-300 ${
              open ? "rotate-180 text-primary" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        {open && (
          <div className="px-6 py-4 bg-purple-50/20 border-t border-purple-100/50 text-gray-700 transition-all duration-300 ease-in-out">
            <p className="text-sm leading-relaxed">{faq.answer}</p>
          </div>
        )}
      </div>
    );
  }

  // ----- Tabs -----
  const tabsData = [
    {
      id: "overview",
      label: "Overview",
      content: (
        <div className="space-y-6">
          <div className=" bg-[#F6F7F9] rounded-xl p-4 mt-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <BookOpen /> Course Description
            </h2>
            <p className="mt-2 text-gray-600">
              {limitTo250Words(course.description) || "No description available"}
            </p>
          </div>
          <div className=" bg-[#F6F7F9] rounded-xl p-4 mt-4">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <CircleCheckBig color="lightgreen" /> What You’ll Learn
            </h2>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {outcomes.length > 0 ? (
                outcomes.map((outcome) => (
                  <OutComesCard key={outcome.id} outcome={outcome} />
                ))
              ) : (
                <p className="text-gray-600">No Outcomes available.</p>
              )}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "curriculum",
      label: "Curriculum",
      content: (
        <div>
          {sections.length > 0 ? (
            sections.map((section, idx) => (
              <SectionCard
                key={section.id}
                section={section}
                index={idx}
                isEnrolled={isEnrolled}
                courseId={id}
              />
            ))
          ) : (
            <p className="text-gray-600">No sections available for this course.</p>
          )}
        </div>
      ),
    },
    {
      id: "instructor",
      label: "Instructor",
      content: (
        <div className="space-y-4 rounded-xl bg-[#F6F7F9] p-4 mt-4">
          {instructors.length > 0 ? (
            instructors.map((inst) => (
              <InstructorCard key={inst.id} instructor={inst} />
            ))
          ) : (
            <p className="text-gray-600">No instructors assigned for this course.</p>
          )}
        </div>
      ),
    },
    {
      id: "reviews",
      label: "Reviews",
      content: (
        <div className="space-y-6 mt-4">
          <div className="flex justify-between items-center bg-[#F6F7F9] p-4 rounded-xl">
            <div>
              <h3 className="font-bold text-gray-800 text-base">Course Reviews</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {reviews.length} review{reviews.length !== 1 ? "s" : ""} for this course
              </p>
            </div>
            {isEnrolled && (
              <button
                onClick={() => setShowAddReviewModal(true)}
                className="bg-primary hover:bg-[#8A4BE6] text-white text-xs font-semibold px-4 py-2 rounded-xl transition cursor-pointer"
              >
                Write a Review
              </button>
            )}
          </div>

          {reviews.length === 0 ? (
            <div className="text-center py-10 rounded-xl bg-gray-50/50 border border-dashed border-gray-200">
              <p className="text-gray-500 text-sm">No reviews yet.</p>
              {isEnrolled ? (
                <button
                  onClick={() => setShowAddReviewModal(true)}
                  className="text-purple-600 font-semibold text-xs mt-2 hover:underline cursor-pointer"
                >
                  Be the first to write a review!
                </button>
              ) : (
                <p className="text-xs text-gray-400 mt-1">Enroll in the course to leave your feedback.</p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-4 border border-gray-100 rounded-2xl bg-white shadow-sm hover:shadow-md transition duration-200">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-gray-900 text-sm">{rev.studentName || "Student"}</h4>
                      <div className="flex items-center gap-1 mt-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={
                              i < rev.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-gray-200"
                            }
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[10px] text-gray-400 font-medium">
                        {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ""}
                      </span>
                      {Number(rev.studentId) === Number(studentAuth?.userId) && (
                        <button
                          onClick={() => {
                            setEditingReviewId(rev.id);
                            setReviewRating(rev.rating);
                            setReviewComment(rev.comment);
                            setShowAddReviewModal(true);
                          }}
                          className="text-purple-600 hover:text-purple-800 text-[10px] font-bold hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-gray-600 text-xs mt-3 leading-relaxed">{rev.comment}</p>
                  
                  {rev.adminReply && (
                    <div className="mt-3.5 p-3.5 bg-purple-50/50 border-l-2 border-purple-500 rounded-r-xl">
                      <p className="text-[10px] font-bold text-purple-700 tracking-wider uppercase">Instructor Response</p>
                      <p className="text-gray-700 text-xs mt-1 leading-relaxed">{rev.adminReply}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: "faq",
      label: "FAQ",
      content: (
        <div className="space-y-4 rounded-xl bg-[#F6F7F9] p-4 mt-4">
          {faqs.length > 0 ? (
            faqs.map((faq) => <FaqCard key={faq.id} faq={faq} />)
          ) : (
            <p className="text-gray-600">No FAQs available for this course.</p>
          )}
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-600 animate-pulse">Loading course...</p>
      </div>
    );
  }

  // ----- Local card components -----
  function Tags({ tag }) {
    return (
      <div className="flex gap-1 items-center bg-primary/5 text-primary border border-primary/10 rounded-full px-3 py-1 text-xs font-semibold shadow-sm">
        <Tag size={13} />
        <span>{tag}</span>
      </div>
    );
  }

  function InstructorCard({ instructor }) {
    return (
      <div className="flex items-center gap-4 p-5 bg-white border border-slate-200 rounded-[24px] shadow-sm">
        <img
          src={instructor.profileImageUrl || "/avatar-placeholder.png"}
          alt={instructor.name}
          className="w-16 h-16 rounded-full object-cover border-2 border-primary/20 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)]"
        />
        <div>
          <h3 className="font-semibold text-base text-slate-800">{instructor.name}</h3>
          <p className="text-xs text-slate-500 leading-relaxed mt-1">{instructor.bio}</p>
        </div>
      </div>
    );
  }

  function OutComesCard({ outcome }) {
    return (
      <div className="flex gap-2.5 py-1.5 items-start">
        <CircleCheckBig size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
        <p className="text-sm text-slate-600 leading-normal">{outcome.description}</p>
      </div>
    );
  }

  function FaqCard({ faq }) {
    const [open, setOpen] = useState(false);
    return (
      <div className="rounded-[24px] shadow-sm border border-slate-200 overflow-hidden bg-white">
        <div
          className="w-full flex justify-between items-center px-6 py-4 cursor-pointer transition-colors duration-200 hover:bg-slate-50/50"
          onClick={() => setOpen((v) => !v)}
        >
          <span className={`font-semibold text-base flex-1 transition-colors ${open ? "text-primary" : "text-slate-800"}`}>
            {faq.question}
          </span>
          <svg
            className={`w-5 h-5 text-slate-400 transform transition-transform duration-300 ${
              open ? "rotate-180 text-primary" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        {open && (
          <div className="px-6 py-4 bg-slate-50/40 border-t border-slate-100 text-slate-600 transition-all duration-300 ease-in-out">
            <p className="text-sm leading-relaxed">{faq.answer}</p>
          </div>
        )}
      </div>
    );
  }

  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1)
    : null;

  return (
    <div className="min-h-screen bg-slate-50/60 font-inter">
      {isPublic && <HomeNavbar />}
      <div className={`mx-auto max-w-7xl space-y-6 p-6 ${isPublic ? "pt-[100px]" : ""}`}>
        
        {/* Breadcrumbs */}
        <div className="text-xs text-slate-400 mb-2">
          <span>Courses</span>
          <span className="mx-2">/</span>
          <span className="text-slate-600 font-medium capitalize">{course.category || "General"}</span>
        </div>

        {/* 12-Column Grid Container */}
        <div className="grid grid-cols-12 gap-5">
          
          {/* LEFT: Main Content (8 Columns) */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            
            {/* Bento Card 1: Course Info Header */}
            <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm p-8 space-y-4">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/70">
                {course.category || "General"}
              </span>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-800 leading-tight">
                {course.title}
              </h1>
              <h2 className="text-sm md:text-base text-slate-500 font-normal leading-relaxed">
                {course.subtitle}
              </h2>
              
              {/* Stats */}
              <div className="flex gap-4 text-xs md:text-sm pt-4 items-center border-t border-slate-100">
                {avgRating ? (
                  <div className="flex items-center gap-1">
                    <Star size={16} className="fill-amber-400 text-amber-400" />
                    <span className="font-bold text-slate-800">{avgRating}</span>
                    <p className="text-slate-400">({totalReviews} {totalReviews === 1 ? 'Review' : 'Reviews'})</p>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-slate-400">
                    <Star size={16} className="text-slate-300" />
                    <span>No reviews yet</span>
                  </div>
                )}
                <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                <div className="flex items-center gap-1.5 text-slate-600">
                  <Users size={16} className="text-primary/70" />
                  <span className="font-medium">
                    {enrollmentCount} {enrollmentCount === 1 ? 'Student' : 'Students'} enrolled
                  </span>
                </div>
              </div>

              {/* Tags */}
              {course.tags && course.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {course.tags.map((tag, index) => (
                    <Tags key={index} tag={tag} />
                  ))}
                </div>
              )}
            </div>

            {/* Bento Card 2: Details & Tabs */}
            <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm p-8">
              {/* Tabs Navigation */}
              <div className="flex bg-slate-50 border border-slate-200/60 rounded-[20px] mb-6 p-1 gap-1 overflow-x-auto no-scrollbar">
                {tabsData.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 text-xs md:text-sm font-semibold cursor-pointer transition-all duration-200 rounded-[16px] whitespace-nowrap ${
                      activeTab === tab.id
                        ? "text-primary bg-white shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] border border-slate-200/50"
                        : "text-slate-500 hover:text-primary hover:bg-white/50"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="mt-4">
                {tabsData.find((tab) => tab.id === activeTab)?.content}
              </div>
            </div>
          </div>

          {/* RIGHT: Course Sidebar & Related (4 Columns) */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            
            {/* Bento Card 3: Purchase Card */}
            <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm p-6 space-y-6">
              {/* Thumbnail */}
              <div className="w-full overflow-hidden rounded-[20px] bg-slate-50 border border-slate-100 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)]">
                <img
                  src={course.thumbnailUrl || "/placeholder.png"}
                  alt={course.title || "Course"}
                  className="w-full max-h-56 object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Price & Discount */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-baseline">
                  <span className="text-2xl font-bold text-slate-800">
                    {course.isFree ? "Free" : `₹${course.price}`}
                  </span>
                  {!course.isFree && (
                    <span className="font-light ml-2 line-through text-sm text-slate-400">₹1999</span>
                  )}
                </div>
                {!course.isFree && (
                  <span className="text-[10px] text-red-500 bg-red-50 border border-red-100/50 px-2 py-0.5 rounded-full font-bold">
                    85% OFF
                  </span>
                )}
              </div>

              {/* Buy Now Button */}
              <button
                onClick={handleBuyNow}
                disabled={isEnrolled || isPaying || creatingOrder}
                className={`w-full py-3 text-xs font-semibold cursor-pointer rounded-[18px] transition-all duration-200 shadow-sm ${
                  isEnrolled || isPaying || creatingOrder
                    ? "bg-purple-100 text-purple-400 cursor-not-allowed border border-purple-200/50"
                    : "brand-btn-primary"
                }`}
              >
                {isEnrolled ? "Purchased" : (isPaying || creatingOrder) ? "Preparing…" : "Buy Now"}
              </button>

              {/* Includes checklist */}
              <div className="space-y-3 pt-5 border-t border-slate-100 text-slate-600 text-xs">
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">This course includes</h2>
                <div className="flex items-center gap-2.5">
                  <Target size={15} className="text-primary" />
                  <p>{course.duration || "40 hours"} on-demand video</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <MonitorSmartphone size={15} className="text-primary" />
                  <p>Accessible on mobile and pc</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <MessageSquareCode size={15} className="text-primary" />
                  <p>8 coding exercises</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <GraduationCap size={15} className="text-primary" />
                  <p>Certificate of completion</p>
                </div>
              </div>
            </div>

            {/* Bento Card 4: Related Courses */}
            <div className="rounded-[32px] border border-slate-200 bg-white shadow-sm p-6 space-y-4">
              <h2 className="font-semibold text-slate-800 text-base">Related Courses</h2>
              <div className="max-h-[350px] overflow-auto pr-1 space-y-3 no-scrollbar">
                {relatedCourses.length > 0 ? (
                  relatedCourses.map((rc) => (
                    <RelatedCourseCard key={rc.id} course={rc} />
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No related courses in this category.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Small Pay-Now modal */}
      <PayNowModal
        open={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        onPayNow={openRazorpayCheckout}
        course={course}
        order={order}
        isPaying={isPaying}
        creatingOrder={creatingOrder}
        errorMsg={orderError}
      />

      {/* PaymentSuccess modal */}
      {successPaymentModal && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center pt-10"
          onClick={() => setSuccessPaymentModal(false)}
        >
          <div className="w-full max-w-4xl px-4" onClick={(e) => e.stopPropagation()}>
            <PaymentSuccessful
              course={course}
              userId={studentAuth?.userId}
              orderId={orderId}
              alreadyEnrolled={isEnrolled}
              onEnrolled={() => {
                setIsEnrolled(true);
                setSuccessPaymentModal(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Add Review Modal */}
      {showAddReviewModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl relative border border-gray-100 animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              {editingReviewId ? "Edit Your Course Review" : "Write a Course Review"}
            </h3>
            
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              {/* Rating selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Rating</label>
                <div className="flex gap-2 justify-center py-2 bg-gray-50 rounded-xl">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="cursor-pointer transition-transform hover:scale-110 active:scale-95"
                    >
                      <Star
                        size={32}
                        className={`${
                          star <= reviewRating
                            ? "fill-amber-400 text-amber-400"
                            : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment text */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Comment</label>
                <textarea
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all placeholder:text-gray-400"
                  placeholder="Tell us what you liked or disliked about this course..."
                  required
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddReviewModal(false);
                    setReviewRating(5);
                    setReviewComment("");
                    setEditingReviewId(null);
                  }}
                  className="px-4 py-2 text-sm font-semibold text-gray-500 hover:text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2 text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 rounded-xl shadow-md shadow-primary/15 transition cursor-pointer flex items-center justify-center min-w-[100px]"
                >
                  {submittingReview ? "Submitting..." : (editingReviewId ? "Update" : "Submit")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseDetailsStudent;

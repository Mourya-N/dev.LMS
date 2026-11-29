import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  addReview,
  deleteReview,
  getReviews,
  updateReview,
  replyToReview,
} from "../../services/OrgAdminService";
import { toast } from "react-toastify";
import { Star, MessageSquare, CornerDownRight, Trash2, X, Plus } from "lucide-react";

function CourseReviews() {
  const { cId } = useParams();

  const [newReview, setNewReview] = useState({
    studentId: "",
    rating: 5,
    comment: "",
  });
  const [reviews, setReviews] = useState([]);
  const [editReviewIndex, setEditReviewIndex] = useState(null);
  const [showAddReview, setShowAddReview] = useState(false);
  const [replyingToReviewId, setReplyingToReviewId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [submittingReply, setSubmittingReply] = useState(false);

  const fetchReviews = async () => {
    try {
      const response = await getReviews(cId);
      setReviews(response.data || []);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      toast.error("Failed to fetch reviews");
    }
  };

  const handleReplySubmit = async (e, reviewId) => {
    e.preventDefault();
    if (!replyText.trim()) {
      toast.warning("Please enter a reply.");
      return;
    }
    try {
      setSubmittingReply(true);
      await replyToReview(reviewId, replyText);
      toast.success("Reply submitted successfully!");
      setReplyText("");
      setReplyingToReviewId(null);
      fetchReviews();
    } catch (error) {
      console.error("Error submitting reply:", error);
      toast.error("Failed to submit reply.");
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!newReview.studentId || !newReview.rating || !newReview.comment) {
      toast.warning("Please fill all fields");
      return;
    }

    try {
      if (editReviewIndex !== null) {
        const reviewToUpdate = reviews[editReviewIndex];
        const reviewId = reviewToUpdate.id;

        await updateReview(cId, reviewId, newReview);
        toast.success("Review updated successfully");
      } else {
        await addReview(cId, newReview);
        toast.success("Review added successfully");
      }

      setNewReview({ studentId: "", rating: 5, comment: "" });
      setShowAddReview(false);
      setEditReviewIndex(null);
      fetchReviews();
    } catch (error) {
      console.error("Error saving review:", error);
      toast.error("Failed to save review");
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await deleteReview(cId, reviewId);
      toast.success("Review deleted successfully");
      fetchReviews();
    } catch (error) {
      toast.error("Failed to delete review");
      console.error("Delete review error:", error);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [cId]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <span className="w-1.5 h-5 bg-primary/90 rounded-full" />
          Course Reviews
        </h3>
        
        {!showAddReview && (
          <button
            onClick={() => {
              setShowAddReview(true);
              setEditReviewIndex(null);
              setNewReview({ studentId: "", rating: 5, comment: "" });
            }}
            className="flex items-center gap-1 text-xs font-bold text-primary hover:text-primary transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Review
          </button>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-6">No reviews submitted yet.</p>
      ) : (
        <div className="space-y-5">
          {reviews.map((review, idx) => (
            <div
              key={review.id}
              className="p-5 border border-slate-100 rounded-2xl bg-white hover:border-slate-200 transition-all shadow-sm space-y-4"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-1.5">
                  <h4 className="font-bold text-sm text-gray-800">
                    {review.studentName || `Student ID: ${review.studentId}`}
                  </h4>
                  
                  {/* Stars list */}
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < review.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-slate-400 uppercase font-mono bg-slate-50 px-2 py-0.5 rounded border border-slate-100/50">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                  
                  <button
                    onClick={() => {
                      const ok = window.confirm("Delete this review?");
                      if (ok) handleDeleteReview(review.id);
                    }}
                    className="text-red-500 hover:text-red-700 p-1.5 rounded hover:bg-red-50 transition cursor-pointer"
                    title="Delete Review"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-slate-650 text-sm leading-relaxed font-medium pl-0.5">
                {review.comment}
              </p>

              {/* Admin reply section */}
              {review.adminReply ? (
                <div className="p-4 bg-primary/5/50 border-l-4 border-violet-500 rounded-r-2xl flex items-start gap-2.5">
                  <CornerDownRight className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xxs font-bold text-primary uppercase tracking-widest">Instructor Response</p>
                    <p className="text-xs text-slate-650 leading-relaxed font-medium italic">"{review.adminReply}"</p>
                  </div>
                </div>
              ) : (
                replyingToReviewId !== review.id && (
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => {
                        setReplyingToReviewId(review.id);
                        setReplyText("");
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-primary bg-primary/5 hover:bg-primary/10 rounded-xl transition cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Reply
                    </button>
                  </div>
                )
              )}

              {/* Reply Form */}
              {replyingToReviewId === review.id && (
                <form
                  onSubmit={(e) => handleReplySubmit(e, review.id)}
                  className="p-4 border border-primary/10 bg-primary/5/10 rounded-2xl space-y-3 mt-3 text-left"
                >
                  <label className="block text-xs font-semibold text-violet-750 uppercase tracking-wide">Write Response</label>
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="brand-input w-full"
                    placeholder="Enter instructor reply..."
                    required
                  />
                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setReplyingToReviewId(null)}
                      className="brand-btn-secondary px-3 py-1.5 text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingReply}
                      className="brand-btn-primary px-4 py-1.5 text-xs disabled:opacity-50"
                    >
                      {submittingReply ? "Submitting..." : "Submit Reply"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Review Form Modal */}
      {showAddReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 p-4 transition-all duration-300">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl relative border border-gray-100 space-y-6">
            <button
              onClick={() => {
                setShowAddReview(false);
                setEditReviewIndex(null);
                setNewReview({ studentId: "", rating: 5, comment: "" });
              }}
              className="absolute top-4 right-4 cursor-pointer text-gray-400 hover:text-red-500 font-bold p-1 bg-gray-50 hover:bg-gray-100 rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mx-auto w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center text-primary">
              <Star className="w-6 h-6 text-violet-500 fill-violet-500/20" />
            </div>

            <div className="text-center space-y-1">
              <h2 className="text-xl font-bold text-gray-800">Add New Review</h2>
              <p className="text-xs text-gray-500">Provide student identifier, rating star count, and comment.</p>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Student Identifier</label>
                <input
                  type="text"
                  name="studentId"
                  value={newReview.studentId}
                  onChange={(e) =>
                    setNewReview((prev) => ({
                      ...prev,
                      studentId: e.target.value,
                    }))
                  }
                  className="brand-input w-full"
                  placeholder="Enter student name or email..."
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Rating</label>
                <select
                  name="rating"
                  value={newReview.rating}
                  onChange={(e) =>
                    setNewReview((prev) => ({
                      ...prev,
                      rating: parseInt(e.target.value, 10),
                    }))
                  }
                  className="brand-input w-full cursor-pointer"
                  required
                >
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <option key={rating} value={rating}>
                      {rating} Star{rating > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Comment</label>
                <textarea
                  name="comment"
                  rows={4}
                  value={newReview.comment}
                  onChange={(e) =>
                    setNewReview((prev) => ({
                      ...prev,
                      comment: e.target.value,
                    }))
                  }
                  className="brand-input w-full"
                  placeholder="Write feedback/review details here..."
                  required
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddReview(false);
                    setEditReviewIndex(null);
                    setNewReview({ studentId: "", rating: 5, comment: "" });
                  }}
                  className="brand-btn-secondary flex-1 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="brand-btn-primary flex-1 py-2 text-xs"
                >
                  Add Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseReviews;

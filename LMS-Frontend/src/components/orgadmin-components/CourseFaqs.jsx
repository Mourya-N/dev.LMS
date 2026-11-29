import React, { useEffect, useState } from "react";
import { createFaq, deleteFaq, getFaq } from "../../services/OrgAdminService";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { HelpCircle, Trash2, X, Plus, ChevronDown } from "lucide-react";

function CourseFaqs() {
  const { cId } = useParams();

  const [showAddFaq, setShowAddFaq] = useState(false);
  const [faqs, setFaqs] = useState([]);
  const [newFaq, setNewFaq] = useState({ question: "", answer: "" });
  const [faqOpen, setFaqOpen] = useState({});

  const toggleFaq = (index) => {
    setFaqOpen((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const fetchFaqs = async () => {
    try {
      const response = await getFaq(cId);
      setFaqs(response.data || []);
    } catch (error) {
      console.error("Error fetching FAQs:", error);
    }
  };

  const handleFaqSubmit = async (e) => {
    e.preventDefault();
    if (!newFaq.question || !newFaq.answer) {
      toast.warning("Please fill in both fields");
      return;
    }
    try {
      await createFaq(cId, newFaq);
      setShowAddFaq(false);
      toast.success("FAQ added successfully");
      setNewFaq({ question: "", answer: "" });
      fetchFaqs();
    } catch (error) {
      console.error("Error creating FAQ:", error);
      toast.error("Failed to create FAQ");
    }
  };

  const handleDeleteFaq = async (fId) => {
    try {
      await deleteFaq(cId, fId);
      toast.success("FAQ deleted");
      fetchFaqs();
    } catch (error) {
      toast.error("Failed to delete FAQ");
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, [cId]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <span className="w-1.5 h-5 bg-primary/90 rounded-full" />
          Frequently Asked Questions
        </h3>
        
        {!showAddFaq && (
          <button
            onClick={() => {
              setShowAddFaq(true);
              setNewFaq({ question: "", answer: "" });
            }}
            className="flex items-center gap-1 text-xs font-bold text-primary hover:text-primary transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add FAQ
          </button>
        )}
      </div>

      {faqs.length > 0 ? (
        <div className="space-y-3.5">
          {faqs.map((faq, index) => {
            const isOpen = faqOpen[index];
            return (
              <div
                key={index}
                className="border border-slate-100 rounded-2xl overflow-hidden bg-white hover:border-slate-200 transition-all duration-300 shadow-sm"
              >
                {/* FAQ Header */}
                <div
                  onClick={() => toggleFaq(index)}
                  className={`w-full flex justify-between items-start gap-4 px-6 py-4.5 cursor-pointer transition-colors duration-200 select-none ${
                    isOpen ? "bg-slate-50/50" : "hover:bg-slate-50/20"
                  }`}
                >
                  <div className="flex gap-3 flex-1 min-w-0">
                    <HelpCircle className="w-5 h-5 text-violet-500 shrink-0 mt-0.5" />
                    <span className="text-gray-900 font-bold text-sm sm:text-base leading-snug">
                      {faq.question}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 ml-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const ok = window.confirm("Delete this FAQ?");
                        if (ok) handleDeleteFaq(faq.id);
                      }}
                      className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition cursor-pointer"
                      title="Delete FAQ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transform transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </div>
                </div>

                {/* FAQ Answer */}
                {isOpen && (
                  <div className="px-6 py-4.5 bg-white border-t border-slate-100 text-slate-600 text-sm leading-relaxed font-medium">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-gray-500 text-center py-6">No FAQs added yet.</p>
      )}

      {/* Add FAQ Form Modal */}
      {showAddFaq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40 p-4 transition-all duration-300">
          <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl relative border border-gray-100 space-y-6">
            <button
              onClick={() => {
                setShowAddFaq(false);
                setNewFaq({ question: "", answer: "" });
              }}
              className="absolute top-4 right-4 cursor-pointer text-gray-400 hover:text-red-500 font-bold p-1 bg-gray-50 hover:bg-gray-100 rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mx-auto w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center text-primary">
              <HelpCircle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h2 className="text-xl font-bold text-gray-800">Add New FAQ</h2>
              <p className="text-xs text-gray-500">Provide a question and its corresponding answer.</p>
            </div>

            <form onSubmit={handleFaqSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Question</label>
                <input
                  type="text"
                  value={newFaq.question}
                  onChange={(e) =>
                    setNewFaq((prev) => ({
                      ...prev,
                      question: e.target.value,
                    }))
                  }
                  className="brand-input w-full"
                  placeholder="Enter the question..."
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1">Answer</label>
                <textarea
                  rows={4}
                  value={newFaq.answer}
                  onChange={(e) =>
                    setNewFaq((prev) => ({ ...prev, answer: e.target.value }))
                  }
                  className="brand-input w-full"
                  placeholder="Enter the answer details..."
                  required
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddFaq(false);
                    setNewFaq({ question: "", answer: "" });
                  }}
                  className="brand-btn-secondary flex-1 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="brand-btn-primary flex-1 py-2 text-xs"
                >
                  Add FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CourseFaqs;

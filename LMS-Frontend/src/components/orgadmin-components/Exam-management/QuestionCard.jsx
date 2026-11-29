import React, { useEffect, useState } from "react";
import { Eye, Trophy } from "lucide-react";
import { getQuestionById } from "../../../services/OrgAdminService";
import { useNavigate } from "react-router-dom";

function QuestionCard({ question, index }) {
  const navigate = useNavigate();
  const [que, setQue] = useState(null);

  const fetchQuestionDetails = async () => {
    try {
      const response = await getQuestionById(question.questionId);
      setQue(response.data);
    } catch (error) {
      console.error("Error fetching question details", error);
      alert("Failed to fetch question details");
    }
  };

  useEffect(() => {
    fetchQuestionDetails();
  }, [question.questionId]);

  if (!que)
    return (
      <div className="p-4 border rounded bg-gray-100">Loading question...</div>
    );

  // 🎨 Type Badge Styles
  const typeColors = {
    MCQ: "bg-green-100 text-green-700",
    LONG_ANSWER: "bg-blue-100 text-blue-700",
    CODING: "bg-purple-100 text-purple-700",
    DEFAULT: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="flex items-center justify-between  rounded-xl bg-white myshadow p-4 mb-3">
      {/* Left side - Question details */}
      <div className="flex items-start gap-3">
        {/* Number Circle */}
        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-500 text-white text-xs font-bold">
          {index + 1}
        </div>

        {/* Question Content */}
        <div>
          <p className="font-semibold text-gray-800">{que.title}</p>

          <div className="flex items-center gap-3 mt-2">
            {/* Type Badge */}
            <span
              className={`px-3 py-1 text-xs rounded-full font-medium ${
                typeColors[que.type] || typeColors.DEFAULT
              }`}
            >
              {que.type}
            </span>

            {/* Marks */}
            <span className="flex items-center gap-1 text-gray-600 text-sm">
              <Trophy size={14} className="text-gray-500" />
              {question.marks} Marks
            </span>
          </div>
        </div>
      </div>

      {/* Right side - Action Icon */}
      <button
        onClick={() =>
          navigate(`/orgadmin/question-bank/${question.questionId}`)
        }
        className="text-gray-500 hover:text-gray-700 cursor-pointer"
      >
        <Eye size={18} />
      </button>
    </div>
  );
}

export default QuestionCard;

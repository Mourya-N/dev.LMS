import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getQuestionById } from "../../../services/OrgAdminService";
import { ListChecks } from "lucide-react";
import { FileText } from "lucide-react";
import { Code } from "lucide-react";
import { Check } from "lucide-react";
import { SquarePen } from "lucide-react";
import editIcon from "../../../assets/edit.png";

function Question() {
  const { qid } = useParams();
  const navigate = useNavigate();
  const [question, setQuestion] = useState(null);

  const questionTypes = [
    {
      type: "LONG_ANSWER",
      icon: <FileText size={22} />,
      label: "Long Answer",
    },
    { type: "MCQ", icon: <ListChecks size={22} />, label: "MCQ" },
    { type: "CODING", icon: <Code size={22} />, label: "Coding" },
  ];

  const fetchQuestion = async (qid) => {
    try {
      const response = await getQuestionById(qid);
      setQuestion(response.data);
    } catch (error) {
      console.error("Error fetching question", error);
      alert("Failed to fetch question");
    }
  };

  useEffect(() => {
    fetchQuestion(qid);
  }, [qid]);

  console.log(question);

  if (!question) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6 shadow-[0_0_2px_0_rgba(0,0,0,0.5)] rounded-lg m-10">
      <div>
        <h1 className="text-2xl font-semibold text-gray-800">
          {question.title}
        </h1>
      </div>
      <div className="questionType my-6">
        <span className="font-semibold">Question Type</span>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            {questionTypes.map(({ type, icon, label }) => (
              <div
                key={type}
                className={`relative flex flex-col gap-2 text-xs font-bold w-[100px] h-[100px] justify-center items-center rounded-lg ${
                  question.type === type
                    ? "text-[#000] border-2 border-primary"
                    : "text-[#939393] shadow-[0_0_2px_0_rgba(0,0,0,0.5)]"
                }`}
              >
                <div
                  className={`absolute flex items-center justify-center top-0.5 right-0.5 rounded-full w-4 h-4 ${
                    question.type === type ? "bg-primary" : "bg-white"
                  } `}
                >
                  <Check size={10} color="#fff" />
                </div>
                {React.cloneElement(icon, {
                  color: question.type === type ? "#000" : "#939393",
                })}
                <span>{label}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-1 shadow-[0_0_2px_0_rgba(0,0,0,0.5)] px-6 py-1 rounded-lg">
              <span className="font-bold text-sm">Topic:</span>
              <p>{question.topic}</p>
            </div>
            <div className="flex items-center gap-1 shadow-[0_0_2px_0_rgba(0,0,0,0.5)] px-6 py-1 rounded-lg">
              <span className="font-bold text-sm">Difficulty:</span>
              <p
                className={`text-sm ${
                  question.difficulty === "HARD"
                    ? "text-red-500"
                    : question.difficulty === "MEDIUM"
                    ? "text-[#EE9F18]"
                    : "text-green-400"
                } `}
              >
                {question.difficulty}
              </p>
            </div>
            <div className="flex items-center gap-2 cursor-pointer px-3 py-1 rounded-lg shadow-[0_0_2px_0_rgba(0,0,0,0.5)]">
              <img className="w-4 h-4" src={editIcon} alt="" />
              <span className="text-gray-500 text-xs font-semibold">Edit</span>
            </div>
          </div>
        </div>
      </div>

      <div className="tags mb-5">
        <span className="font-semibold">Tags</span>
        <div className="flex items-center gap-3 mt-2">
          {question.tags.map((tag, idx) => (
            <div className="rounded-xl shadow-[0_0_2px_0_rgba(0,0,0,0.5)] px-4 py-1">
              {tag}
            </div>
          ))}
        </div>
      </div>
      <div className="description mb-5">
        <span className="font-semibold">Description</span>
        <p className="mt-2 rounded-xl shadow-[0_0_2px_0_rgba(0,0,0,0.5)] px-4 py-1.5">
          {question.description}
        </p>
      </div>

      {/* {Dynamic} */}
      {question.type === "LONG_ANSWER" ? (
        <div className="key answer">
          <span className="font-semibold">Key Answer</span>
          <p className="mt-2 rounded-xl shadow-[0_0_2px_0_rgba(0,0,0,0.5)] px-4 py-1.5">
            {question.keyAnswer}
          </p>
        </div>
      ) : question.type === "MCQ" ? (
        <div className="key answer">
          <span className="font-semibold">Options</span>
          <div className="flex items-start mt-2 gap-2">
            <div className="shadow-[0_0_2px_0_rgba(0,0,0,0.5)] rounded-full p-1">
              <div
                className={`w-5 h-5  rounded-full  ${
                  question.options[0].correct ? "bg-violet-400" : "bg-white"
                }`}
              ></div>
            </div>
            <div
              className={` min-w-60 max-w-[50%] rounded-lg px-4 py-0.5 ${
                question.options[0].correct
                  ? "text-black border-[1.5px] border-primary"
                  : "text-[#939393] shadow-[0_0_2px_0_rgba(0,0,0,0.5)]"
              }`}
            >
              <p>A) {question.options[0].optionText}</p>
            </div>
          </div>
          <div className="flex items-start mt-2 gap-2">
            <div className="shadow-[0_0_2px_0_rgba(0,0,0,0.5)] rounded-full p-1">
              <div
                className={`w-5 h-5  rounded-full  ${
                  question.options[1].correct ? "bg-violet-400" : "bg-white"
                }`}
              ></div>
            </div>
            <div
              className={` min-w-60 max-w-[50%] rounded-lg px-4 py-0.5 ${
                question.options[1].correct
                  ? "text-black border-[1.5px] border-primary"
                  : "text-[#939393] shadow-[0_0_2px_0_rgba(0,0,0,0.5)]"
              }`}
            >
              <p>B) {question.options[1].optionText}</p>
            </div>
          </div>
          <div className="flex items-start mt-2 gap-2">
            <div className="shadow-[0_0_2px_0_rgba(0,0,0,0.5)] rounded-full p-1">
              <div
                className={`w-5 h-5  rounded-full  ${
                  question.options[2].correct ? "bg-violet-400" : "bg-white"
                }`}
              ></div>
            </div>
            <div
              className={` min-w-60 max-w-[50%] rounded-lg px-4 py-0.5 ${
                question.options[2].correct
                  ? "text-black border-[1.5px] border-primary"
                  : "text-[#939393] shadow-[0_0_2px_0_rgba(0,0,0,0.5)]"
              }`}
            >
              <p>C) {question.options[2].optionText}</p>
            </div>
          </div>
          <div className="flex items-start mt-2 gap-2">
            <div className="shadow-[0_0_2px_0_rgba(0,0,0,0.5)] rounded-full p-1">
              <div
                className={`w-5 h-5  rounded-full  ${
                  question.options[3].correct ? "bg-violet-400" : "bg-white"
                }`}
              ></div>
            </div>
            <div
              className={` min-w-60 max-w-[50%] rounded-lg px-4 py-0.5 ${
                question.options[3].correct
                  ? "text-black border-[1.5px] border-primary"
                  : "text-[#939393] shadow-[0_0_2px_0_rgba(0,0,0,0.5)]"
              }`}
            >
              <p>D) {question.options[3].optionText}</p>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <span className="font-semibold">Test Cases</span>
          <div className="flex flex-col gap-5 mt-2">
            {question.codingTestCases.map((tc, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-3 p-3 shadow-[0_0_2px_0_rgba(0,0,0,0.5)] rounded-lg"
              >
                <div className="flex justify-end"></div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold" htmlFor="">
                    Input :
                  </label>
                  <input
                    type="text"
                    value={tc.input}
                    onChange={(e) =>
                      handleTestCasesChange(idx, "input", e.target.value)
                    }
                    placeholder="Enter your test case"
                    className="px-2 py-1 text-sm outline-none shadow-[0_0_2px_0_rgba(0,0,0,0.5)] rounded"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-semibold" htmlFor="">
                    Expected Output :
                  </label>
                  <input
                    type="text"
                    value={tc.expectedOutput}
                    onChange={(e) =>
                      handleTestCasesChange(
                        idx,
                        "expectedOutput",
                        e.target.value
                      )
                    }
                    placeholder="Enter your Expected Output"
                    className="px-2 py-1 text-sm outline-none shadow-[0_0_2px_0_rgba(0,0,0,0.5)] rounded"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Question;

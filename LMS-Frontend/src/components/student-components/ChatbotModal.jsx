// ChatbotModal.jsx
import React, { useState, useRef, useEffect, useCallback } from "react";
// import { getAiResponse } from "@/api/ai"; // <-- update this path

import chatbotHeading from "../../assets/chatbot-heading-icon.svg";
import chatbotLogo from "../../assets/chatbot-logo.svg";
import chatbotIcon from "../../assets/chat-icon-center.svg";
import planeIcon from "../../assets/send-icon.svg";
import { getAiResponse } from "../../services/StudentService";

function ChatbotModal({ isOpen, onClose }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const textareaRef = useRef(null);
  const scrollRef = useRef(null);
  const bottomRef = useRef(null);

  const quickOptions = [
    "What is a database index?",
    "Difference between REST and SOAP.",
    "What is version control?",
  ];

  // Auto resize height based on content
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "0px"; // reset first
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [message]);

  // Auto-scroll to bottom when messages change or typing state changes
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, isTyping]);

  const normalizeBotText = (res) => {
    // Be defensive about response shape
    const data = res?.data ?? res;
    return (
      data?.answer ??
      data?.message ??
      data?.reply ??
      (typeof data === "string" ? data : "Sorry, I couldn't parse a response.")
    );
  };

  const sendMessage = useCallback(
    async (text) => {
      const content = (text ?? message).trim();
      if (!content || isTyping) return;

      // Optimistically render the user message
      setMessages((prev) => [...prev, { role: "user", content }]);
      setMessage("");
      setIsTyping(true);

      try {
        const res = await getAiResponse(content); // your API: POST /ai-chat/ask { question }
        const raw = normalizeBotText(res);
        // If the API returns literal "\n", convert to real newlines; harmless if none exist
        const botText =
          typeof raw === "string" ? raw.replace(/\\n/g, "\n") : String(raw);

        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: botText },
        ]);
      } catch (err) {
        console.error(err);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "Oops, something went wrong while contacting the AI. Please try again.",
          },
        ]);
      } finally {
        setIsTyping(false);
      }
    },
    [message, isTyping]
  );

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleQuickAsk = (q) => sendMessage(q);

  if (!isOpen) return null;

  return (
    <div
      className="font-inter md:w-75 md:h-110 bg-white myshadow rounded-xl z-50 flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label="LMS AI chat"
    >
      {/* Header */}
      <div className="text-black px-4 py-2 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <img src={chatbotHeading} alt="" />
          <h3 className="font-bold">LMS AI</h3>
        </div>
        <button
          onClick={onClose}
          className="rounded px-2 py-1 hover:bg-gray-100 focus:outline-none focus:ring"
          aria-label="Close chat"
          type="button"
        >
          ✖
        </button>
      </div>

      <hr className="h-[0.5px] text-gray-300" />

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex flex-col gap-3 flex-1 py-2 px-2 overflow-y-auto no-scrollbar"
        aria-live="polite"
      >
        {/* Empty state */}
        {messages.length === 0 && (
          <>
            <div className="mx-auto mt-6">
              <img className="w-15 h-15" src={chatbotIcon} alt="" />
            </div>
            <p className="mx-4 text-center text-xs text-gray-500 font-medium mt-2 leading-relaxed">
              Hey! LMS here — how can I help you today?
            </p>

            {/* Quick reply buttons */}
            <div className="flex flex-col items-stretch gap-2 mx-3 my-4">
              {quickOptions.map((q) => (
                <button
                  key={q}
                  onClick={() => handleQuickAsk(q)}
                  className="border border-purple-100 bg-purple-50/40 hover:bg-purple-50 text-purple-700 px-4 py-2.5 rounded-xl text-left transition-all duration-200 text-xs font-medium cursor-pointer shadow-sm hover:shadow"
                  type="button"
                >
                  {q}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Conversation */}
        {messages.map((m, idx) => {
          const isUser = m.role === "user";
          return (
            <div
              key={idx}
              className={`flex gap-2 items-start ${isUser ? "justify-end" : "justify-start"} px-1`}
            >
              {!isUser && (
                <img
                  src={chatbotHeading}
                  alt=""
                  className="w-6 h-6 mt-1 shrink-0 rounded-full bg-purple-100 p-0.5"
                />
              )}
              <div
                className={`max-w-[78%] px-3.5 py-2 rounded-2xl text-[13px] leading-relaxed ${
                  isUser
                    ? "bg-purple-600 text-white rounded-br-none"
                    : "bg-slate-100 text-slate-800 rounded-bl-none"
                } whitespace-pre-wrap break-words`}
              >
                {m.content}
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-start gap-2 px-1" aria-busy="true">
            <img src={chatbotHeading} alt="" className="w-6 h-6 mt-1 shrink-0 rounded-full bg-purple-100 p-0.5" />
            <div className="px-3.5 py-2.5 rounded-2xl bg-slate-100 text-slate-800 rounded-bl-none">
              <span className="inline-flex gap-1 align-middle">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:-0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]" />
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex items-end gap-3 p-2 border-t">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message…"
          rows={1}
          className="w-full px-3 py-2 border rounded-3xl text-sm outline-none resize-none overflow-hidden"
          disabled={isTyping}
          aria-label="Message input"
        />

        <button
          onClick={() => sendMessage()}
          disabled={!message.trim() || isTyping}
          className={`p-2 w-9 h-9 rounded-full focus:outline-none focus:ring transition ${
            !message.trim() || isTyping
              ? "bg-violet-300 cursor-not-allowed"
              : "bg-primary/50 hover:bg-primary/90"
          }`}
          aria-label="Send message"
          type="button"
          title="Send"
        >
          <img src={planeIcon} alt="" className="w-5 h-5 m-auto" />
        </button>
      </div>
    </div>
  );
}

export default ChatbotModal;

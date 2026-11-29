// ChatbotButton.jsx
import React from "react";
import { MessageCircle } from "lucide-react"; // or any icon
import chatbotIcon from "../../assets/LmsAI.svg"; // Assuming you have an icon for the button

function ChatbotButton({ onClick }) {
  return (
    <>
      <img
        className="w-15 h-15 cursor-pointer transition-all z-5 hover:scale-105"
        onClick={onClick}
        src={chatbotIcon}
        alt="LMS AI Chatbot"
      />
    </>
    
  );
}

export default ChatbotButton;

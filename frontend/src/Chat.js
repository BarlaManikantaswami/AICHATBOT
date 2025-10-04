import React, { useState, useRef } from "react";
import { FaMicrophone, FaPaperPlane, FaPlus, FaImage, FaBars } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

function Chat({ currentChat, onSendMessage, onNewChat,onToggleSidebar }) {
  const [message, setMessage] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const recognitionRef = useRef(null);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user")) || {};

  const handleLogout = () => {
    localStorage.removeItem("user");
    fetch("http://localhost:5000/api/logout", {
      method: "POST",
      credentials: "include",
    }).finally(() => {
      navigate("/login");
    });
  };

  const handleImageUpload = (e) => {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result); // base64 string
    };
    reader.readAsDataURL(file);
  }
};
  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = "en-US";
      recognitionRef.current.onresult = (event) => {
        setMessage(event.results[0][0].transcript);
      };
      recognitionRef.current.start();
    } else {
      alert("Voice recognition not supported in this browser.");
    }
  };
  const handleSend = async () => {
  if (!message.trim()) return;

  // If no chat exists, create a new one first
  if (!currentChat) {
    onNewChat();
    setTimeout(() => {
      onSendMessage({ text: message, sender: "user" });
    }, 0);
  } else {
    onSendMessage({ text: message, sender: "user" });
  }

  setLoading(true);

  try {
    const res = await fetch("http://localhost:5000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: message, image }),
    });

    const data = await res.json();
    if (data.reply) {
      onSendMessage({ text: data.reply });
    } else {
      onSendMessage({ text: "⚠️ Bot did not return a valid reply." });
    }
  } catch (error) {
    console.error("Error in fetch:", error);
    onSendMessage({ text: "⚠️ Error fetching response from server." });
  }

  setMessage("");
  setImage(null);
  setLoading(false);
};

  return (
    <div className="chat">
      <div className="chat-header">
        {/* Hamburger button for small screens */}
        <button className="sidebar-toggle" onClick={onToggleSidebar}>
          <FaBars />
        </button>

        <h4 className="chat-title">AI CHATBOT</h4>

        <div className="user-info">
          <div
            className="user-logo"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            {user?.email ? user.email.charAt(0).toUpperCase() : "U"}
          </div>

          {dropdownOpen && (
            <div className="user-dropdown">
              <div onClick={handleLogout}>Logout</div>
            </div>
          )}
        </div>
      </div>

      <div className="chat-window">
        {currentChat?.messages.map((msg, idx) => (
          <div key={idx} className="message">
            {msg.text && <p>{msg.text}</p>}
            {msg.image && <img src={msg.image} alt="uploaded" />}
          </div>
        ))}
        {loading && (
          <div className="typing-indicator">
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot"></div>
          </div>
        )}
      </div>

      <div className="chat-controls">
        <button className="icon-button" onClick={onNewChat} title="New Chat">
          <FaPlus />
        </button>

        <div className="chat-input-container">
          <button className="icon-button icon-left" onClick={handleVoiceInput}>
            <FaMicrophone />
          </button>
          <input
  type="text"
  value={message}
  onChange={(e) => setMessage(e.target.value)}
  placeholder="Type your message..."
  onKeyDown={(e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }}
/>

          

          
          <label className="icon-button icon-right upload-label">
            <FaImage />
            <input type="file" onChange={handleImageUpload} />
          </label>
          <button className="icon-button icon-send" onClick={handleSend}>
            <FaPaperPlane />
          </button>
        </div>
      </div>
    </div>
  );
}

export default Chat;

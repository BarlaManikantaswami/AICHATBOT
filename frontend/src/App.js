import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Chat from "./Chat";
import Sidebar from "./Sidebar";
import LoginPage from "./LoginPage";
import axios from "axios";
import './App.css';

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

function AppContent() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [chats, setChats] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Load user info
  useEffect(() => {
    axios.get("http://localhost:5000/api/user", { withCredentials: true })
      .then(res => setUser(res.data))
      .catch(() => setUser(null));
  }, []);

  // Load last opened chat on mount
  useEffect(() => {
    const lastChatId = localStorage.getItem("lastChatId");
    if (lastChatId) {
      const foundChat = chats.find(c => c.id.toString() === lastChatId);
      if (foundChat) {
        setCurrentChat(foundChat);
      }
    } else if (chats.length === 0) {
      // Auto-create new chat if none exists
      handleNewChat();
    }
  }, [chats]);

  const handleNewChat = () => {
    const newChat = {
      id: Date.now(),
      messages: [],
    };
    setChats([newChat, ...chats]);
    setCurrentChat(newChat);
    localStorage.setItem("lastChatId", newChat.id);
    setSidebarOpen(false);
    navigate("/chat");
    return newChat;
  };

  const handleDeleteChat = (chatId) => {
    setChats(chats.filter(chat => chat.id !== chatId));
    if (currentChat?.id === chatId) {
      setCurrentChat(null);
      localStorage.removeItem("lastChatId");
    }
  };

  const handleSendMessage = (message) => {
    if (!currentChat) return;

    const updatedChats = chats.map((chat) => {
      if (chat.id === currentChat.id) {
        return {
          ...chat,
          messages: [...chat.messages, message],
        };
      }
      return chat;
    });

    setChats(updatedChats);

    // Update currentChat with new messages
    setCurrentChat(prev =>
      prev && prev.id === currentChat.id
        ? { ...prev, messages: [...prev.messages, message] }
        : prev
    );
  };

  const handleToggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSidebarChatClick = (chat) => {
    setCurrentChat(chat);
    localStorage.setItem("lastChatId", chat.id);
    navigate("/chat");
    if (window.innerWidth <= 1024) {
      setSidebarOpen(false);
    }
  };

  const renderChatPage = () => (
    <div className="app-container">
      {sidebarOpen && (<div className="sidebar-backdrop" onClick={handleToggleSidebar}></div>)}

      <div className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <Sidebar
          chats={chats}
          setCurrentChat={handleSidebarChatClick}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
        />
      </div>

      <Chat
        currentChat={currentChat}
        onSendMessage={handleSendMessage}
        onNewChat={handleNewChat}
        user={user}
        onToggleSidebar={handleToggleSidebar}
      />
    </div>
  );

  return (
    <Routes>
      <Route path="/" element={user ? renderChatPage() : <Navigate to="/login" />} />
      <Route path="/login" element={<LoginPage onLoginSuccess={setUser} />} />
      <Route path="/chat" element={user ? renderChatPage() : <Navigate to="/login" />} />
    </Routes>
  );
}

export default App;

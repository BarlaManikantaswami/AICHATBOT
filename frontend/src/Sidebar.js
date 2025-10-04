import React, { useState } from "react";
import Ghibli from "./Ghibli";

function Sidebar({ chats, onNewChat, setCurrentChat, onDeleteChat }) {
  const [openMenuId, setOpenMenuId] = useState(null);

  const handleToggleMenu = (chatId) => {
    setOpenMenuId(openMenuId === chatId ? null : chatId);
  };

  const handleDelete = (chatId) => {
    onDeleteChat(chatId);
    setOpenMenuId(null);
  };

  return (
    <div className="sidebar-content">
      <button className="new-chat-btn" onClick={onNewChat}>+ New Chat</button>
      <ul className="chat-list">
        {chats.length === 0 ? (
          <p className="empty-msg">No chats yet</p>
        ) : (
          chats.map((chat) => (
            <li
              key={chat.id}
              className="chat-item"
              onClick={() => setCurrentChat(chat)}
            >
              {/* Show first message or placeholder */}
              <span>{chat.messages[0]?.text || "New Chat"}</span>

              {/* Dropdown delete button */}
              <button
                className="delete-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(chat.id);
                }}
              >
                ❌
              </button>
            </li>
          ))
        )}
      </ul>
      <Ghibli />
    </div>
  );
}

export default Sidebar;

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { FiSend, FiLogOut, FiUsers } from 'react-icons/fi';
import webSocketService from '../services/websocket';
import './Chat.css';

const Chat = ({ username, roomId, onLeave }) => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [connected, setConnected] = useState(false);
  const [users, setUsers] = useState([username]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    const connectWebSocket = async () => {
      try {
        await webSocketService.connect(username, roomId, () => {
          setConnected(true);
        });
      } catch (error) {
        console.error('Failed to connect:', error);
        alert('Failed to connect to chat server. Please try again.');
      }
    };

    connectWebSocket();

    // Add message handler
    const handleNewMessage = (message) => {
      setMessages(prev => [...prev, message]);
      
      // Update users list based on join/leave messages
      if (message.type === 'JOIN') {
        setUsers(prev => [...prev, message.sender]);
      } else if (message.type === 'LEAVE') {
        setUsers(prev => prev.filter(u => u !== message.sender));
      }
    };

    webSocketService.addMessageHandler(handleNewMessage);

    // Cleanup on unmount
    return () => {
      if (webSocketService.isConnected()) {
        webSocketService.sendLeaveMessage(username, roomId);
      }
      webSocketService.removeMessageHandler(handleNewMessage);
      webSocketService.disconnect();
    };
  }, [username, roomId]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (inputMessage.trim() && webSocketService.isConnected()) {
      const message = {
        id: uuidv4(),
        sender: username,
        content: inputMessage,
        type: 'CHAT',
        timestamp: new Date().toISOString(),
        roomId: roomId
      };

      webSocketService.sendMessage(message);
      setInputMessage('');
      inputRef.current.focus();
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleLeave = () => {
    webSocketService.sendLeaveMessage(username, roomId);
    webSocketService.disconnect();
    onLeave();
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <div className="header-info">
          <h2>Room: {roomId}</h2>
          <div className="user-info">
            <span className="username">
              <FiUsers /> {username}
            </span>
            {connected && <span className="status-indicator online"></span>}
          </div>
          <div className="room-users">
            <FiUsers /> {users.length} user{users.length !== 1 ? 's' : ''}
          </div>
        </div>
        <button onClick={handleLeave} className="leave-btn">
          <FiLogOut /> Leave Room
        </button>
      </div>

      <div className="chat-main">
        <div className="users-sidebar">
          <h3>Users in room</h3>
          <ul>
            {users.map((user, index) => (
              <li key={index} className={user === username ? 'current-user' : ''}>
                {user === username ? `${user} (you)` : user}
              </li>
            ))}
          </ul>
        </div>

        <div className="messages-area">
          <div className="messages-container">
            {messages.map((message, index) => (
              <div
                key={message.id || index}
                className={`message ${
                  message.type === 'JOIN' || message.type === 'LEAVE'
                    ? 'system-message'
                    : message.sender === username
                      ? 'own-message'
                      : 'other-message'
                }`}
              >
                {message.type === 'CHAT' ? (
                  <>
                    <div className="message-header">
                      <span className="message-sender">{message.sender}</span>
                      <span className="message-time">{formatTime(message.timestamp)}</span>
                    </div>
                    <div className="message-content">{message.content}</div>
                  </>
                ) : (
                  <div className="system-content">
                    <span className="system-text">{message.content}</span>
                    <span className="message-time">{formatTime(message.timestamp)}</span>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="input-container">
            <input
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type your message..."
              disabled={!connected}
              className="message-input"
            />
            <button
              type="submit"
              disabled={!connected || !inputMessage.trim()}
              className="send-btn"
            >
              <FiSend /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chat;
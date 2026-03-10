import React, { useState } from 'react';
import Chat from './components/Chat';
import './App.css';

function App() {
  const [username, setUsername] = useState('');
  const [roomId, setRoomId] = useState('');
  const [isJoined, setIsJoined] = useState(false);

  const handleJoin = (e) => {
    e.preventDefault();
    if (username.trim() && roomId.trim()) {
      setIsJoined(true);
    }
  };

  const handleLeave = () => {
    setIsJoined(false);
    setUsername('');
    setRoomId('');
  };

  if (!isJoined) {
    return (
      <div className="join-container">
        <div className="join-box">
          <h1>💬 Kafka Chat</h1>
          <h2>Join a Room</h2>
          <form onSubmit={handleJoin}>
            <div className="form-group">
              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <input
                type="text"
                placeholder="Enter room ID"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="join-btn">
              Join Chat
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <Chat 
      username={username} 
      roomId={roomId} 
      onLeave={handleLeave}
    />
  );
}

export default App;
import React, { useEffect, useRef, useState } from 'react';
import Button from '@mui/material/Button';
import { useAuthContext } from '../hooks/useAuthContext';
import Avatar from '../components/Avatar';

// A chat thread: a circle's group chat (circleId is a circle) or a DM (dm, circleId is the other person).
// The server only returns messages you're allowed to read.
function Messaging({ circleId, dm = false, title }) {
  const { user } = useAuthContext();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);
  const bottom = useRef(null);
  const me = user?.username ?? user?.email?.split('@')[0];

  useEffect(() => {
    if (!circleId) return;
    setMessages([]);
    const fetchMessages = async () => {
      const response = await fetch('/api/messages/' + circleId, { headers: { Authorization: `Bearer ${user.token}` } });
      if (response.ok) setMessages(await response.json());
    };
    fetchMessages();
  }, [circleId, user.token]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'nearest' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    const response = await fetch('/api/messages', {
      method: 'POST',
      body: JSON.stringify({ message, username: me, circle: circleId, isDM: dm }),
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
    });
    const json = await response.json();
    if (response.ok) {
      setMessages((prev) => [...prev, json]);
      setMessage('');
      setError(null);
    } else {
      setError(json.error ?? 'Message not sent');
    }
  };

  if (!circleId) return null;

  return (
    <div className="card chat">
      {title && <div className="chat-header"><h3>{title}</h3></div>}
      <div className="chat-box">
        {messages.length === 0 && <p className="muted small" style={{ margin: 'auto' }}>No messages yet. Say hi.</p>}
        {messages.map((msg) => {
          const mine = msg.user === user._id;
          return (
            <div key={msg._id} className={`message${mine ? ' mine' : ''}`}>
              <Avatar name={msg.username} size={28} />
              <div>
                {!dm && !mine && <div className="who">{msg.username}</div>}
                <div className="bubble">{msg.message}</div>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>
      <form className="input-box" onSubmit={handleSendMessage}>
        <input type="text" placeholder="Write a message" value={message} onChange={(e) => setMessage(e.target.value)} />
        <Button type="submit" variant="contained" disabled={!message.trim()}>Send</Button>
      </form>
      {error && <div className="error" style={{ margin: '0 12px 12px' }}>{error}</div>}
    </div>
  );
}

export default Messaging;

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../utils/api';
import { Send, MessageSquare, Users } from 'lucide-react';

export default function Chat() {
  const { user } = useAuth();
  const isTeacher = user?.role === 'teacher';

  const [selectedClass, setSelectedClass] = useState(isTeacher ? 1 : user?.class);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const pollRef = useRef(null);

  const fetchMessages = (cls = selectedClass) => {
    api.get(`/chat?class=${cls}`)
      .then(res => setMessages(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setLoading(true);
    setMessages([]);
    fetchMessages(selectedClass);
    clearInterval(pollRef.current);
    pollRef.current = setInterval(() => fetchMessages(selectedClass), 5000);
    return () => clearInterval(pollRef.current);
  }, [selectedClass]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await api.post('/chat', { content: text.trim(), class: selectedClass });
      setText('');
      fetchMessages(selectedClass);
    } finally {
      setSending(false);
    }
  };

  const isMe = (msg) => msg.sender === user?._id || msg.senderName === user?.name;

  // Count unread doubts per class (for teacher badge)
  const studentMessages = messages.filter(m => m.isFromStudent);

  return (
    <div className="layout">
      <Navbar />
      <main className="main-content" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 40px)', padding: '24px 36px' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div>
            <h1 className="page-title">{isTeacher ? 'Student Doubts' : 'Ask a Doubt'}</h1>
            <p className="page-subtitle">
              {isTeacher
                ? `Class ${selectedClass} · ${studentMessages.length} student message${studentMessages.length !== 1 ? 's' : ''}`
                : `Class ${user?.class} · Messages refresh automatically`}
            </p>
          </div>

          {/* Teacher class selector */}
          {isTeacher && (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <Users size={14} color="var(--text-3)" />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', fontWeight: 600 }}>CLASS</span>
              <div className="filter-tabs">
                {[1, 2, 3, 4].map(c => (
                  <button
                    key={c}
                    className={`filter-tab ${selectedClass === c ? 'active' : ''}`}
                    onClick={() => setSelectedClass(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="card chat-wrap" style={{ flex: 1, padding: 0, overflow: 'hidden' }}>
          {/* Messages */}
          <div className="messages-list">
            {loading ? (
              <div style={{ margin: 'auto', color: 'var(--text-3)', fontSize: '0.875rem' }}>Loading messages...</div>
            ) : messages.length === 0 ? (
              <div style={{ margin: 'auto', textAlign: 'center' }}>
                <MessageSquare size={32} color="var(--text-3)" style={{ margin: '0 auto 12px' }} />
                <p style={{ color: 'var(--text-2)', fontWeight: 500, fontSize: '0.875rem' }}>No messages yet in Class {selectedClass}</p>
                <p style={{ color: 'var(--text-3)', fontSize: '0.8rem', marginTop: 4 }}>
                  {isTeacher ? 'Students will appear here when they ask questions.' : 'Ask your first doubt!'}
                </p>
              </div>
            ) : (
              messages.map(msg => (
                <div key={msg._id} className={`msg-row ${isMe(msg) ? 'mine' : 'theirs'}`}>
                  {!isMe(msg) && (
                    <div className="msg-sender">
                      {msg.isFromStudent ? '🎒' : '👩‍🏫'} {msg.senderName}
                    </div>
                  )}
                  <div className={`message-bubble ${isMe(msg) ? 'mine' : 'theirs'}`}>
                    {msg.content}
                  </div>
                  <div className="msg-time">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form className="chat-input-row" onSubmit={send}>
            <input
              className="chat-input"
              placeholder={isTeacher
                ? `Reply to Class ${selectedClass} students...`
                : 'Type your question or message...'}
              value={text}
              onChange={e => setText(e.target.value)}
              disabled={sending}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!text.trim() || sending}
              style={{ padding: '10px 18px', flexShrink: 0 }}
            >
              <Send size={15} />
              {sending ? 'Sending...' : 'Send'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

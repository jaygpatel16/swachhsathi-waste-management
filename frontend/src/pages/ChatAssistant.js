import React, { useState, useEffect, useRef } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const LANG_OPTIONS = ['English', 'Hindi', 'Gujarati'];

export default function ChatAssistant() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    { role: 'bot', content: `Hello${user?.name ? ' ' + user.name.split(' ')[0] : ''}! I am your AI Waste Management Assistant powered by IBM Granite. Ask me anything about waste segregation, collection schedules, or how to report a problem. You can ask in English, Hindi, or Gujarati! 🌿` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState(user?.language || 'English');
  const [suggestions, setSuggestions] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    api.get('/chat/suggestions').then(r => setSuggestions(r.data.suggestions || [])).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return;
    const userMsg = text.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);
    try {
      const resp = await api.post('/chat', { message: userMsg, language });
      setMessages(prev => [...prev, { role: 'bot', content: resp.data.message }]);
    } catch {
      setMessages(prev => [...prev, { role: 'bot', content: 'Sorry, I am temporarily unavailable. Please call the AMC helpline at 1800-XXX-XXXX.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      <div className="page-header" style={{ marginBottom: 12 }}>
        <h1>🤖 AI Waste Assistant</h1>
        <p>Powered by IBM Granite LLM • Ask in Gujarati, Hindi, or English</p>
      </div>

      {/* Language selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        {LANG_OPTIONS.map(l => (
          <button key={l} className={`btn btn-sm ${language === l ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setLanguage(l)}>
            {l === 'Gujarati' ? '🇮🇳 gu' : l === 'Hindi' ? '🇮🇳 hi' : '🌐 en'} {l}
          </button>
        ))}
      </div>

      {/* Chat area */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', background: 'white', border: '1px solid #e5e7eb', borderRadius: 16 }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', gap: 8 }}>
              {m.role === 'bot' && (
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#f0fdf4', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                  🤖
                </div>
              )}
              <div className={`chat-bubble ${m.role === 'user' ? 'user' : 'bot'}`} style={{ maxWidth: '75%' }}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#f0fdf4', border: '1px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🤖</div>
              <div className="chat-bubble bot" style={{ color: '#9ca3af' }}>
                <span>Thinking</span>
                <span style={{ animation: 'pulse 1s infinite' }}>…</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick suggestions */}
        {messages.length <= 1 && suggestions.length > 0 && (
          <div style={{ padding: '0 16px 12px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {suggestions.slice(0, 4).map((s, i) => (
              <button key={i} onClick={() => sendMessage(s)} style={{ padding: '5px 12px', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 99, fontSize: 12, color: '#16a34a', cursor: 'pointer', fontFamily: 'inherit' }}>
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input row */}
        <div style={{ display: 'flex', gap: 10, padding: '12px 16px', borderTop: '1px solid #e5e7eb' }}>
          <input
            className="chat-input"
            placeholder={`Ask in ${language}…`}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            disabled={loading}
          />
          <button className="btn btn-primary" onClick={() => sendMessage()} disabled={loading || !input.trim()} style={{ flexShrink: 0 }}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

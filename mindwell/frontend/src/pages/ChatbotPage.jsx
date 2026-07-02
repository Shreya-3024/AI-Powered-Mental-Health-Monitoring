import React, { useState, useEffect, useRef } from 'react';
import Layout from '../components/shared/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiSend, FiRefreshCw, FiAlertTriangle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const QUICK_MESSAGES = [
  "I'm feeling really stressed today",
  "I can't sleep because of anxiety",
  "I need some motivation",
  "Help me with a breathing exercise",
  "I'm feeling sad and lonely",
];

export default function ChatbotPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    setMessages([{
      role: 'assistant',
      message: `Hi ${user?.name?.split(' ')[0] || 'there'} 👋 I'm MindBot, your AI mental wellness companion. I'm here to listen, support, and guide you through any emotional challenges. How are you feeling today?`,
      created_at: new Date().toISOString(),
      message_type: 'text'
    }]);
  }, [user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', message: msg, created_at: new Date().toISOString() }]);
    setSending(true);
    try {
      const { data } = await api.post('/chat/message', { message: msg, sessionId });
      if (!sessionId) setSessionId(data.data.sessionId);
      setMessages(prev => [...prev, { role: 'assistant', message: data.data.message, created_at: data.data.timestamp, message_type: data.data.isCrisis ? 'crisis' : 'text' }]);
    } catch { toast.error('Failed to send message'); setSending(false); }
    finally { setSending(false); }
  };

  const clearChat = () => {
    setSessionId(null);
    setMessages([{ role: 'assistant', message: `Starting a new session! How can I support you today, ${user?.name?.split(' ')[0] || 'friend'}?`, created_at: new Date().toISOString() }]);
  };

  const formatTime = (ts) => new Date(ts).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' });

  return (
    <Layout>
      <div className="flex flex-col h-full max-w-3xl mx-auto p-6" style={{ height: 'calc(100vh - 73px)' }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
              <span className="text-white text-lg">🤖</span>
            </div>
            <div>
              <h2 className="text-white font-semibold">MindBot</h2>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-emerald-400 text-xs">Always here for you</span>
              </div>
            </div>
          </div>
          <button onClick={clearChat} className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 rounded-xl text-gray-400 hover:text-white text-xs transition-all">
            <FiRefreshCw className="w-3.5 h-3.5" /> New Session
          </button>
        </div>

        {/* Crisis Banner */}
        <div className="flex-shrink-0 mb-4 p-3 bg-red-500/8 border border-red-500/15 rounded-xl flex items-center gap-3">
          <FiAlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <p className="text-gray-400 text-xs">In crisis? Call <span className="text-red-400 font-medium">988</span> (US) | India: <span className="text-red-400 font-medium">iCall 9152987821</span></p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                  <span className="text-sm">🤖</span>
                </div>
              )}
              <div className={`max-w-xs lg:max-w-md xl:max-w-lg ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-br-sm'
                    : msg.message_type === 'crisis' ? 'bg-red-500/10 border border-red-500/20 text-gray-200 rounded-bl-sm'
                    : 'bg-gray-800 text-gray-200 rounded-bl-sm'
                }`}>
                  {msg.message}
                </div>
                <span className="text-gray-600 text-xs px-1">{formatTime(msg.created_at)}</span>
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mr-2 flex-shrink-0">
                <span className="text-sm">🤖</span>
              </div>
              <div className="bg-gray-800 px-4 py-3 rounded-2xl rounded-bl-sm">
                <div className="flex gap-1">
                  {[0,1,2].map(i => <div key={i} className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick Messages */}
        <div className="flex-shrink-0 mb-3 flex gap-2 overflow-x-auto pb-1">
          {QUICK_MESSAGES.map((qm, i) => (
            <button key={i} onClick={() => sendMessage(qm)} disabled={sending}
              className="flex-shrink-0 px-3 py-1.5 bg-gray-800 border border-white/5 rounded-full text-gray-400 text-xs hover:text-white hover:border-indigo-500/30 transition-all disabled:opacity-50">
              {qm}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="flex-shrink-0 flex gap-3">
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder="How are you feeling? Share anything..." disabled={sending}
            className="flex-1 px-4 py-3 bg-gray-900 border border-white/10 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 text-sm" />
          <button onClick={() => sendMessage()} disabled={sending || !input.trim()}
            className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white hover:shadow-lg hover:shadow-indigo-500/25 transition-all disabled:opacity-50">
            <FiSend className="w-5 h-5" />
          </button>
        </div>
      </div>
    </Layout>
  );
}

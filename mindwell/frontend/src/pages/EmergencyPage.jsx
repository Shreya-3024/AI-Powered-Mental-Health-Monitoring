import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { FiPhone, FiGlobe, FiAlertTriangle, FiArrowLeft } from 'react-icons/fi';

const categoryColors = { crisis:'bg-red-500/10 border-red-500/20', suicide:'bg-red-600/10 border-red-600/20', anxiety:'bg-orange-500/10 border-orange-500/20', depression:'bg-blue-500/10 border-blue-500/20', general:'bg-indigo-500/10 border-indigo-500/20', domestic:'bg-pink-500/10 border-pink-500/20', substance:'bg-amber-500/10 border-amber-500/20', youth:'bg-green-500/10 border-green-500/20' };
const categoryTextColors = { crisis:'text-red-400', suicide:'text-red-400', anxiety:'text-orange-400', depression:'text-blue-400', general:'text-indigo-400', domestic:'text-pink-400', substance:'text-amber-400', youth:'text-green-400' };

export default function EmergencyPage() {
  const [contacts, setContacts] = useState([]);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    api.get('/emergency').then(r => setContacts(r.data.data)).catch(() => {
      setContacts([
        { id:1, name:'National Suicide Prevention Lifeline', phone:'988', category:'suicide', country:'USA', description:'24/7 crisis support', website:'https://988lifeline.org' },
        { id:2, name:'Crisis Text Line', phone:'Text HOME to 741741', category:'crisis', country:'USA', description:'Text-based support', website:'https://crisistextline.org' },
        { id:3, name:'iCall', phone:'9152987821', category:'general', country:'India', description:'Psychological support' },
        { id:4, name:'Vandrevala Foundation', phone:'1860-2662-345', category:'general', country:'India', description:'24/7 mental health' },
        { id:5, name:'AASRA', phone:'9820466627', category:'suicide', country:'India', description:'Suicide prevention' },
      ]);
    });
  }, []);

  const filtered = category === 'all' ? contacts : contacts.filter(c => c.category === category);
  const categories = ['all', ...new Set(contacts.map(c => c.category))];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Top Banner */}
      <div className="bg-red-500/10 border-b border-red-500/15 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <FiAlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-gray-300 text-sm">If you are in immediate danger, please call your local emergency services (112 in India, 911 in USA) immediately.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-gray-400 hover:text-white transition-colors"><FiArrowLeft className="w-5 h-5" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-white">Emergency Support</h1>
            <p className="text-gray-400 text-sm mt-1">You are not alone. Trained crisis counselors are available 24/7.</p>
          </div>
        </div>

        {/* Immediate Banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-red-600/15 to-rose-600/15 border border-red-500/20">
          <h2 className="text-white font-bold text-lg mb-2">Need immediate help?</h2>
          <p className="text-gray-300 text-sm mb-4">Talk to someone who cares. These resources are free, confidential, and available anytime.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a href="tel:988" className="flex items-center gap-3 p-3 bg-red-500/15 border border-red-500/25 rounded-xl hover:bg-red-500/25 transition-all">
              <FiPhone className="w-5 h-5 text-red-400" />
              <div>
                <p className="text-white font-semibold text-sm">Call 988 (USA)</p>
                <p className="text-gray-400 text-xs">Suicide & Crisis Lifeline</p>
              </div>
            </a>
            <a href="tel:9152987821" className="flex items-center gap-3 p-3 bg-indigo-500/15 border border-indigo-500/25 rounded-xl hover:bg-indigo-500/25 transition-all">
              <FiPhone className="w-5 h-5 text-indigo-400" />
              <div>
                <p className="text-white font-semibold text-sm">iCall (India)</p>
                <p className="text-gray-400 text-xs">9152987821</p>
              </div>
            </a>
          </div>
        </div>

        {/* Self-Care Tips */}
        <div className="p-5 rounded-2xl bg-gray-900 border border-white/5">
          <h3 className="text-white font-semibold mb-3">Immediate Coping Strategies</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              ['🌬️', 'Take 5 deep breaths', 'Breathe in for 4 counts, hold for 4, out for 4.'],
              ['🖐️', '5-4-3-2-1 Grounding', 'Name 5 things you see, 4 you can touch, 3 you hear.'],
              ['💧', 'Drink cold water', 'Splash cold water on your face to reset your nervous system.'],
              ['📱', 'Reach out', 'Text or call a trusted friend, family member, or counselor.'],
            ].map(([emoji, title, desc]) => (
              <div key={title} className="flex gap-3 p-3 bg-gray-800 rounded-xl">
                <span className="text-xl flex-shrink-0">{emoji}</span>
                <div>
                  <p className="text-white text-sm font-medium">{title}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm capitalize transition-all ${category === cat ? 'bg-indigo-500 text-white' : 'bg-gray-900 border border-white/5 text-gray-400 hover:text-white'}`}>
              {cat}
            </button>
          ))}
        </div>

        {/* Contacts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filtered.map(contact => (
            <div key={contact.id} className={`p-5 rounded-2xl border ${categoryColors[contact.category] || 'bg-gray-900 border-white/5'}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className={`text-xs font-medium capitalize ${categoryTextColors[contact.category] || 'text-gray-400'}`}>{contact.category}</span>
                  <p className="text-gray-500 text-xs">{contact.country}</p>
                </div>
              </div>
              <h3 className="text-white font-semibold text-sm mb-1">{contact.name}</h3>
              {contact.organization && <p className="text-gray-500 text-xs mb-2">{contact.organization}</p>}
              {contact.description && <p className="text-gray-400 text-xs mb-3">{contact.description}</p>}
              <div className="flex flex-col gap-2">
                <a href={`tel:${contact.phone}`} className="flex items-center gap-2 text-white text-sm font-medium hover:text-indigo-400 transition-colors">
                  <FiPhone className="w-4 h-4" /> {contact.phone}
                </a>
                {contact.website && (
                  <a href={contact.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-400 text-xs hover:text-indigo-400 transition-colors">
                    <FiGlobe className="w-3.5 h-3.5" /> Visit website
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        <p className="text-center text-gray-600 text-sm py-4">
          Remember: Seeking help is a sign of strength, not weakness. You deserve support. 💙
        </p>
      </div>
    </div>
  );
}

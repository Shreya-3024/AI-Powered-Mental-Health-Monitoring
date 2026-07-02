import React, { useState, useEffect } from 'react';
import Layout from '../components/shared/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiHeart, FiZap, FiRefreshCw } from 'react-icons/fi';

const categoryIcons = { meditation:'🧘', exercise:'🏃', breathing:'💨', sleep:'😴', nutrition:'🥗', social:'👥', therapy:'💬', mindfulness:'🌿', journaling:'✍️', general:'⭐' };
const categoryColors = { meditation:'from-violet-500 to-purple-600', exercise:'from-orange-500 to-amber-500', breathing:'from-cyan-500 to-blue-500', sleep:'from-indigo-500 to-blue-600', nutrition:'from-green-500 to-emerald-500', social:'from-pink-500 to-rose-500', therapy:'from-teal-500 to-cyan-600', mindfulness:'from-emerald-500 to-teal-500', journaling:'from-amber-500 to-yellow-500', general:'from-indigo-500 to-purple-500' };

const CATEGORIES = ['all', 'meditation', 'breathing', 'exercise', 'sleep', 'mindfulness', 'journaling', 'social'];

export default function WellnessPage() {
  const [recommendations, setRecommendations] = useState([]);
  const [motivation, setMotivation] = useState(null);
  const [category, setCategory] = useState('all');
  const [selectedRec, setSelectedRec] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [emotion, setEmotion] = useState('');

  useEffect(() => { fetchRecs(); fetchMotivation(); }, [category]);

  const fetchRecs = async () => {
    try {
      const q = category !== 'all' ? `?category=${category}` : '';
      const { data } = await api.get(`/recommendations${q}`);
      setRecommendations(data.data);
    } catch {}
  };

  const fetchMotivation = async () => {
    try { const { data } = await api.get('/recommendations/daily-motivation'); setMotivation(data.data); } catch {}
  };

  const generateAI = async () => {
    if (!emotion) { toast.error('Please select an emotion'); return; }
    setGenerating(true);
    try {
      const { data } = await api.post('/recommendations/generate', { emotion });
      toast.success('AI recommendation generated!');
      setSelectedRec(data.data);
      fetchRecs();
    } catch { toast.error('Generation failed'); } finally { setGenerating(false); }
  };

  const EMOTIONS = ['happy', 'sad', 'stressed', 'anxious', 'angry', 'motivated', 'neutral'];

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Wellness Hub</h1>
          <p className="text-gray-400 text-sm mt-1">Personalized wellness activities and recommendations for your mental health.</p>
        </div>

        {/* Motivation Banner */}
        {motivation && (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-600/15 via-purple-600/15 to-pink-600/15 border border-indigo-500/15">
            <div className="flex items-start gap-3">
              <span className="text-2xl">✨</span>
              <div>
                <p className="text-indigo-300 text-sm font-medium mb-1">Daily Motivation</p>
                <p className="text-white leading-relaxed">"{motivation.message}"</p>
              </div>
            </div>
          </div>
        )}

        {/* AI Generator */}
        <div className="p-5 rounded-2xl bg-gray-900 border border-white/5">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><FiZap className="w-4 h-4 text-indigo-400" />Generate AI Recommendation</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {EMOTIONS.map(e => (
              <button key={e} onClick={() => setEmotion(e)}
                className={`px-3 py-1.5 rounded-full text-sm capitalize transition-all ${emotion === e ? 'bg-indigo-500 text-white' : 'bg-gray-800 text-gray-400 hover:text-white border border-white/5'}`}>
                {e}
              </button>
            ))}
          </div>
          <button onClick={generateAI} disabled={generating || !emotion}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-white text-sm font-medium disabled:opacity-50 hover:shadow-lg transition-all">
            <FiRefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
            {generating ? 'Generating...' : 'Generate for ' + (emotion || 'emotion')}
          </button>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm capitalize transition-all ${category === cat ? 'bg-indigo-500 text-white' : 'bg-gray-900 border border-white/5 text-gray-400 hover:text-white'}`}>
              {categoryIcons[cat] || '⭐'} {cat}
            </button>
          ))}
        </div>

        {/* Recommendations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendations.length === 0 ? (
            <div className="col-span-3 text-center py-12 text-gray-600">
              <FiHeart className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No recommendations found for this category.</p>
            </div>
          ) : recommendations.map(rec => (
            <div key={rec.id} onClick={() => setSelectedRec(selectedRec?.id === rec.id ? null : rec)}
              className={`p-5 rounded-2xl border cursor-pointer transition-all hover:-translate-y-1 duration-300 ${selectedRec?.id === rec.id ? 'border-indigo-500/40 bg-indigo-500/5' : 'bg-gray-900 border-white/5 hover:border-white/10'}`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${categoryColors[rec.category] || 'from-indigo-500 to-purple-500'} flex items-center justify-center text-xl`}>
                  {categoryIcons[rec.category] || '⭐'}
                </div>
                <div>
                  <span className="text-xs text-gray-500 capitalize">{rec.category}</span>
                  {rec.duration_minutes && <span className="text-xs text-gray-600 ml-2">· {rec.duration_minutes} min</span>}
                </div>
              </div>
              <h3 className="text-white font-semibold text-sm mb-2">{rec.title}</h3>
              <p className="text-gray-400 text-xs leading-relaxed line-clamp-2">{rec.description}</p>
              {rec.difficulty && (
                <span className={`mt-3 inline-block px-2 py-0.5 rounded-full text-xs ${rec.difficulty === 'beginner' ? 'bg-green-500/10 text-green-400' : rec.difficulty === 'intermediate' ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'}`}>
                  {rec.difficulty}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Detail Panel */}
        {selectedRec && (
          <div className="bg-gray-900 border border-indigo-500/20 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-white font-semibold text-lg">{selectedRec.title}</h3>
              <button onClick={() => setSelectedRec(null)} className="text-gray-500 hover:text-white text-xl">×</button>
            </div>
            <p className="text-gray-300 leading-relaxed">{selectedRec.description}</p>
            {selectedRec.content && (
              <div className="p-4 bg-gray-800 rounded-xl">
                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{selectedRec.content}</p>
              </div>
            )}
            {selectedRec.benefits && (
              <div>
                <p className="text-gray-400 text-sm font-medium mb-2">Benefits</p>
                <div className="flex flex-wrap gap-2">
                  {selectedRec.benefits.map((b, i) => <span key={i} className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs">{b}</span>)}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}

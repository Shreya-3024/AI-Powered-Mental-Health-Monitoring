import React, { useState, useEffect } from 'react';
import Layout from '../components/shared/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiSave, FiTrash2 } from 'react-icons/fi';

const MOODS = [
  { score: 1, label: 'terrible', emoji: '😭', color: 'bg-red-900/30 border-red-700/40 hover:bg-red-900/50' },
  { score: 2, label: 'bad', emoji: '😢', color: 'bg-red-800/30 border-red-600/40 hover:bg-red-800/50' },
  { score: 3, label: 'poor', emoji: '😞', color: 'bg-orange-900/30 border-orange-700/40 hover:bg-orange-900/50' },
  { score: 4, label: 'okay', emoji: '😕', color: 'bg-orange-800/30 border-orange-600/40 hover:bg-orange-800/50' },
  { score: 5, label: 'neutral', emoji: '😐', color: 'bg-yellow-900/30 border-yellow-700/40 hover:bg-yellow-900/50' },
  { score: 6, label: 'good', emoji: '🙂', color: 'bg-lime-900/30 border-lime-700/40 hover:bg-lime-900/50' },
  { score: 7, label: 'great', emoji: '😊', color: 'bg-green-900/30 border-green-700/40 hover:bg-green-900/50' },
  { score: 8, label: 'excellent', emoji: '😄', color: 'bg-teal-900/30 border-teal-700/40 hover:bg-teal-900/50' },
  { score: 9, label: 'amazing', emoji: '🥰', color: 'bg-cyan-900/30 border-cyan-700/40 hover:bg-cyan-900/50' },
  { score: 10, label: 'blissful', emoji: '🤩', color: 'bg-indigo-900/30 border-indigo-700/40 hover:bg-indigo-900/50' },
];

const EMOTIONS = [
  { id: 'happy', label: 'Happy', emoji: '😊', color: '#fbbf24' },
  { id: 'sad', label: 'Sad', emoji: '😢', color: '#60a5fa' },
  { id: 'angry', label: 'Angry', emoji: '😠', color: '#f87171' },
  { id: 'stressed', label: 'Stressed', emoji: '😤', color: '#fb923c' },
  { id: 'anxious', label: 'Anxious', emoji: '😰', color: '#a78bfa' },
  { id: 'motivated', label: 'Motivated', emoji: '💪', color: '#34d399' },
  { id: 'fearful', label: 'Fearful', emoji: '😨', color: '#f472b6' },
  { id: 'disgusted', label: 'Disgusted', emoji: '🤢', color: '#86efac' },
  { id: 'surprised', label: 'Surprised', emoji: '😲', color: '#67e8f9' },
  { id: 'neutral', label: 'Neutral', emoji: '😑', color: '#9ca3af' },
];

const ACTIVITIES = ['Exercise', 'Meditation', 'Reading', 'Socializing', 'Work', 'Family Time', 'Creative Activities', 'Nature Walk', 'Music', 'Self-Care'];

export default function MoodTrackerPage() {
  const [form, setForm] = useState({ mood_score: null, mood_label: '', primary_emotion: '', secondary_emotions: [], stress_level: 5, sleep_hours: 7, sleep_quality: 'good', energy_level: 5, activities: [], notes: '' });
  const [logs, setLogs] = useState([]);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => { fetchLogs(); }, []);

  const fetchLogs = async () => {
    try { const { data } = await api.get('/moods?limit=10'); setLogs(data.data); } catch {}
  };

  const handleSubmit = async () => {
    if (!form.mood_score || !form.primary_emotion) { toast.error('Please select mood and primary emotion'); return; }
    setSaving(true);
    try {
      await api.post('/moods', form);
      toast.success('Mood logged successfully! 🎉');
      setForm({ mood_score: null, mood_label: '', primary_emotion: '', secondary_emotions: [], stress_level: 5, sleep_hours: 7, sleep_quality: 'good', energy_level: 5, activities: [], notes: '' });
      setStep(1);
      fetchLogs();
    } catch { toast.error('Failed to log mood'); } finally { setSaving(false); }
  };

  const toggleActivity = (a) => setForm(f => ({ ...f, activities: f.activities.includes(a) ? f.activities.filter(x => x !== a) : [...f.activities, a] }));
  const toggleSecondaryEmotion = (e) => setForm(f => ({ ...f, secondary_emotions: f.secondary_emotions.includes(e) ? f.secondary_emotions.filter(x => x !== e) : [...f.secondary_emotions, e] }));

  const Slider = ({ label, value, onChange, max = 10, color = 'bg-indigo-500' }) => (
    <div>
      <div className="flex justify-between mb-2">
        <span className="text-gray-300 text-sm">{label}</span>
        <span className="text-white font-bold">{value}/10</span>
      </div>
      <input type="range" min="1" max={max} value={value} onChange={e => onChange(parseInt(e.target.value))}
        className="w-full h-2 rounded-full appearance-none cursor-pointer" style={{ accentColor: '#6366f1' }} />
    </div>
  );

  return (
    <Layout>
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Mood Tracker</h1>
          <p className="text-gray-400 text-sm mt-1">How are you feeling today? Log your mood to track patterns over time.</p>
        </div>

        {/* Step Progress */}
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(s => (
            <React.Fragment key={s}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= s ? 'bg-indigo-500 text-white' : 'bg-gray-800 text-gray-500'}`}>{s}</div>
              {s < 3 && <div className={`flex-1 h-0.5 ${step > s ? 'bg-indigo-500' : 'bg-gray-800'}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1: Mood Selection */}
        {step === 1 && (
          <div className="bg-gray-900 border border-white/5 rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="text-white font-semibold mb-4">How is your overall mood? (1–10)</h3>
              <div className="grid grid-cols-5 gap-2">
                {MOODS.map(m => (
                  <button key={m.score} onClick={() => setForm(f => ({ ...f, mood_score: m.score, mood_label: m.label }))}
                    className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${form.mood_score === m.score ? 'ring-2 ring-indigo-500 scale-105 ' + m.color : m.color}`}>
                    <span className="text-2xl">{m.emoji}</span>
                    <span className="text-xs text-gray-300 capitalize">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-4">Primary Emotion</h3>
              <div className="grid grid-cols-5 gap-2">
                {EMOTIONS.map(e => (
                  <button key={e.id} onClick={() => setForm(f => ({ ...f, primary_emotion: e.id }))}
                    className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${form.primary_emotion === e.id ? 'ring-2 ring-indigo-500 bg-indigo-500/20 border-indigo-500/40' : 'bg-gray-800 border-white/5 hover:bg-gray-700'}`}>
                    <span className="text-xl">{e.emoji}</span>
                    <span className="text-xs text-gray-300">{e.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => form.mood_score && form.primary_emotion && setStep(2)}
              disabled={!form.mood_score || !form.primary_emotion}
              className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-white font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-all">
              Continue →
            </button>
          </div>
        )}

        {/* Step 2: Sliders */}
        {step === 2 && (
          <div className="bg-gray-900 border border-white/5 rounded-2xl p-6 space-y-6">
            <h3 className="text-white font-semibold">Physical & Mental State</h3>
            <Slider label="Stress Level" value={form.stress_level} onChange={v => setForm(f => ({ ...f, stress_level: v }))} />
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-300 text-sm">Sleep Hours</span>
                <span className="text-white font-bold">{form.sleep_hours}h</span>
              </div>
              <input type="range" min="0" max="14" step="0.5" value={form.sleep_hours} onChange={e => setForm(f => ({ ...f, sleep_hours: parseFloat(e.target.value) }))} className="w-full h-2 rounded-full appearance-none cursor-pointer" style={{ accentColor: '#6366f1' }} />
            </div>
            <div>
              <label className="text-gray-300 text-sm block mb-2">Sleep Quality</label>
              <div className="grid grid-cols-5 gap-2">
                {['very_poor','poor','fair','good','excellent'].map(q => (
                  <button key={q} onClick={() => setForm(f => ({ ...f, sleep_quality: q }))}
                    className={`px-2 py-2 rounded-xl text-xs font-medium capitalize transition-all ${form.sleep_quality === q ? 'bg-indigo-500 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                    {q.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
            <Slider label="Energy Level" value={form.energy_level} onChange={v => setForm(f => ({ ...f, energy_level: v }))} />

            <div>
              <h4 className="text-gray-300 text-sm font-medium mb-3">Secondary Emotions (optional)</h4>
              <div className="flex flex-wrap gap-2">
                {EMOTIONS.filter(e => e.id !== form.primary_emotion).map(e => (
                  <button key={e.id} onClick={() => toggleSecondaryEmotion(e.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${form.secondary_emotions.includes(e.id) ? 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-300' : 'bg-gray-800 border border-white/5 text-gray-400 hover:border-white/20'}`}>
                    {e.emoji} {e.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 py-3 bg-gray-800 rounded-xl text-gray-300 font-semibold hover:bg-gray-700 transition-all">← Back</button>
              <button onClick={() => setStep(3)} className="flex-1 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-white font-semibold transition-all">Continue →</button>
            </div>
          </div>
        )}

        {/* Step 3: Activities + Notes */}
        {step === 3 && (
          <div className="bg-gray-900 border border-white/5 rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="text-white font-semibold mb-4">Activities Today (optional)</h3>
              <div className="flex flex-wrap gap-2">
                {ACTIVITIES.map(a => (
                  <button key={a} onClick={() => toggleActivity(a)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-all ${form.activities.includes(a) ? 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-300' : 'bg-gray-800 border border-white/5 text-gray-400 hover:border-white/20'}`}>
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-white font-semibold mb-2">Notes (optional)</h3>
              <textarea rows={4} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="What's on your mind today? Any thoughts or reflections..."
                className="w-full px-4 py-3 bg-gray-800 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 resize-none" />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 py-3 bg-gray-800 rounded-xl text-gray-300 font-semibold hover:bg-gray-700 transition-all">← Back</button>
              <button onClick={handleSubmit} disabled={saving} className="flex-1 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-white font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                <FiSave className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Mood Log'}
              </button>
            </div>
          </div>
        )}

        {/* Recent Logs */}
        {logs.length > 0 && (
          <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-4">Recent Mood Logs</h3>
            <div className="space-y-3">
              {logs.map(log => (
                <div key={log.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{MOODS.find(m => m.score === log.mood_score)?.emoji || '😐'}</span>
                    <div>
                      <p className="text-white text-sm font-medium capitalize">{log.mood_label} — {log.primary_emotion}</p>
                      <p className="text-gray-500 text-xs">{new Date(log.logged_at).toLocaleDateString('en', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-xs">Mood: <span className="text-indigo-400 font-bold">{log.mood_score}/10</span></p>
                    <p className="text-gray-400 text-xs">Stress: <span className="text-orange-400 font-bold">{log.stress_level}/10</span></p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

import React, { useState, useEffect } from 'react';
import { Radar, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, RadialLinearScale, BarElement, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';
import Layout from '../components/shared/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiCpu, FiSend, FiTrendingUp } from 'react-icons/fi';

ChartJS.register(RadialLinearScale, BarElement, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const emotionColors = { happy:'#fbbf24', sad:'#60a5fa', angry:'#f87171', stressed:'#fb923c', anxious:'#a78bfa', motivated:'#34d399', fearful:'#f472b6', disgusted:'#86efac', surprised:'#67e8f9', neutral:'#9ca3af' };

export default function AnalysisPage() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [wellness, setWellness] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    api.get('/analysis/history?limit=5').then(r => setHistory(r.data.data)).catch(() => {});
    api.get('/analysis/wellness-score').then(r => setWellness(r.data.data)).catch(() => {});
  }, []);

  const handleAnalyze = async () => {
    if (!text.trim() || text.trim().length < 10) { toast.error('Please enter at least 10 characters'); return; }
    setAnalyzing(true);
    try {
      const { data } = await api.post('/analysis/analyze', { text, source_type: 'manual' });
      setResult(data.data);
      toast.success('Analysis complete!');
      const r2 = await api.get('/analysis/history?limit=5');
      setHistory(r2.data.data);
    } catch { toast.error('Analysis failed'); } finally { setAnalyzing(false); }
  };

  const emotionEntries = result ? Object.entries(result.detected_emotions).sort((a,b) => b[1]-a[1]) : [];

  const radarData = result ? {
    labels: emotionEntries.map(([k]) => k.charAt(0).toUpperCase() + k.slice(1)),
    datasets: [{ label: 'Emotion Score', data: emotionEntries.map(([,v]) => Math.round(v * 100)), backgroundColor: 'rgba(99,102,241,0.15)', borderColor: '#6366f1', pointBackgroundColor: '#6366f1', pointRadius: 4, borderWidth: 2 }]
  } : null;

  const sentimentColor = (label) => ({ very_positive: 'text-emerald-400', positive: 'text-green-400', neutral: 'text-gray-400', negative: 'text-orange-400', very_negative: 'text-red-400' }[label] || 'text-gray-400');

  return (
    <Layout>
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">AI Emotion Analysis</h1>
          <p className="text-gray-400 text-sm mt-1">Enter any text and our AI will detect your emotions and provide insights.</p>
        </div>

        {/* Wellness Score Card */}
        {wellness && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-gradient-to-br from-indigo-600/15 to-purple-600/15 border border-indigo-500/15 flex flex-col items-center">
              <p className="text-gray-400 text-xs mb-2">Overall Wellness</p>
              <p className="text-4xl font-bold text-white">{wellness.overallScore}</p>
              <p className="text-gray-500 text-xs mt-1">/ 100</p>
            </div>
            {Object.entries(wellness.breakdown || {}).map(([key, val]) => (
              <div key={key} className="p-4 rounded-2xl bg-gray-900 border border-white/5">
                <p className="text-gray-500 text-xs capitalize mb-1">{key}</p>
                <p className="text-xl font-bold text-white">{Math.round(val)}</p>
                <div className="mt-2 h-1 bg-gray-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" style={{ width: `${Math.min(val, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="bg-gray-900 border border-white/5 rounded-2xl p-6 space-y-4">
          <h3 className="text-white font-semibold flex items-center gap-2"><FiCpu className="w-5 h-5 text-indigo-400" />Analyze Text</h3>
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Enter your thoughts, feelings, or any text for emotion analysis... (min. 10 characters)" rows={5}
            className="w-full px-4 py-3 bg-gray-800 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 resize-none" />
          <div className="flex items-center justify-between">
            <span className="text-gray-600 text-xs">{text.length} characters</span>
            <button onClick={handleAnalyze} disabled={analyzing || text.length < 10}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-white font-medium text-sm hover:shadow-lg transition-all disabled:opacity-50">
              <FiSend className="w-4 h-4" /> {analyzing ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
        </div>

        {/* Results */}
        {result && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Summary */}
            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6 space-y-4">
              <h3 className="text-white font-semibold">Analysis Results</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-800 rounded-xl">
                  <p className="text-gray-500 text-xs">Dominant Emotion</p>
                  <p className="text-white font-bold capitalize mt-1">{result.dominant_emotion}</p>
                </div>
                <div className="p-3 bg-gray-800 rounded-xl">
                  <p className="text-gray-500 text-xs">Sentiment</p>
                  <p className={`font-bold capitalize mt-1 ${sentimentColor(result.sentiment_label)}`}>{result.sentiment_label?.replace('_', ' ')}</p>
                </div>
                <div className="p-3 bg-gray-800 rounded-xl">
                  <p className="text-gray-500 text-xs">Wellness Score</p>
                  <p className="text-white font-bold mt-1">{result.mental_wellness_score}/100</p>
                </div>
                <div className="p-3 bg-gray-800 rounded-xl">
                  <p className="text-gray-500 text-xs">Confidence</p>
                  <p className="text-white font-bold mt-1">{Math.round((result.confidence_score || 0) * 100)}%</p>
                </div>
              </div>

              {result.ai_insights && (
                <div className="p-4 bg-indigo-500/8 border border-indigo-500/15 rounded-xl">
                  <p className="text-indigo-300 text-xs font-medium mb-1">AI Insights</p>
                  <p className="text-gray-300 text-sm leading-relaxed">{result.ai_insights}</p>
                </div>
              )}

              {result.recommendations?.length > 0 && (
                <div>
                  <p className="text-gray-400 text-xs font-medium mb-2">Recommendations</p>
                  <div className="space-y-2">
                    {result.recommendations.map((rec, i) => (
                      <div key={i} className="flex gap-2 text-sm text-gray-300">
                        <span className="text-indigo-400 flex-shrink-0">•</span>
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Radar Chart */}
            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-4">Emotion Distribution</h3>
              {radarData && (
                <div className="h-56">
                  <Radar data={radarData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { r: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#6b7280', font: { size: 10 } }, pointLabels: { color: '#9ca3af', font: { size: 11 } }, beginAtZero: true, max: 100 } } }} />
                </div>
              )}
              <div className="mt-4 grid grid-cols-2 gap-1">
                {emotionEntries.slice(0, 6).map(([emotion, score]) => (
                  <div key={emotion} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: emotionColors[emotion] || '#9ca3af' }} />
                    <span className="text-gray-400 text-xs capitalize">{emotion}</span>
                    <span className="text-gray-500 text-xs ml-auto">{Math.round(score * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><FiTrendingUp className="w-4 h-4 text-indigo-400" />Recent Analysis History</h3>
            <div className="space-y-3">
              {history.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-800 rounded-xl">
                  <div>
                    <p className="text-white text-sm font-medium capitalize">{item.dominant_emotion} — <span className={sentimentColor(item.sentiment_label)}>{item.sentiment_label?.replace('_', ' ')}</span></p>
                    <p className="text-gray-500 text-xs mt-0.5">{item.input_text?.substring(0, 60)}...</p>
                  </div>
                  <div className="text-right flex-shrink-0 ml-4">
                    <p className="text-white text-sm font-bold">{item.mental_wellness_score}/100</p>
                    <p className="text-gray-600 text-xs">{new Date(item.analyzed_at).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</p>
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

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler } from 'chart.js';
import { FiActivity, FiBook, FiBarChart2, FiHeart, FiMessageCircle, FiTrendingUp, FiAlertTriangle, FiPlus } from 'react-icons/fi';
import Layout from '../components/shared/Layout';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler);

const emotionColors = { happy:'#fbbf24', sad:'#60a5fa', angry:'#f87171', stressed:'#fb923c', anxious:'#a78bfa', motivated:'#34d399', fearful:'#f472b6', neutral:'#9ca3af', disgusted:'#86efac', surprised:'#67e8f9' };

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [wellness, setWellness] = useState(null);
  const [motivation, setMotivation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [s, w, m] = await Promise.all([
          api.get('/moods/stats?period=7'),
          api.get('/analysis/wellness-score'),
          api.get('/recommendations/daily-motivation'),
        ]);
        setStats(s.data.data);
        setWellness(w.data.data);
        setMotivation(m.data.data);
      } catch (e) {} finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  const moodChartData = stats ? {
    labels: stats.timeline.map(d => new Date(d.date).toLocaleDateString('en', { weekday: 'short' })),
    datasets: [{
      label: 'Mood', data: stats.timeline.map(d => parseFloat(d.avg_mood || 0).toFixed(1)),
      borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.08)', fill: true, tension: 0.4, pointBackgroundColor: '#6366f1', pointRadius: 4
    }, {
      label: 'Stress', data: stats.timeline.map(d => parseFloat(d.avg_stress || 0).toFixed(1)),
      borderColor: '#f87171', backgroundColor: 'rgba(248,113,113,0.05)', fill: true, tension: 0.4, pointBackgroundColor: '#f87171', pointRadius: 4
    }]
  } : null;

  const emotionChartData = stats?.emotionDistribution?.length ? {
    labels: stats.emotionDistribution.map(e => e.primary_emotion),
    datasets: [{ data: stats.emotionDistribution.map(e => e.count), backgroundColor: stats.emotionDistribution.map(e => emotionColors[e.primary_emotion] || '#9ca3af'), borderWidth: 0, hoverOffset: 6 }]
  } : null;

  const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#6b7280', font: { size: 11 } } }, y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#6b7280', font: { size: 11 } }, min: 0, max: 10 } } };

  const scoreColor = (s) => s >= 75 ? 'text-emerald-400' : s >= 50 ? 'text-amber-400' : 'text-red-400';
  const scoreBg = (s) => s >= 75 ? 'from-emerald-500 to-teal-500' : s >= 50 ? 'from-amber-500 to-orange-500' : 'from-red-500 to-rose-600';

  const quickActions = [
    { to: '/mood-tracker', icon: FiActivity, label: 'Log Mood', color: 'from-blue-500 to-cyan-500' },
    { to: '/journal', icon: FiBook, label: 'Write Journal', color: 'from-violet-500 to-purple-600' },
    { to: '/chatbot', icon: FiMessageCircle, label: 'Talk to MindBot', color: 'from-emerald-500 to-teal-500' },
    { to: '/analysis', icon: FiBarChart2, label: 'AI Analysis', color: 'from-rose-500 to-pink-600' },
  ];

  return (
    <Layout>
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        {/* Welcome */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋</h1>
            <p className="text-gray-400 text-sm mt-1">{new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          </div>
          <Link to="/mood-tracker" className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-white text-sm font-medium hover:shadow-lg hover:shadow-indigo-500/25 transition-all">
            <FiPlus className="w-4 h-4" /> Log Today's Mood
          </Link>
        </div>

        {/* Daily Motivation */}
        {motivation && (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-600/15 via-purple-600/15 to-pink-600/15 border border-indigo-500/15">
            <p className="text-indigo-300 text-sm font-medium mb-1">✨ Daily Motivation</p>
            <p className="text-white text-base leading-relaxed">"{motivation.message}"</p>
          </div>
        )}

        {/* Wellness Score + Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Wellness Score */}
          <div className="col-span-2 lg:col-span-1 p-5 rounded-2xl bg-gray-900 border border-white/5 flex flex-col items-center justify-center">
            <p className="text-gray-400 text-sm mb-3">Wellness Score</p>
            <div className="relative w-20 h-20 mb-3">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.9" fill="none" stroke={wellness?.overallScore >= 75 ? '#34d399' : wellness?.overallScore >= 50 ? '#fbbf24' : '#f87171'} strokeWidth="3"
                  strokeDasharray={`${(wellness?.overallScore || 0)} 100`} strokeLinecap="round" />
              </svg>
              <span className={`absolute inset-0 flex items-center justify-center text-xl font-bold ${scoreColor(wellness?.overallScore || 0)}`}>{wellness?.overallScore || 0}</span>
            </div>
            <p className="text-gray-500 text-xs">Last 7 days</p>
          </div>

          {[
            { label: 'Avg Mood', value: stats?.overall?.avg_mood ? `${parseFloat(stats.overall.avg_mood).toFixed(1)}/10` : '--', icon: FiTrendingUp, color: 'text-blue-400', bg: 'bg-blue-500/10' },
            { label: 'Avg Stress', value: stats?.overall?.avg_stress ? `${parseFloat(stats.overall.avg_stress).toFixed(1)}/10` : '--', icon: FiActivity, color: 'text-orange-400', bg: 'bg-orange-500/10' },
            { label: 'Logs This Week', value: stats?.overall?.total_logs || 0, icon: FiBarChart2, color: 'text-purple-400', bg: 'bg-purple-500/10' },
          ].map((item, i) => (
            <div key={i} className="p-5 rounded-2xl bg-gray-900 border border-white/5 flex flex-col justify-between">
              <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center mb-3`}>
                <item.icon className={`w-5 h-5 ${item.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{item.value}</p>
                <p className="text-gray-500 text-sm">{item.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 rounded-2xl bg-gray-900 border border-white/5">
            <h3 className="text-white font-semibold mb-4">Mood & Stress — Last 7 Days</h3>
            <div className="h-52">
              {moodChartData ? <Line data={moodChartData} options={chartOptions} /> : <div className="h-full flex items-center justify-center text-gray-600 text-sm">No data yet. Start logging your mood!</div>}
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-gray-900 border border-white/5">
            <h3 className="text-white font-semibold mb-4">Emotion Breakdown</h3>
            <div className="h-52 flex items-center justify-center">
              {emotionChartData ? <Doughnut data={emotionChartData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { color: '#9ca3af', font: { size: 11 }, padding: 8 } } }, cutout: '70%' }} />
                : <div className="text-gray-600 text-sm text-center">Log moods to see your emotion distribution</div>}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-white font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {quickActions.map(action => (
              <Link key={action.to} to={action.to}
                className="group p-5 rounded-2xl bg-gray-900 border border-white/5 hover:border-indigo-500/20 transition-all hover:-translate-y-1 duration-300 flex flex-col items-center gap-3 text-center">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <span className="text-gray-300 text-sm font-medium group-hover:text-white transition-colors">{action.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Emergency Banner */}
        <div className="p-4 rounded-2xl bg-red-500/8 border border-red-500/15 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FiAlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-gray-300 text-sm">Need immediate support? Crisis helplines are available 24/7.</p>
          </div>
          <Link to="/emergency" className="flex-shrink-0 px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400 text-sm font-medium hover:bg-red-500/30 transition-colors">
            Get Help
          </Link>
        </div>
      </div>
    </Layout>
  );
}

import React, { useState, useEffect } from 'react';
import Layout from '../components/shared/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiUsers, FiActivity, FiBarChart2, FiMessageCircle, FiTrash2, FiToggleLeft, FiToggleRight, FiSearch } from 'react-icons/fi';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    api.get('/admin/dashboard').then(r => setStats(r.data.data)).catch(() => {});
    api.get('/admin/users?limit=50').then(r => setUsers(r.data.data)).catch(() => {});
  }, []);

  const toggleUser = async (id, current) => {
    try {
      await api.patch(`/admin/users/${id}/status`);
      setUsers(u => u.map(x => x.id === id ? { ...x, is_active: !current } : x));
      toast.success(`User ${current ? 'deactivated' : 'activated'}`);
    } catch { toast.error('Failed to update user'); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user and all their data?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(u => u.filter(x => x.id !== id));
      toast.success('User deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const filtered = users.filter(u => !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="p-5 rounded-2xl bg-gray-900 border border-white/5">
      <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <p className="text-2xl font-bold text-white">{value ?? '—'}</p>
      <p className="text-gray-500 text-sm">{label}</p>
    </div>
  );

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-gray-400 text-sm mt-1">Manage users, monitor analytics, and oversee system health.</p>
          </div>
          <span className="px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs rounded-xl font-medium">Admin Panel</span>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-white/5 pb-4">
          {[['overview', 'Overview'], ['users', 'Users']].map(([t, l]) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === t ? 'bg-indigo-500 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>{l}</button>
          ))}
        </div>

        {tab === 'overview' && stats && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={FiUsers} label="Total Users" value={stats.stats?.totalUsers} color="bg-blue-500" />
              <StatCard icon={FiActivity} label="Active Users" value={stats.stats?.activeUsers} color="bg-emerald-500" />
              <StatCard icon={FiBarChart2} label="Mood Logs (30d)" value={stats.stats?.moodLogs} color="bg-violet-500" />
              <StatCard icon={FiMessageCircle} label="Chat Messages" value={stats.stats?.chatMessages} color="bg-rose-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Emotion Stats */}
              <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
                <h3 className="text-white font-semibold mb-4">Top Emotions (30 days)</h3>
                <div className="space-y-3">
                  {(stats.emotionStats || []).slice(0, 6).map(e => {
                    const max = stats.emotionStats[0]?.count || 1;
                    return (
                      <div key={e.primary_emotion} className="flex items-center gap-3">
                        <span className="text-gray-400 text-sm capitalize w-20">{e.primary_emotion}</span>
                        <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" style={{ width: `${(e.count / max) * 100}%` }} />
                        </div>
                        <span className="text-gray-500 text-xs w-8 text-right">{e.count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Users */}
              <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
                <h3 className="text-white font-semibold mb-4">Recent Signups</h3>
                <div className="space-y-3">
                  {(stats.recentUsers || []).slice(0, 6).map(u => (
                    <div key={u.id} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-indigo-400 text-sm font-semibold">{u.name?.[0]}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{u.name}</p>
                        <p className="text-gray-500 text-xs truncate">{u.email}</p>
                      </div>
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 ${u.is_active ? 'bg-emerald-400' : 'bg-gray-600'}`} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'users' && (
          <div className="bg-gray-900 border border-white/5 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-white/5">
              <div className="relative max-w-xs">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..." className="w-full pl-9 pr-4 py-2 bg-gray-800 border border-white/10 rounded-xl text-white text-sm placeholder-gray-500 focus:outline-none focus:border-indigo-500" />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-gray-500 text-xs font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u.id} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-indigo-400 text-xs font-bold">{u.name?.[0]}</span>
                          </div>
                          <span className="text-white text-sm">{u.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-sm">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-purple-500/15 text-purple-400' : 'bg-gray-800 text-gray-400'}`}>{u.role}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs ${u.is_active ? 'bg-emerald-500/15 text-emerald-400' : 'bg-gray-800 text-gray-500'}`}>{u.is_active ? 'Active' : 'Inactive'}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button onClick={() => toggleUser(u.id, u.is_active)} className={`${u.is_active ? 'text-emerald-400 hover:text-emerald-300' : 'text-gray-500 hover:text-emerald-400'} transition-colors`}>
                            {u.is_active ? <FiToggleRight className="w-5 h-5" /> : <FiToggleLeft className="w-5 h-5" />}
                          </button>
                          <button onClick={() => deleteUser(u.id)} className="text-gray-600 hover:text-red-400 transition-colors"><FiTrash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && <div className="text-center py-8 text-gray-600 text-sm">No users found</div>}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

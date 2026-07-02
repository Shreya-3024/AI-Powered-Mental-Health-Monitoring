import React, { useState, useEffect } from 'react';
import Layout from '../components/shared/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiBookOpen, FiCpu } from 'react-icons/fi';

export default function JournalPage() {
  const [entries, setEntries] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', tags: '', is_private: true });
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);

  useEffect(() => { fetchEntries(); }, []);

  const fetchEntries = async () => {
    try { const { data } = await api.get('/journals?limit=20'); setEntries(data.data); } catch {}
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.content.trim()) { toast.error('Title and content are required'); return; }
    setSaving(true);
    try {
      const payload = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
      if (editing) { await api.put(`/journals/${editing}`, payload); toast.success('Entry updated'); }
      else { await api.post('/journals', payload); toast.success('Journal entry saved! ✍️'); }
      setForm({ title: '', content: '', tags: '', is_private: true }); setEditing(null); setShowForm(false); fetchEntries();
    } catch { toast.error('Failed to save entry'); } finally { setSaving(false); }
  };

  const handleEdit = (entry) => {
    setEditing(entry.id);
    setForm({ title: entry.title, content: entry.content, tags: Array.isArray(entry.tags) ? entry.tags.join(', ') : '', is_private: entry.is_private });
    setShowForm(true); setSelectedEntry(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this entry?')) return;
    try { await api.delete(`/journals/${id}`); toast.success('Entry deleted'); fetchEntries(); if (selectedEntry?.id === id) setSelectedEntry(null); } catch { toast.error('Failed to delete'); }
  };

  const handleAnalyze = async (entry) => {
    setAnalyzing(true);
    try {
      const { data } = await api.post('/analysis/analyze', { text: entry.content, source_type: 'journal', source_id: entry.id });
      toast.success(`Analysis complete! Dominant emotion: ${data.data.dominant_emotion}`);
      fetchEntries();
    } catch { toast.error('Analysis failed'); } finally { setAnalyzing(false); }
  };

  const filteredEntries = entries.filter(e => !search || e.title.toLowerCase().includes(search.toLowerCase()) || (e.preview || '').toLowerCase().includes(search.toLowerCase()));

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">My Journal</h1>
            <p className="text-gray-400 text-sm mt-1">Express your thoughts and let AI understand your emotions.</p>
          </div>
          <button onClick={() => { setShowForm(true); setEditing(null); setForm({ title: '', content: '', tags: '', is_private: true }); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-white text-sm font-medium hover:shadow-lg transition-all">
            <FiPlus className="w-4 h-4" /> New Entry
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search journal entries..." className="w-full pl-10 pr-4 py-2.5 bg-gray-900 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 text-sm" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Entries List */}
          <div className="space-y-3">
            {filteredEntries.length === 0 ? (
              <div className="text-center py-16 text-gray-600">
                <FiBookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No journal entries yet. Start writing!</p>
              </div>
            ) : filteredEntries.map(entry => (
              <div key={entry.id} onClick={() => { setSelectedEntry(entry); setShowForm(false); }}
                className={`p-4 rounded-xl cursor-pointer transition-all border ${selectedEntry?.id === entry.id ? 'border-indigo-500/40 bg-indigo-500/5' : 'border-white/5 bg-gray-900 hover:border-white/10'}`}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-white font-medium text-sm leading-tight">{entry.title}</h3>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {entry.ai_analyzed && <span className="w-2 h-2 rounded-full bg-emerald-400" title="AI Analyzed" />}
                    <button onClick={e => { e.stopPropagation(); handleEdit(entry); }} className="p-1 text-gray-600 hover:text-indigo-400 transition-colors"><FiEdit2 className="w-3.5 h-3.5" /></button>
                    <button onClick={e => { e.stopPropagation(); handleDelete(entry.id); }} className="p-1 text-gray-600 hover:text-red-400 transition-colors"><FiTrash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
                <p className="text-gray-500 text-xs line-clamp-2 mb-2">{entry.preview || entry.content}</p>
                <div className="flex items-center justify-between">
                  <div className="flex gap-1 flex-wrap">
                    {(entry.tags || []).slice(0, 3).map(t => <span key={t} className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded text-xs">{t}</span>)}
                  </div>
                  <span className="text-gray-600 text-xs">{new Date(entry.created_at).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Right Panel */}
          <div>
            {showForm ? (
              <div className="bg-gray-900 border border-white/5 rounded-2xl p-6 space-y-4">
                <h3 className="text-white font-semibold">{editing ? 'Edit Entry' : 'New Journal Entry'}</h3>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Entry title..." className="w-full px-4 py-2.5 bg-gray-800 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500" />
                <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} placeholder="Write your thoughts, feelings, or experiences..." rows={10} className="w-full px-4 py-3 bg-gray-800 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 resize-none" />
                <input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="Tags (comma-separated)..." className="w-full px-4 py-2.5 bg-gray-800 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500" />
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.is_private} onChange={e => setForm(f => ({ ...f, is_private: e.target.checked }))} className="w-4 h-4 accent-indigo-500" />
                    <span className="text-gray-300 text-sm">Private entry</span>
                  </label>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setShowForm(false)} className="flex-1 py-2.5 bg-gray-800 rounded-xl text-gray-300 hover:bg-gray-700 transition-all text-sm">Cancel</button>
                  <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-white font-medium text-sm disabled:opacity-50 transition-all">
                    {saving ? 'Saving...' : editing ? 'Update' : 'Save Entry'}
                  </button>
                </div>
              </div>
            ) : selectedEntry ? (
              <div className="bg-gray-900 border border-white/5 rounded-2xl p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-white font-semibold text-lg leading-tight">{selectedEntry.title}</h3>
                  <span className="text-gray-500 text-xs flex-shrink-0">{new Date(selectedEntry.created_at).toLocaleDateString('en', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <div className="prose prose-invert prose-sm max-w-none">
                  <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{selectedEntry.content}</p>
                </div>
                {(selectedEntry.tags || []).length > 0 && (
                  <div className="flex gap-2 flex-wrap pt-2 border-t border-white/5">
                    {selectedEntry.tags.map(t => <span key={t} className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded text-xs">{t}</span>)}
                  </div>
                )}
                <button onClick={() => handleAnalyze(selectedEntry)} disabled={analyzing}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400 text-sm hover:bg-indigo-500/20 transition-all disabled:opacity-50">
                  <FiCpu className="w-4 h-4" /> {analyzing ? 'Analyzing...' : 'Analyze with AI'}
                </button>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-600 bg-gray-900 border border-white/5 rounded-2xl min-h-64">
                <div className="text-center p-8">
                  <FiBookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Select an entry to read it</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

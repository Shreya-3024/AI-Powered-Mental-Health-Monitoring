import React, { useState, useEffect } from 'react';
import Layout from '../components/shared/Layout';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiLock, FiDownload, FiSave } from 'react-icons/fi';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({ name: '', email: '', phone: '', bio: '', gender: '', date_of_birth: '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    api.get('/auth/profile').then(r => {
      const d = r.data.data;
      setProfile({ name: d.name || '', email: d.email || '', phone: d.phone || '', bio: d.bio || '', gender: d.gender || '', date_of_birth: d.date_of_birth?.split('T')[0] || '' });
    }).catch(() => {});
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put('/auth/profile', profile);
      updateUser({ name: profile.name });
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); } finally { setSavingProfile(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (passwords.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setSavingPass(true);
    try {
      await api.put('/auth/change-password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password changed!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch { toast.error('Password change failed'); } finally { setSavingPass(false); }
  };

  const downloadReport = async () => {
    setDownloading(true);
    try {
      const response = await api.get('/reports/pdf?period=30', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url; a.download = `MindWell_Report_${new Date().toISOString().split('T')[0]}.pdf`; a.click();
      URL.revokeObjectURL(url);
      toast.success('Report downloaded!');
    } catch { toast.error('Download failed'); } finally { setDownloading(false); }
  };

  const InputField = ({ label, type = 'text', value, onChange, placeholder }) => (
    <div>
      <label className="text-gray-300 text-sm font-medium block mb-2">{label}</label>
      <input type={type} value={value} onChange={onChange} placeholder={placeholder}
        className="w-full px-4 py-2.5 bg-gray-800 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors" />
    </div>
  );

  return (
    <Layout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Profile Settings</h1>
          <p className="text-gray-400 text-sm mt-1">Manage your account details and preferences.</p>
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-4 p-5 bg-gray-900 border border-white/5 rounded-2xl">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <span className="text-white text-2xl font-bold">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div>
            <p className="text-white font-semibold text-lg">{user?.name}</p>
            <p className="text-gray-400 text-sm">{user?.email}</p>
            <span className={`mt-1 inline-block px-2 py-0.5 rounded-full text-xs ${user?.role === 'admin' ? 'bg-purple-500/15 text-purple-400' : 'bg-indigo-500/15 text-indigo-400'}`}>{user?.role}</span>
          </div>
        </div>

        {/* Profile Form */}
        <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-5 flex items-center gap-2"><FiUser className="w-4 h-4 text-indigo-400" />Personal Information</h3>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField label="Full Name" value={profile.name} onChange={e => setProfile(p => ({...p, name: e.target.value}))} placeholder="Your name" />
              <InputField label="Email Address" type="email" value={profile.email} onChange={e => setProfile(p => ({...p, email: e.target.value}))} placeholder="Email" />
              <InputField label="Phone Number" value={profile.phone} onChange={e => setProfile(p => ({...p, phone: e.target.value}))} placeholder="+91 XXXXXXXX" />
              <InputField label="Date of Birth" type="date" value={profile.date_of_birth} onChange={e => setProfile(p => ({...p, date_of_birth: e.target.value}))} />
            </div>
            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">Gender</label>
              <select value={profile.gender} onChange={e => setProfile(p => ({...p, gender: e.target.value}))}
                className="w-full px-4 py-2.5 bg-gray-800 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500">
                <option value="">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="non-binary">Non-binary</option>
              </select>
            </div>
            <div>
              <label className="text-gray-300 text-sm font-medium block mb-2">Bio</label>
              <textarea value={profile.bio} onChange={e => setProfile(p => ({...p, bio: e.target.value}))} rows={3} placeholder="Tell us a bit about yourself..."
                className="w-full px-4 py-2.5 bg-gray-800 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 resize-none" />
            </div>
            <button type="submit" disabled={savingProfile} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-white font-medium text-sm disabled:opacity-50 hover:shadow-lg transition-all">
              <FiSave className="w-4 h-4" /> {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Password Form */}
        <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-5 flex items-center gap-2"><FiLock className="w-4 h-4 text-indigo-400" />Change Password</h3>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <InputField label="Current Password" type="password" value={passwords.currentPassword} onChange={e => setPasswords(p => ({...p, currentPassword: e.target.value}))} placeholder="••••••••" />
            <InputField label="New Password" type="password" value={passwords.newPassword} onChange={e => setPasswords(p => ({...p, newPassword: e.target.value}))} placeholder="Min. 6 characters" />
            <InputField label="Confirm New Password" type="password" value={passwords.confirmPassword} onChange={e => setPasswords(p => ({...p, confirmPassword: e.target.value}))} placeholder="Repeat new password" />
            <button type="submit" disabled={savingPass} className="flex items-center gap-2 px-5 py-2.5 bg-gray-800 border border-white/10 rounded-xl text-white font-medium text-sm disabled:opacity-50 hover:bg-gray-700 transition-all">
              <FiLock className="w-4 h-4" /> {savingPass ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>

        {/* Download Report */}
        <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-2 flex items-center gap-2"><FiDownload className="w-4 h-4 text-indigo-400" />Download Wellness Report</h3>
          <p className="text-gray-400 text-sm mb-4">Download a PDF report of your last 30 days of mood logs, emotion analysis, and wellness insights.</p>
          <button onClick={downloadReport} disabled={downloading}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl text-white font-medium text-sm disabled:opacity-50 hover:shadow-lg transition-all">
            <FiDownload className="w-4 h-4" /> {downloading ? 'Generating...' : 'Download PDF Report'}
          </button>
        </div>
      </div>
    </Layout>
  );
}

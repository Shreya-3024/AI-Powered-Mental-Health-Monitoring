import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { notificationAPI } from '../../services/api';

const navItems = [
  { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { path: '/mood', icon: '😊', label: 'Mood Tracker' },
  { path: '/journal', icon: '📝', label: 'Journal' },
  { path: '/ai-analysis', icon: '🔬', label: 'AI Analysis' },
  { path: '/wellness', icon: '🌿', label: 'Wellness' },
  { path: '/chatbot', icon: '🤖', label: 'AI Chatbot' },
  { path: '/emergency', icon: '🆘', label: 'Emergency' },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { isDark, toggle } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    notificationAPI.getAll().then(({ data }) => {
      setUnreadCount(data.data.unread_count || 0);
    }).catch(() => {});
  }, [location]);

  useEffect(() => { setSidebarOpen(false); }, [location]);

  const getPageTitle = () => {
    const item = navItems.find(n => location.pathname === n.path);
    if (location.pathname === '/profile') return 'My Profile';
    if (location.pathname === '/admin') return 'Admin Panel';
    return item?.label || 'MindWell';
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      {/* Sidebar Overlay (mobile) */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 flex-shrink-0
        bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800
        flex flex-col transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-100 dark:border-gray-800">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center text-xl shadow-glow">
            🧠
          </div>
          <div>
            <h1 className="font-display font-bold text-gray-900 dark:text-white text-lg leading-none">MindWell</h1>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">AI Wellness Platform</p>
          </div>
        </div>

        {/* User */}
        <div className="px-4 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-sm">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 dark:text-white text-sm truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{user?.role === 'admin' ? '👑 Admin' : '💙 Member'}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm
                transition-all duration-200 group
                ${isActive
                  ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
                }
              `}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
              {item.path === '/emergency' && (
                <span className="ml-auto w-2 h-2 bg-red-500 rounded-full animate-pulse-slow" />
              )}
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200
                ${isActive ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'}
              `}
            >
              <span className="text-lg">⚙️</span>
              <span>Admin Panel</span>
            </NavLink>
          )}
        </nav>

        {/* Bottom actions */}
        <div className="px-4 py-4 border-t border-gray-100 dark:border-gray-800 space-y-1">
          <button
            onClick={toggle}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium transition-all"
          >
            <span>{isDark ? '☀️' : '🌙'}</span>
            <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          <button
            onClick={() => navigate('/profile')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium transition-all"
          >
            <span>👤</span><span>Profile</span>
          </button>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 text-sm font-medium transition-all"
          >
            <span>🚪</span><span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="flex-shrink-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 lg:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              ☰
            </button>
            <h2 className="font-display font-bold text-xl text-gray-900 dark:text-white">{getPageTitle()}</h2>
          </div>

          <div className="flex items-center gap-2">
            {/* Notification bell */}
            <button
              className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              onClick={() => navigate('/dashboard')}
            >
              🔔
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {/* Download report */}
            <button
              className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-300 text-sm font-medium hover:bg-primary-100 transition-colors"
              onClick={async () => {
                try {
                  const { reportAPI } = await import('../../services/api');
                  const response = await reportAPI.downloadWellnessReport();
                  const url = URL.createObjectURL(new Blob([response.data]));
                  const a = document.createElement('a');
                  a.href = url; a.download = 'MindWell-Report.pdf'; a.click();
                } catch { alert('Please ensure you have logged some mood data first.'); }
              }}
            >
              📥 <span>Report</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-4 lg:p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

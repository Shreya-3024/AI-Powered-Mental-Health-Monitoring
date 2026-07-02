import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import {
  FiHome, FiActivity, FiBook, FiBarChart2, FiHeart, FiMessageCircle,
  FiShield, FiAlertTriangle, FiUser, FiLogOut, FiSun, FiMoon, FiMenu, FiBell
} from 'react-icons/fi';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: FiHome },
  { path: '/mood-tracker', label: 'Mood Tracker', icon: FiActivity },
  { path: '/journal', label: 'Journal', icon: FiBook },
  { path: '/analysis', label: 'AI Analysis', icon: FiBarChart2 },
  { path: '/wellness', label: 'Wellness', icon: FiHeart },
  { path: '/chatbot', label: 'MindBot', icon: FiMessageCircle },
  { path: '/emergency', label: 'Emergency', icon: FiAlertTriangle },
];

export default function Layout({ children }) {
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => { await logout(); navigate('/'); };

  const NavLink = ({ item }) => {
    const Icon = item.icon;
    const active = location.pathname === item.path;
    return (
      <Link to={item.path} onClick={() => setSidebarOpen(false)}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
          active ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' 
                 : 'text-gray-400 hover:text-white hover:bg-white/5'
        }`}>
        <Icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-indigo-400' : 'group-hover:text-indigo-400'}`} />
        <span className="font-medium text-sm">{item.label}</span>
        {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400" />}
      </Link>
    );
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-gray-900 border-r border-white/5">
      <div className="p-6 border-b border-white/5">
        <Link to="/dashboard" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <span className="text-white text-lg font-bold">M</span>
          </div>
          <div>
            <p className="text-white font-bold text-lg leading-none">MindWell</p>
            <p className="text-gray-500 text-xs">Wellness AI</p>
          </div>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(item => <NavLink key={item.path} item={item} />)}
        {isAdmin && <NavLink item={{ path: '/admin', label: 'Admin Panel', icon: FiShield }} />}
      </nav>
      <div className="p-4 border-t border-white/5 space-y-2">
        <Link to="/profile" onClick={() => setSidebarOpen(false)}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all">
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center flex-shrink-0">
            <span className="text-indigo-400 text-sm font-semibold">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{user?.name}</p>
            <p className="text-gray-500 text-xs truncate">{user?.email}</p>
          </div>
          <FiUser className="w-4 h-4 flex-shrink-0" />
        </Link>
        <button onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-400/5 transition-all text-sm">
          <FiLogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden">
      <div className="hidden lg:flex w-64 flex-shrink-0 flex-col">
        <SidebarContent />
      </div>
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 flex-shrink-0 flex flex-col z-10">
            <SidebarContent />
          </div>
        </div>
      )}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="flex items-center justify-between px-4 lg:px-6 py-4 border-b bg-gray-900 border-white/5 flex-shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-400 hover:text-white transition-colors">
              <FiMenu className="w-6 h-6" />
            </button>
            <h2 className="text-lg font-semibold text-white hidden lg:block">
              {navItems.find(n => n.path === location.pathname)?.label || 'MindWell'}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 text-gray-400 hover:text-white transition-colors">
              <FiBell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-indigo-500"></span>
            </button>
            <button onClick={toggleTheme} className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg hover:bg-white/5">
              {isDark ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
            </button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-gray-950">
          <div className="page-transition">{children}</div>
        </main>
      </div>
    </div>
  );
}

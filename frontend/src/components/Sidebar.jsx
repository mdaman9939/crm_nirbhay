import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiHome, FiFolder, FiCheckSquare, FiPlusCircle,
  FiLogOut, FiMenu, FiX, FiBarChart2, FiUser, FiShield
} from 'react-icons/fi';

const menuConfig = {
  state_head: [
    { label: 'Dashboard', path: '/state-head/dashboard', icon: FiHome },
    { label: 'All Projects', path: '/state-head/dashboard', icon: FiFolder },
    { label: 'Analytics', path: '/state-head/dashboard', icon: FiBarChart2 },
  ],
  district_head: [
    { label: 'Dashboard', path: '/district-head/dashboard', icon: FiHome },
    { label: 'My Projects', path: '/district-head/dashboard', icon: FiFolder },
    { label: 'Tasks', path: '/district-head/tasks', icon: FiCheckSquare },
  ],
  sales: [
    { label: 'Dashboard', path: '/sales/dashboard', icon: FiHome },
    { label: 'Create Project', path: '/sales/create-project', icon: FiPlusCircle },
    { label: 'My Leads', path: '/sales/dashboard', icon: FiFolder },
  ],
  user: [
    { label: 'Dashboard', path: '/user/dashboard', icon: FiHome },
    { label: 'My Tasks', path: '/user/dashboard', icon: FiCheckSquare },
  ],
};

const roleLabels = {
  state_head: 'State Head',
  district_head: 'District Head',
  sales: 'Sales Executive',
  user: 'Field Worker',
};

const roleColors = {
  state_head: 'from-red-500 to-orange-500',
  district_head: 'from-blue-500 to-cyan-500',
  sales: 'from-emerald-500 to-teal-500',
  user: 'from-violet-500 to-purple-500',
};

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const items = menuConfig[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-2.5 rounded-xl shadow-lg shadow-indigo-500/30 active:scale-95 transition-transform"
      >
        <FiMenu size={20} />
      </button>

      {/* Overlay */}
      {open && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-fade-in"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:static inset-y-0 left-0 z-50
          w-72 bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950 flex flex-col
          transform transition-transform duration-300 ease-out
          ${open ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
          shadow-2xl
        `}
      >
        {/* Header */}
        <div className="px-6 py-6 border-b border-white/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 animate-float">
                <FiShield className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight">CRM Suite</h1>
                <p className="text-xs text-indigo-300/70">Management Portal</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="md:hidden text-white/50 hover:text-white transition">
              <FiX size={20} />
            </button>
          </div>
        </div>

        {/* User info */}
        <div className="px-5 py-5">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${roleColors[user?.role] || 'from-gray-500 to-gray-600'} flex items-center justify-center shadow-lg`}>
              <span className="text-white font-bold text-sm">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-xs text-indigo-300/70">{roleLabels[user?.role] || user?.role}</p>
            </div>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-4 py-2 space-y-1.5 overflow-y-auto fancy-scroll">
          <p className="text-[10px] font-semibold text-indigo-400/50 uppercase tracking-widest px-3 mb-3">Navigation</p>
          {items.map((item) => (
            <NavLink
              key={item.label}
              to={item.path}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <item.icon size={18} className="group-hover:scale-110 transition-transform" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-4 py-5 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 w-full transition-all duration-200 group"
          >
            <FiLogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

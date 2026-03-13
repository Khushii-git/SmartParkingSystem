import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { LogOut, LayoutDashboard, Ticket, Sun, Moon, Car, ShieldCheck } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const context = useAuth();
  const { dark, toggle } = useTheme();

  if (!context) return null;
  const { user, logout, isAdmin } = context;

  const handleLogout = () => { logout(); navigate('/'); };
  if (!user) return null;

  const navLink = `text-sm font-semibold transition-colors ${dark ? 'text-slate-300 hover:text-violet-400' : 'text-slate-600 hover:text-violet-600'}`;

  return (
    <nav className={`sticky top-0 z-50 border-b transition-colors duration-300 ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-slate-100'} shadow-sm`}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
              <Car size={16} className="text-white" />
            </div>
            <span className={`text-lg font-black ${dark ? 'text-white' : 'text-slate-900'}`}>
              Smart<span className="text-violet-600">Park</span>
            </span>
            {isAdmin && (
              <span className="flex items-center gap-1 ml-1 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 text-xs font-bold px-2 py-0.5 rounded-full">
                <ShieldCheck size={10} /> Admin
              </span>
            )}
          </div>

          {/* Nav links */}
          <div className="flex items-center gap-6">
            {isAdmin ? (
              <>
                <Link to="/admin/dashboard" className={navLink + ' flex items-center gap-1.5'}>
                  <LayoutDashboard size={15} /> Dashboard
                </Link>
                <Link to="/admin/bookings" className={navLink + ' flex items-center gap-1.5'}>
                  <Ticket size={15} /> Bookings
                </Link>
                <Link to="/admin/revenue" className={navLink}>Revenue</Link>
                <Link to="/admin/areas" className={navLink}>Areas</Link>
                <Link to="/admin/entry-gate" className="text-sm font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 transition">Entry</Link>
                <Link to="/admin/exit-gate" className="text-sm font-bold text-rose-500 dark:text-rose-400 hover:text-rose-700 transition">Exit</Link>
              </>
            ) : (
              <>
                <Link to="/dashboard" className={navLink + ' flex items-center gap-1.5'}>
                  <LayoutDashboard size={15} /> Home
                </Link>
                <Link to="/my-bookings" className={navLink + ' flex items-center gap-1.5'}>
                  <Ticket size={15} /> My Bookings
                </Link>
              </>
            )}

            <div className={`h-5 w-px ${dark ? 'bg-gray-700' : 'bg-slate-200'}`} />

            {/* Theme toggle */}
            <button
              onClick={toggle}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors border ${
                dark ? 'bg-gray-800 border-gray-700 text-yellow-400 hover:bg-gray-700' : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200'
              }`}
              title={dark ? 'Light Mode' : 'Dark Mode'}
            >
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            {/* User pill */}
            <div className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-xl ${dark ? 'bg-gray-800 text-gray-200' : 'bg-violet-50 text-violet-800'}`}>
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white text-xs font-black">
                {(user.name || user.email)?.[0]?.toUpperCase()}
              </div>
              <span className="font-semibold max-w-[100px] truncate">{user.name || user.email}</span>
            </div>

            {/* Logout */}
            <button onClick={handleLogout} className="text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 transition" title="Logout">
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

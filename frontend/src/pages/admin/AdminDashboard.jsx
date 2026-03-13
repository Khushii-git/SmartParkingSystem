import React, { useState, useEffect } from 'react';
import axios from '../../api/axiosInstance';
import Loader from '../../components/Loader';
import { Link } from 'react-router-dom';
import {
  Layers, CheckCircle, Car, AlertTriangle, TrendingUp,
  Clock, MapPin, Activity, ArrowRight, RefreshCw,
  ParkingCircle, BarChart3
} from 'lucide-react';

// ── Gradient stat card ──────────────────────────────────────────────
const GradCard = ({ title, value, sub, gradient, icon: Icon, border }) => (
  <div className={`relative overflow-hidden rounded-2xl p-6 text-white shadow-lg ${gradient}`}>
    {/* decorative circle */}
    <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white opacity-10" />
    <div className="absolute -right-2 -bottom-8 w-20 h-20 rounded-full bg-white opacity-5" />
    <div className="relative z-10">
      <div className="flex justify-between items-start mb-4">
        <p className="text-sm font-semibold uppercase tracking-widest opacity-80">{title}</p>
        <div className="w-10 h-10 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
          <Icon size={20} />
        </div>
      </div>
      <p className="text-5xl font-black mb-1">{value}</p>
      {sub && <p className="text-sm opacity-75 font-medium">{sub}</p>}
    </div>
  </div>
);

// ── Occupancy bar ────────────────────────────────────────────────────
const OccupancyBar = ({ label, count, total, color }) => {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="mb-4">
      <div className="flex justify-between text-sm mb-1.5">
        <span className="font-semibold text-gray-700 dark:text-gray-300">{label}</span>
        <span className="font-bold text-gray-900 dark:text-white">{count} <span className="text-gray-400 font-normal">/ {total}</span></span>
      </div>
      <div className="h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-gray-400 mt-1 text-right">{pct}%</p>
    </div>
  );
};

// ── Slot chip ────────────────────────────────────────────────────────
const SlotChip = ({ slot }) => {
  const cfg = {
    AVAILABLE: { bg: 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700', text: 'text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-400', label: 'Available' },
    RESERVED:  { bg: 'bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700',   text: 'text-amber-700 dark:text-amber-300',   dot: 'bg-amber-400',   label: 'Reserved' },
    OCCUPIED:  { bg: 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-700',           text: 'text-red-700 dark:text-red-300',       dot: 'bg-red-500',     label: 'Occupied' },
  }[slot.status] || { bg: 'bg-gray-50 border-gray-200', text: 'text-gray-500', dot: 'bg-gray-300', label: slot.status };

  return (
    <div className={`border rounded-xl p-3 flex flex-col items-center gap-1 ${cfg.bg} transition-all hover:scale-105`}>
      <div className={`w-2 h-2 rounded-full ${cfg.dot}`} />
      <span className={`text-lg font-black ${cfg.text}`}>{slot.slotNumber}</span>
      <span className={`text-[10px] font-bold uppercase tracking-wider ${cfg.text} opacity-70`}>{slot.vehicleType}</span>
      <span className={`text-[10px] font-semibold ${cfg.text}`}>{cfg.label}</span>
    </div>
  );
};

// ── Main ─────────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [slots, setSlots] = useState([]);
  const [areas, setAreas] = useState([]);
  const [selectedArea, setSelectedArea] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAll = async () => {
    try {
      const [statsRes, areasRes] = await Promise.all([
        axios.get('/admin/dashboard'),
        axios.get('/areas'),
      ]);
      setStats(statsRes.data);
      setAreas(areasRes.data);
      const first = areasRes.data[0];
      if (first) {
        if (!selectedArea) setSelectedArea(first);
        const slotsRes = await axios.get(`/areas/${first.id}/slots`);
        setSlots(slotsRes.data);
      }
      setLastRefresh(new Date());
    } catch (e) {
      console.error('Dashboard fetch failed', e);
    } finally {
      setLoading(false);
    }
  };

  const handleAreaChange = async (area) => {
    setSelectedArea(area);
    try {
      const res = await axios.get(`/areas/${area.id}/slots`);
      setSlots(res.data);
    } catch (e) { console.error(e); }
  };

  if (loading || !stats) return <Loader />;

  const occupied  = stats.occupiedSlots  || 0;
  const reserved  = stats.reservedSlots  || 0;
  const available = stats.availableSlots || 0;
  const total     = stats.totalSlots      || 0;
  const todayBookings = stats.totalBookingsToday || 0;
  const utilisation = total > 0 ? Math.round(((occupied + reserved) / total) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* ── Header ── */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <BarChart3 size={20} className="text-white" />
              </div>
              <h1 className="text-3xl font-black text-gray-900 dark:text-white">Admin Dashboard</h1>
            </div>
            <p className="text-gray-500 dark:text-gray-400 ml-13 pl-13">
              Real-time parking system overview · Auto-refresh every 30s
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 dark:text-gray-500">
              Last updated: {lastRefresh.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
            <button
              onClick={fetchAll}
              className="flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition shadow-sm"
            >
              <RefreshCw size={14} /> Refresh
            </button>
            <Link
              to="/admin/bookings"
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-indigo-700 transition shadow-sm"
            >
              All Bookings <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <GradCard
            title="Total Capacity"
            value={total}
            sub="Registered parking slots"
            gradient="bg-gradient-to-br from-indigo-600 to-indigo-800"
            icon={Layers}
          />
          <GradCard
            title="Available Now"
            value={available}
            sub={`${total - available} currently in use`}
            gradient="bg-gradient-to-br from-emerald-500 to-emerald-700"
            icon={CheckCircle}
          />
          <GradCard
            title="Occupied / Reserved"
            value={occupied + reserved}
            sub={`${occupied} active · ${reserved} reserved`}
            gradient="bg-gradient-to-br from-amber-500 to-orange-600"
            icon={Car}
          />
          <GradCard
            title="Bookings Today"
            value={todayBookings}
            sub="Total transactions"
            gradient="bg-gradient-to-br from-rose-500 to-pink-700"
            icon={Activity}
          />
        </div>

        {/* ── Middle Row ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

          {/* Occupancy breakdown */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
              <TrendingUp size={18} className="text-indigo-500" /> Occupancy Breakdown
            </h3>
            <p className="text-xs text-gray-400 mb-6">Live slot distribution</p>

            {/* Donut-style utilisation */}
            <div className="flex items-center justify-center mb-6">
              <div className="relative w-32 h-32">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f3f4f6" strokeWidth="3" className="dark:stroke-gray-700" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke={utilisation > 75 ? '#ef4444' : utilisation > 50 ? '#f59e0b' : '#10b981'}
                    strokeWidth="3"
                    strokeDasharray={`${utilisation} ${100 - utilisation}`}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dasharray 1s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-gray-900 dark:text-white">{utilisation}%</span>
                  <span className="text-xs text-gray-400">Used</span>
                </div>
              </div>
            </div>

            <OccupancyBar label="Available" count={available} total={total} color="bg-emerald-400" />
            <OccupancyBar label="Reserved" count={reserved} total={total} color="bg-amber-400" />
            <OccupancyBar label="Occupied" count={occupied} total={total} color="bg-red-500" />
          </div>

          {/* Quick actions / links */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-2">
              <Clock size={18} className="text-indigo-500" /> Quick Actions
            </h3>
            <p className="text-xs text-gray-400 mb-6">Jump to key admin functions</p>
            <div className="space-y-3">
              {[
                { to: '/admin/entry-gate', label: 'Record Vehicle Entry', desc: 'Scan QR & log entry time', color: 'bg-emerald-500', icon: '🚗' },
                { to: '/admin/exit-gate',  label: 'Record Vehicle Exit',  desc: 'Process exit & payment',  color: 'bg-rose-500',    icon: '🏁' },
                { to: '/admin/areas',      label: 'Manage Areas & Slots', desc: 'Add / edit parking areas', color: 'bg-indigo-500',  icon: '🏢' },
                { to: '/admin/revenue',    label: 'Revenue Analytics',    desc: 'View financial reports',   color: 'bg-amber-500',   icon: '💰' },
              ].map(({ to, label, desc, color, icon }) => (
                <Link key={to} to={to}
                  className="flex items-center gap-4 p-3 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-indigo-200 dark:hover:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition group"
                >
                  <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center text-xl shadow-sm flex-shrink-0`}>
                    {icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition">{label}</p>
                    <p className="text-xs text-gray-400 truncate">{desc}</p>
                  </div>
                  <ArrowRight size={16} className="text-gray-300 dark:text-gray-600 group-hover:text-indigo-500 transition" />
                </Link>
              ))}
            </div>
          </div>

        </div>

        {/* ── Live Slot Grid ── */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Live Slot Map</h3>
              </div>
              {selectedArea && (
                <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">
                  <MapPin size={12} /> {selectedArea.name}
                </span>
              )}
            </div>
            {/* Area selector */}
            {areas.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {areas.map(a => (
                  <button
                    key={a.id}
                    onClick={() => handleAreaChange(a)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-full border transition ${
                      selectedArea?.id === a.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-indigo-300'
                    }`}
                  >
                    {a.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mb-6 text-xs font-semibold">
            {[
              { dot: 'bg-emerald-400', label: `Available (${slots.filter(s => s.status === 'AVAILABLE').length})` },
              { dot: 'bg-amber-400',   label: `Reserved (${slots.filter(s => s.status === 'RESERVED').length})` },
              { dot: 'bg-red-500',     label: `Occupied (${slots.filter(s => s.status === 'OCCUPIED').length})` },
            ].map(({ dot, label }) => (
              <span key={label} className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                <span className={`w-2.5 h-2.5 rounded-full ${dot}`} /> {label}
              </span>
            ))}
          </div>

          {slots.length === 0 ? (
            <div className="text-center py-12 text-gray-400 dark:text-gray-500">
              <ParkingCircle size={40} className="mx-auto mb-3 opacity-30" />
              <p>No slots found for this area.</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-3">
              {slots.map(slot => <SlotChip key={slot.id} slot={slot} />)}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;

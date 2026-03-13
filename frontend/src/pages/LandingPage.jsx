import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import {
  MapPin, Clock, Shield, Car, ChevronRight, Star,
  Search, Zap, CheckCircle, Moon, Sun, Menu, X,
  Bike, Truck, LocateFixed, Navigation2
} from 'lucide-react';

/* ─── Parking Timer Component ─────────────────────────────────────── */
const ParkingTimer = ({ dark }) => {
  const [seconds, setSeconds] = useState(3600); // demo: start at 1 hour
  const [running, setRunning] = useState(true);
  const ref = useRef(null);

  useEffect(() => {
    if (!running) return;
    ref.current = setInterval(() => setSeconds(s => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(ref.current);
  }, [running]);

  const hh = String(Math.floor(seconds / 3600)).padStart(2, '0');
  const mm = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  const progress = ((3600 - seconds) / 3600) * 100;

  const rate = 30; // ₹30/hr
  const elapsed = (3600 - seconds) / 3600;
  const charged = (rate * elapsed).toFixed(0);

  return (
    <div className={`rounded-3xl shadow-2xl overflow-hidden ${dark ? 'bg-gray-900 text-white' : 'bg-gray-900 text-white'} p-8 max-w-xs mx-auto`}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-white text-lg">City Mall Parking</h3>
        <span className="bg-yellow-400 text-gray-900 text-xs font-bold px-3 py-1 rounded-full">SLOT B3</span>
      </div>

      {/* Car icon with circular progress */}
      <div className="relative flex items-center justify-center mb-6">
        <svg className="w-44 h-44 -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="#ffffff10" strokeWidth="8" />
          <circle
            cx="60" cy="60" r="54" fill="none"
            stroke="#FBBF24" strokeWidth="8"
            strokeDasharray={`${2 * Math.PI * 54}`}
            strokeDashoffset={`${2 * Math.PI * 54 * (1 - progress / 100)}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <Car size={52} className="text-yellow-400" />
          <span className="text-xs text-gray-400 mt-1 font-medium">MH12 AB 4567</span>
        </div>
      </div>

      {/* Timer */}
      <div className="text-center mb-4">
        <p className="text-gray-400 text-xs font-semibold uppercase tracking-widest mb-1">Parking Time</p>
        <div className="text-5xl font-black text-white tracking-wider font-mono">
          {hh}:{mm}:{ss}
        </div>
        <div className="mt-2 text-xl font-bold text-yellow-400">₹{charged} charged</div>
      </div>

      {/* Track car row */}
      <div className={`rounded-xl p-3 flex items-center justify-between mb-4 bg-white bg-opacity-5 border border-white border-opacity-10`}>
        <div className="flex items-center text-sm font-semibold text-gray-300">
          <LocateFixed size={16} className="mr-2 text-yellow-400" /> Track Vehicle
        </div>
        <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
          <Navigation2 size={14} className="text-gray-900" />
        </div>
      </div>

      {/* Buttons */}
      <button
        onClick={() => setRunning(r => !r)}
        className="w-full bg-yellow-400 text-gray-900 py-3 rounded-xl font-bold text-sm flex items-center justify-between px-4 hover:bg-yellow-300 transition"
      >
        <span>{running ? 'Pause Tracking' : 'Resume Tracking'}</span>
        <span className={`w-6 h-6 rounded-full ${running ? 'bg-red-500' : 'bg-green-500'} animate-pulse`}></span>
      </button>
    </div>
  );
};

/* ─── Feature Card ─────────────────────────────────────────────────── */
const FeatureCard = ({ icon: Icon, title, desc, color, dark }) => (
  <div className={`rounded-2xl p-8 flex flex-col items-start transition-all hover:-translate-y-1 hover:shadow-xl border ${dark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100 shadow-sm'}`}>
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-5 ${color}`}>
      <Icon size={28} className="text-white" />
    </div>
    <h3 className={`text-xl font-bold mb-2 ${dark ? 'text-white' : 'text-gray-900'}`}>{title}</h3>
    <p className={`text-sm leading-relaxed ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{desc}</p>
  </div>
);

/* ─── Stat Pill ────────────────────────────────────────────────────── */
const StatPill = ({ value, label, dark }) => (
  <div className={`text-center px-8 py-6 rounded-2xl ${dark ? 'bg-gray-800' : 'bg-white shadow-sm border border-gray-100'}`}>
    <p className="text-4xl font-black text-yellow-500 mb-1">{value}</p>
    <p className={`text-sm font-medium ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{label}</p>
  </div>
);

/* ─── Landing Page ─────────────────────────────────────────────────── */
const LandingPage = () => {
  const { dark, toggle } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  const bg = dark ? 'bg-gray-950 text-white' : 'bg-gray-50 text-gray-900';
  const navBg = dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200';

  return (
    <div className={`min-h-screen font-sans ${bg} transition-colors duration-300`}>
      {/* ─ Navbar ─ */}
      <nav className={`fixed top-0 left-0 right-0 z-50 border-b ${navBg} shadow-sm`}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-sm">
              <Car size={16} className="text-white" />
            </div>
            <span className={`text-xl font-black ${dark ? 'text-white' : 'text-slate-900'}`}>
              Smart<span className="text-violet-600">Park</span>
            </span>
          </div>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center space-x-8">
            {['Features', 'How it Works', 'Pricing'].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g, '-')}`}
                className={`text-sm font-semibold hover:text-yellow-500 transition ${dark ? 'text-gray-300' : 'text-gray-600'}`}>
                {item}
              </a>
            ))}
          </div>

          <div className="flex items-center space-x-3">
            {/* Theme toggle */}
            <button
              onClick={toggle}
              className={`w-10 h-10 rounded-full flex items-center justify-center border transition-colors ${dark ? 'bg-gray-800 border-gray-700 text-yellow-400 hover:bg-gray-700' : 'bg-gray-100 border-gray-200 text-gray-600 hover:bg-gray-200'}`}
              title={dark ? 'Switch to Light' : 'Switch to Dark'}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link to="/login" className={`hidden md:block text-sm font-semibold px-4 py-2 rounded-xl transition ${dark ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'}`}>
              Sign In
            </Link>
            <Link to="/register" className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold px-5 py-2 rounded-xl hover:from-violet-700 hover:to-indigo-700 transition shadow-sm shadow-violet-200">
              Get Started
            </Link>
            {/* Mobile menu button */}
            <button className="md:hidden" onClick={() => setMenuOpen(o => !o)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {/* Mobile menu */}
        {menuOpen && (
          <div className={`md:hidden border-t px-6 py-4 space-y-3 ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-100'}`}>
            {['Features', 'How it Works', 'Pricing'].map(item => (
              <a key={item} href={`#${item.toLowerCase()}`} className="block text-sm font-semibold py-2">{item}</a>
            ))}
            <Link to="/login" className="block text-sm font-semibold py-2">Sign In</Link>
          </div>
        )}
      </nav>

      {/* ─ Hero ─ */}
      <section className="pt-28 pb-20 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left copy */}
          <div>
            <div className="inline-flex items-center bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 px-4 py-2 rounded-full text-sm font-bold mb-6 border border-violet-200 dark:border-violet-800">
              <Zap size={14} className="mr-2" /> Instant Slot Booking
            </div>
            <h1 className={`text-5xl lg:text-6xl font-black leading-tight mb-6 ${dark ? 'text-white' : 'text-slate-900'}`}>
              Find & Book <br />
              <span className="text-violet-600">Parking Spots</span> <br />
              Near You
            </h1>
            <p className={`text-lg leading-relaxed mb-8 max-w-lg ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
              Avoid the hassle of parking. Search available slots, book in seconds, and track your vehicle in real-time.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register"
                className="bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold px-8 py-4 rounded-2xl hover:from-violet-700 hover:to-indigo-700 transition flex items-center shadow-lg shadow-violet-200 dark:shadow-violet-900/30">
                Get Started Free <ChevronRight size={20} className="ml-2" />
              </Link>
              <Link to="/login"
                className={`font-bold px-8 py-4 rounded-2xl border-2 transition flex items-center ${dark ? 'border-gray-700 text-white hover:border-violet-500 hover:text-violet-400' : 'border-slate-200 text-slate-700 hover:border-violet-400 hover:text-violet-600'}`}>
                Sign In
              </Link>
            </div>

            {/* Social proof */}
            <div className="flex items-center mt-10 space-x-4">
              <div className="flex -space-x-3">
                {['🧑', '👩', '🧔', '👱'].map((e, i) => (
                  <div key={i} className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-gray-900 flex items-center justify-center text-base">{e}</div>
                ))}
              </div>
              <div>
                <div className="flex items-center text-yellow-500">
                  {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="#EAB308" />)}
                  <span className="ml-2 text-sm font-bold text-gray-700 dark:text-gray-300">4.9</span>
                </div>
                <p className="text-xs text-gray-400">Trusted by 1,000+ drivers</p>
              </div>
            </div>
          </div>

          {/* Right — Parking Timer Card */}
          <div className="flex flex-col items-center gap-6">
            <ParkingTimer dark={dark} />

            {/* Vehicle type tabs */}
            <div className={`flex rounded-2xl p-1.5 gap-2 ${dark ? 'bg-gray-800' : 'bg-white shadow-md border border-gray-100'}`}>
              {[{ label: 'Bike', icon: Bike }, { label: 'Car', icon: Car }, { label: 'Truck', icon: Truck }].map(({ label, icon: Icon }) => (
                <button key={label}
                  className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl text-sm font-bold transition ${
                    label === 'Car'
                      ? 'bg-yellow-400 text-gray-900 shadow'
                      : dark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <Icon size={16} /><span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─ Stats ─ */}
      <section className={`py-16 px-6 ${dark ? 'bg-gray-900' : 'bg-yellow-50'}`}>
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-5">
          <StatPill value="500+" label="Parking Spots" dark={dark} />
          <StatPill value="10K+" label="Happy Drivers" dark={dark} />
          <StatPill value="24/7" label="Availability" dark={dark} />
          <StatPill value="₹0" label="Booking Fee" dark={dark} />
        </div>
      </section>

      {/* ─ Features ─ */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-yellow-500 font-bold text-sm uppercase tracking-widest">Why SmartPark</span>
            <h2 className={`text-4xl font-black mt-2 ${dark ? 'text-white' : 'text-gray-900'}`}>Everything you need to park smarter</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard icon={Search} title="Find Nearest Lot" desc="Instantly discover available parking spots near your destination. Real-time availability at your fingertips." color="bg-indigo-500" dark={dark} />
            <FeatureCard icon={Zap} title="Book on the Go" desc="Reserve your spot in seconds. Upfront payment with QR ticket — no queues, no hassle at the gate." color="bg-yellow-500" dark={dark} />
            <FeatureCard icon={Shield} title="Secure & Tracked" desc="Your vehicle is tracked from the moment you park. Instant overstay alerts keep you informed." color="bg-emerald-500" dark={dark} />
          </div>
        </div>
      </section>

      {/* ─ How It Works ─ */}
      <section id="how-it-works" className={`py-20 px-6 ${dark ? 'bg-gray-900' : 'bg-white'}`}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-yellow-500 font-bold text-sm uppercase tracking-widest">Steps</span>
            <h2 className={`text-4xl font-black mt-2 ${dark ? 'text-white' : 'text-gray-900'}`}>Park in 3 simple steps</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { step: '01', title: 'Search a Spot', desc: 'Browse parking areas near you and choose by vehicle type.', icon: Search },
              { step: '02', title: 'Book & Pay', desc: 'Select a slot, choose duration, and pay upfront — get a QR ticket.', icon: Clock },
              { step: '03', title: 'Park & Relax', desc: 'Show your QR at entry. Track parking time live. Exit seamlessly.', icon: CheckCircle },
            ].map(({ step, title, desc, icon: Icon }) => (
              <div key={step} className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-yellow-400 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                  <Icon size={28} className="text-gray-900" />
                </div>
                <span className={`text-xs font-black uppercase tracking-widest mb-2 ${dark ? 'text-gray-500' : 'text-gray-400'}`}>Step {step}</span>
                <h3 className={`text-xl font-bold mb-2 ${dark ? 'text-white' : 'text-gray-900'}`}>{title}</h3>
                <p className={`text-sm leading-relaxed ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─ CTA ─ */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto bg-gray-900 rounded-3xl p-12 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-400 opacity-10 pointer-events-none"></div>
          <div className="w-16 h-16 bg-yellow-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Car size={32} className="text-gray-900" />
          </div>
          <h2 className="text-4xl font-black text-white mb-4">Ready to park smarter?</h2>
          <p className="text-gray-400 mb-8 text-lg">Join thousands of drivers who book parking in seconds.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/register" className="bg-yellow-400 text-gray-900 font-black px-10 py-4 rounded-2xl hover:bg-yellow-300 transition text-lg shadow-lg">
              Create Free Account
            </Link>
            <Link to="/login" className="border-2 border-gray-600 text-white font-bold px-10 py-4 rounded-2xl hover:border-yellow-400 hover:text-yellow-400 transition text-lg">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ─ Footer ─ */}
      <footer className={`border-t py-8 px-6 ${dark ? 'border-gray-800 bg-gray-950' : 'border-gray-200 bg-white'}`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 bg-yellow-400 rounded-lg flex items-center justify-center">
              <Car size={15} className="text-gray-900" />
            </div>
            <span className={`font-black text-lg ${dark ? 'text-white' : 'text-gray-900'}`}>SmartPark</span>
          </div>
          <p className={`text-sm ${dark ? 'text-gray-500' : 'text-gray-400'}`}>
            © 2026 SmartPark. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <Link to="/login" className="text-sm text-gray-400 hover:text-yellow-500 transition">Sign In</Link>
            <Link to="/register" className="text-sm text-gray-400 hover:text-yellow-500 transition">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { Car, Lock, Mail, Sparkles } from 'lucide-react';

const InputField = ({ icon: Icon, label, ...props }) => (
  <div>
    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">{label}</label>
    <div className="relative">
      <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        {...props}
        className="pl-10 pr-4 py-3 w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent dark:focus:ring-violet-500 transition"
      />
    </div>
  </div>
);

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.name}!`);
      navigate(data.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex bg-gradient-to-br from-violet-50 via-indigo-50 to-sky-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-violet-600 to-indigo-700 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-white opacity-5 rounded-full" />
        <div className="absolute -bottom-16 -right-16 w-80 h-80 bg-white opacity-5 rounded-full" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Car size={22} className="text-white" />
            </div>
            <span className="text-2xl font-black text-white">SmartPark</span>
          </div>
          <h1 className="text-5xl font-black text-white leading-tight mb-6">
            Park Smarter,<br />
            <span className="text-violet-200">Faster.</span>
          </h1>
          <p className="text-indigo-200 text-lg leading-relaxed max-w-md">
            Book your parking spot instantly, get a QR ticket, and track your vehicle in real-time.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 relative z-10">
          {[['500+', 'Parking Slots'], ['10K+', 'Happy Users'], ['24/7', 'Available'], ['₹0', 'Booking Fee']].map(([v, l]) => (
            <div key={l} className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
              <p className="text-2xl font-black text-white">{v}</p>
              <p className="text-indigo-200 text-xs font-medium">{l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 justify-center mb-8">
            <div className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center">
              <Car size={18} className="text-white" />
            </div>
            <span className="text-2xl font-black text-gray-900 dark:text-white">SmartPark</span>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-slate-100 dark:border-gray-700 p-8">
            <div className="mb-8">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-1">Welcome back 👋</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Sign in to manage your parking</p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <InputField icon={Mail} label="Email Address" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
              <InputField icon={Lock} label="Password" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold rounded-xl hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-200 dark:shadow-violet-900/30 disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? 'Signing in...' : <><Sparkles size={16} /> Sign In</>}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No account?{' '}
              <Link to="/register" className="font-bold text-violet-600 dark:text-violet-400 hover:text-violet-500">Register here</Link>
            </p>
          </div>

          <p className="text-center text-xs text-slate-400 mt-6">© 2026 SmartPark. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;

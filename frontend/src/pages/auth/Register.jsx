import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { Car, User, Mail, Lock, Phone, ShieldCheck, UserCircle2 } from 'lucide-react';

const InputField = ({ icon: Icon, label, ...props }) => (
  <div>
    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">{label}</label>
    <div className="relative">
      <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        {...props}
        className="pl-10 pr-4 py-3 w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
      />
    </div>
  </div>
);

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '', contactNumber: '', role: 'USER' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) { toast.error("Passwords don't match"); return; }
    if (formData.contactNumber.length !== 10) { toast.error('Contact number must be exactly 10 digits'); return; }
    setLoading(true);
    try {
      await register({ name: formData.name, email: formData.email, password: formData.password, contactNumber: formData.contactNumber, role: formData.role });
      toast.success('Account created! Please sign in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-indigo-50 to-sky-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 py-10 px-4">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center gap-2 justify-center mb-6">
          <div className="w-9 h-9 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg">
            <Car size={18} className="text-white" />
          </div>
          <span className="text-2xl font-black text-gray-900 dark:text-white">SmartPark</span>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-slate-100 dark:border-gray-700 p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-1">Create Account 🚗</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Fill in your details to get started</p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <InputField icon={User} label="Full Name" type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="John Doe" />
            <InputField icon={Mail} label="Email Address" type="email" name="email" required value={formData.email} onChange={handleChange} placeholder="you@example.com" />
            <InputField icon={Phone} label="Contact Number" type="tel" name="contactNumber" pattern="[0-9]{10}" required value={formData.contactNumber} onChange={handleChange} placeholder="9876543210" />

            {/* Role picker */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">Register As</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { role: 'USER', icon: UserCircle2, label: 'User', gradient: 'from-violet-500 to-indigo-500' },
                  { role: 'ADMIN', icon: ShieldCheck, label: 'Admin', gradient: 'from-indigo-500 to-sky-500' },
                ].map(({ role, icon: Icon, label, gradient }) => (
                  <button
                    key={role} type="button"
                    onClick={() => setFormData({ ...formData, role })}
                    className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 text-sm font-bold transition-all ${
                      formData.role === role
                        ? `bg-gradient-to-r ${gradient} text-white border-transparent shadow-lg`
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-violet-300'
                    }`}
                  >
                    <Icon size={16} /> {label}
                  </button>
                ))}
              </div>
            </div>

            <InputField icon={Lock} label="Password" type="password" name="password" required value={formData.password} onChange={handleChange} placeholder="••••••••" />
            <InputField icon={Lock} label="Confirm Password" type="password" name="confirmPassword" required value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••" />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 mt-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold rounded-xl hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-200 dark:shadow-violet-900/30 disabled:opacity-60"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-violet-600 dark:text-violet-400 hover:text-violet-500">Sign in</Link>
          </p>
        </div>

        <p className="text-center text-xs text-slate-400 mt-4">© 2026 SmartPark. All rights reserved.</p>
      </div>
    </div>
  );
};

export default Register;

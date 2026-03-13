import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axiosInstance';
import { useAuth } from '../../context/AuthContext';
import Loader from '../../components/Loader';
import { MapPin, Car, ChevronRight, Sparkles } from 'lucide-react';

const Dashboard = () => {
  const [areas, setAreas]   = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try { const res = await axios.get('/areas'); setAreas(res.data); }
      catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <Loader />;

  const pastelGradients = [
    'from-violet-400 to-indigo-400',
    'from-sky-400 to-cyan-400',
    'from-emerald-400 to-teal-400',
    'from-amber-400 to-orange-400',
    'from-rose-400 to-pink-400',
    'from-purple-400 to-violet-400',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-slate-50 to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 px-4 py-1.5 rounded-full text-sm font-bold mb-4">
            <Sparkles size={14} /> Find Your Spot
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white leading-tight">
            Welcome back, <span className="text-violet-600">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400 text-lg">Select a parking area to book your slot instantly.</p>
        </div>

        {/* Area cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {areas.map((area, i) => (
            <div
              key={area.id}
              onClick={() => navigate(`/book/${area.id}`)}
              className="group bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-slate-100 dark:border-gray-700 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden"
            >
              {/* Card header with gradient */}
              <div className={`bg-gradient-to-br ${pastelGradients[i % pastelGradients.length]} h-36 relative flex items-center justify-center overflow-hidden`}>
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity" />
                <div className="absolute -top-6 -left-6 w-24 h-24 bg-white opacity-10 rounded-full" />
                <div className="absolute -bottom-8 -right-8 w-28 h-28 bg-white opacity-10 rounded-full" />
                <div className="relative z-10 text-center">
                  <div className="w-12 h-12 bg-white/30 backdrop-blur rounded-2xl flex items-center justify-center mx-auto mb-2">
                    <Car size={24} className="text-white" />
                  </div>
                  <h3 className="text-xl font-black text-white drop-shadow-sm">{area.name}</h3>
                </div>
              </div>

              {/* Card body */}
              <div className="p-6">
                <div className="flex items-start gap-2 text-slate-500 dark:text-slate-400 mb-5">
                  <MapPin size={15} className="mt-0.5 flex-shrink-0" />
                  <span className="text-sm">{area.location}</span>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="text-center">
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{area.totalSlots}</p>
                    <p className="text-xs text-slate-400 font-medium">Total Slots</p>
                  </div>
                  <div className="h-10 w-px bg-slate-100 dark:bg-gray-700" />
                  <div className="text-center">
                    <p className="text-2xl font-black text-emerald-500">{area.availableSlots ?? '—'}</p>
                    <p className="text-xs text-slate-400 font-medium">Available</p>
                  </div>
                  <div className="h-10 w-px bg-slate-100 dark:bg-gray-700" />
                  <div className="text-center">
                    <p className="text-2xl font-black text-amber-500">{area.rate ?? '—'}</p>
                    <p className="text-xs text-slate-400 font-medium">₹/hr</p>
                  </div>
                </div>

                <button className={`w-full py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 bg-gradient-to-r ${pastelGradients[i % pastelGradients.length]} text-white shadow-md hover:shadow-lg group-hover:scale-[1.01] transition-all`}>
                  Book a Slot <ChevronRight size={16} />
                </button>
              </div>
            </div>
          ))}

          {areas.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-800 rounded-3xl border border-dashed border-slate-200 dark:border-gray-700">
              <Car size={48} className="text-slate-300 dark:text-gray-600 mb-4" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">No parking areas available right now.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

import React from 'react';

const StatsCard = ({ title, value, sub, icon: Icon, gradient }) => {
  const g = gradient || 'bg-gradient-to-br from-violet-500 to-indigo-600';
  return (
    <div className={`relative overflow-hidden rounded-2xl p-6 text-white shadow-lg ${g}`}>
      <div className="absolute -right-5 -top-5 w-24 h-24 rounded-full bg-white opacity-10" />
      <div className="absolute -right-1 -bottom-6 w-16 h-16 rounded-full bg-white opacity-5" />
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <p className="text-xs font-bold uppercase tracking-widest opacity-80">{title}</p>
          {Icon && (
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
              <Icon size={18} />
            </div>
          )}
        </div>
        <p className="text-4xl font-black mb-1">{value}</p>
        {sub && <p className="text-xs opacity-75 font-medium">{sub}</p>}
      </div>
    </div>
  );
};

export default StatsCard;

import React from 'react';
import { useAuth } from '../context/AuthContext';

const SlotGrid = ({ slots, onSlotClick }) => {
  const { isAdmin } = useAuth();

  const getStatusColor = (status) => {
    switch (status) {
      case 'AVAILABLE': return 'bg-green-100 hover:bg-green-200 border-green-400 text-green-800';
      case 'RESERVED': return 'bg-yellow-100 border-yellow-400 text-yellow-800 cursor-not-allowed';
      case 'OCCUPIED': return 'bg-red-100 border-red-400 text-red-800 cursor-not-allowed';
      default: return 'bg-gray-100 border-gray-400 text-gray-800';
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'BIKE': return '🏍️';
      case 'CAR': return '🚗';
      case 'TRUCK': return '🚛';
      default: return '🚘';
    }
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      {slots.map(slot => (
        <div 
          key={slot.id}
          onClick={() => slot.status === 'AVAILABLE' && onSlotClick(slot)}
          className={`
            relative p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center h-32
            ${getStatusColor(slot.status)}
            ${slot.status === 'AVAILABLE' ? 'cursor-pointer transform hover:-translate-y-1 hover:shadow-lg' : ''}
          `}
          title={isAdmin && slot.status !== 'AVAILABLE' ? `Occupied/Reserved (Admin detailed view from dashboard)` : `Rate: ₹${slot.ratePerHour}/hr`}
        >
          <div className="text-3xl mb-2">{getIcon(slot.vehicleType)}</div>
          <div className="font-bold text-lg">{slot.slotNumber}</div>
          <div className="text-xs font-semibold mt-1 opacity-80">{slot.status}</div>
          
          {slot.status === 'AVAILABLE' && (
            <div className="absolute top-2 right-2 flex space-x-1">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default SlotGrid;

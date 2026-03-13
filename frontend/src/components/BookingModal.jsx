import React, { useState } from 'react';
import { X, Clock, CreditCard, AlertTriangle } from 'lucide-react';
import { formatCurrency } from '../utils/formatCurrency';

const BookingModal = ({ isOpen, onClose, slot, onConfirm }) => {
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [duration, setDuration] = useState(1);
  const [paymentMode, setPaymentMode] = useState('UPI');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !slot) return null;

  const totalAmount = slot.ratePerHour * duration;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!vehicleNumber.trim()) return;
    setLoading(true);
    await onConfirm({
      slotId: slot.id,
      vehicleNumber,
      bookedDuration: duration,
      paymentMode
    });
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-indigo-600 text-white p-4 flex justify-between items-center">
          <h2 className="text-xl font-bold">Book Slot {slot.slotNumber}</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200 focus:outline-none">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex justify-between text-sm bg-gray-50 p-3 rounded-lg border">
            <div>
              <span className="text-gray-500 block">Rate / Hour</span>
              <span className="font-bold text-lg text-gray-800">{formatCurrency(slot.ratePerHour)}</span>
            </div>
            <div>
              <span className="text-gray-500 block">Vehicle Type</span>
              <span className="font-bold text-lg text-gray-800">{slot.vehicleType}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Registration Number</label>
            <input
              type="text"
              required
              placeholder="e.g. MH12AB1234"
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none uppercase font-mono"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (Hours)</label>
            <div className="flex items-center space-x-2">
              <Clock className="text-gray-400" size={20} />
              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <span className="font-bold w-12 text-center bg-gray-100 rounded py-1">{duration} hr</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Mode</label>
            <div className="grid grid-cols-3 gap-2">
              {['UPI', 'CARD', 'CASH'].map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPaymentMode(mode)}
                  className={`py-2 border rounded-lg text-sm font-semibold transition-colors flex items-center justify-center
                    ${paymentMode === mode 
                      ? 'bg-indigo-50 border-indigo-600 text-indigo-700 ring-1 ring-indigo-600' 
                      : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'}`}
                >
                  {mode === 'CARD' && <CreditCard size={14} className="mr-1" />}
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md flex items-start">
            <AlertTriangle className="text-yellow-500 mr-3 flex-shrink-0" size={20} />
            <div>
              <p className="text-sm text-yellow-800 font-bold mb-1">
                {formatCurrency(totalAmount)} will be charged NOW at booking.
              </p>
              <p className="text-xs text-yellow-700">
                No payment will be collected at the gate for the booked duration.
              </p>
            </div>
          </div>

          <div className="border-t pt-4 mt-6">
            <div className="flex justify-between items-end mb-4">
              <span className="text-gray-600">Total Amount to Pay</span>
              <span className="text-3xl font-bold text-gray-900">{formatCurrency(totalAmount)}</span>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white rounded-lg py-3 font-bold hover:bg-indigo-700 transition flex items-center justify-center"
            >
              {loading ? (
                <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></span>
              ) : null}
              {loading ? 'Processing...' : `Pay ${formatCurrency(totalAmount)} & Book`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;

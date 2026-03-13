import React, { useState } from 'react';
import axios from '../../api/axiosInstance';
import { toast } from 'react-toastify';
import { Search, CheckCircle, ShieldAlert, Car, User, Clock } from 'lucide-react';
import { formatDate } from '../../utils/formatDate';

const EntryGate = () => {
  const [bookingId, setBookingId] = useState('');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);

  // In a real app we might fetch the specific booking by ID, 
  // but to keep it simple we can search through all bookings or add an endpoint.
  // Since we only have /bookings (all) and /bookings/my, let's fetch all and filter.
  // Alternatively, we just try to record entry. Let's add a search function that queries all
  // and finds the specific one to preview details.
  
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!bookingId) return;
    
    setLoading(true);
    setBooking(null);
    try {
      // Find booking from all list to show preview
      const res = await axios.get('/admin/bookings');
      const found = res.data.find(b => b.bookingId.toLowerCase() === bookingId.toLowerCase());
      
      if (!found) {
        toast.error('Booking not found!');
      } else if (found.status !== 'PENDING') {
        setBooking(found);
        toast.error(`Cannot process entry. Booking status is ${found.status}.`);
      } else {
        setBooking(found);
      }
    } catch (err) {
      toast.error('Error fetching booking details');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmEntry = async () => {
    if (!booking) return;
    setProcessing(true);
    try {
      const id = booking.bookingId.replace('BK', '');
      await axios.post(`/bookings/${id}/entry`);
      toast.success(`Entry recorded for ${booking.vehicleNumber} ✅`);
      setBooking(null);
      setBookingId('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to record entry');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 leading-tight">Entry Gate Operator</h1>
        <p className="mt-1 text-gray-500">Scan or manually enter Booking ID</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              value={bookingId}
              onChange={e => setBookingId(e.target.value)}
              placeholder="e.g. BK1"
              className="w-full pl-4 pr-10 py-3 rounded-lg border focus:ring-2 focus:ring-indigo-500 outline-none uppercase font-bold text-lg"
            />
            <Search className="absolute right-3 top-3.5 text-gray-400" size={20} />
          </div>
          <button 
            type="submit" 
            disabled={loading || !bookingId.trim()}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 transition"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {booking && (
        <div className="bg-white rounded-xl shadow-lg border-2 border-indigo-100 overflow-hidden">
          {booking.status === 'PENDING' ? (
            <div className="bg-green-100 p-4 border-b border-green-200 flex items-center justify-center text-green-800">
              <CheckCircle size={24} className="mr-2" />
              <span className="font-bold text-lg">Payment of ₹{booking.upfrontAmount} already collected ✅</span>
            </div>
          ) : (
            <div className="bg-red-100 p-4 border-b border-red-200 flex items-center justify-center text-red-800">
              <ShieldAlert size={24} className="mr-2" />
              <span className="font-bold text-lg">Invalid Status: {booking.status}</span>
            </div>
          )}

          <div className="p-6 space-y-4">
            <div className="flex items-center text-gray-700">
              <User size={20} className="mr-3 text-gray-400" />
              <div>
                <p className="font-semibold text-lg">{booking.userName}</p>
                <p className="text-sm text-gray-500">{booking.userContact}</p>
              </div>
            </div>
            
            <div className="flex items-center text-gray-700">
              <Car size={20} className="mr-3 text-gray-400" />
              <div>
                <p className="font-bold text-xl text-indigo-700">{booking.vehicleNumber}</p>
                <p className="text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded inline-block mt-1 font-semibold">
                  {booking.vehicleType}
                </p>
              </div>
            </div>

            <div className="flex items-center text-gray-700">
              <div className="w-5 flex justify-center mr-2 text-gray-400 font-bold">P</div>
              <div>
                <p className="font-bold text-lg text-gray-900">Slot {booking.slotNumber}</p>
                <p className="text-sm text-gray-500">{booking.areaName}</p>
              </div>
            </div>

            <div className="flex items-center text-gray-700">
              <Clock size={20} className="mr-3 text-gray-400" />
              <div>
                <p className="font-bold">{booking.bookedDuration} Hours Booked</p>
                <p className="text-sm text-gray-500 text-xs mt-1">Booked at: {formatDate(booking.bookingTime)}</p>
              </div>
            </div>
          </div>

          <div className="p-6 pt-0 mt-4 border-t border-gray-100 pt-6">
            <button
              onClick={handleConfirmEntry}
              disabled={processing || booking.status !== 'PENDING'}
              className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-xl hover:bg-green-700 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
            >
              {processing && <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-3"></div>}
              Confirm Entry & Open Gate
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EntryGate;

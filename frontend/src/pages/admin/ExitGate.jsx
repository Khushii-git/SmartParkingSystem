import React, { useState } from 'react';
import axios from '../../api/axiosInstance';
import { toast } from 'react-toastify';
import { Search, CreditCard, LogOut, CheckCircle, AlertTriangle } from 'lucide-react';
import { formatDate } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';

const ExitGate = () => {
  const [bookingId, setBookingId] = useState('');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [paymentMode, setPaymentMode] = useState('CASH');

  const [overstayInfo, setOverstayInfo] = useState({ isOverstay: false, overMinutes: 0, extraCharge: 0 });

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!bookingId) return;
    
    setLoading(true);
    setBooking(null);
    setOverstayInfo({ isOverstay: false, overMinutes: 0, extraCharge: 0 });
    
    try {
      const res = await axios.get('/admin/bookings');
      const found = res.data.find(b => b.bookingId.toLowerCase() === bookingId.toLowerCase());
      
      if (!found) {
        toast.error('Booking not found!');
      } else if (found.status !== 'ACTIVE') {
        setBooking(found);
        toast.error(`Cannot process exit. Booking status is ${found.status}.`);
      } else {
        setBooking(found);
        calculateOverstayPreview(found);
      }
    } catch (err) {
      toast.error('Error fetching booking details');
    } finally {
      setLoading(false);
    }
  };

  const calculateOverstayPreview = (b) => {
    const entry = new Date(b.entryTime).getTime();
    const now = new Date().getTime();
    const diff = now - entry;
    
    const actualMinutes = Math.floor(diff / (1000 * 60));
    const bookedMinutes = b.bookedDuration * 60;
    
    if (actualMinutes > bookedMinutes) {
      const overMinutes = actualMinutes - bookedMinutes;
      const overHours = Math.ceil(overMinutes / 60);
      const ratePerHour = b.upfrontAmount / b.bookedDuration;
      const extraCharge = overHours * ratePerHour;
      
      setOverstayInfo({
        isOverstay: true,
        overMinutes: overMinutes,
        extraCharge: extraCharge
      });
    }
  };

  const handleConfirmExit = async () => {
    if (!booking) return;
    setProcessing(true);
    try {
      const id = booking.bookingId.replace('BK', '');
      const reqBody = overstayInfo.isOverstay ? { paymentMode } : {};
      
      const res = await axios.post(`/bookings/${id}/exit`, reqBody);
      toast.success(`Exit recorded. Booking Complete! 🎉`);
      setBooking(null);
      setBookingId('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to record exit');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 leading-tight">Exit Gate Operator</h1>
        <p className="mt-1 text-gray-500">Process departures and overstay payments</p>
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
        <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
          {booking.status !== 'ACTIVE' && (
            <div className="bg-red-100 p-4 border-b border-red-200 text-center text-red-800 font-bold">
              Cannot exit. Current Status: {booking.status}
            </div>
          )}

          <div className="p-6 bg-gray-50 flex items-center justify-between border-b">
            <div>
              <p className="text-sm text-gray-500">Vehicle Number</p>
              <p className="text-2xl font-black text-indigo-700">{booking.vehicleNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Slot</p>
              <p className="text-xl font-bold text-gray-900">{booking.slotNumber}</p>
            </div>
          </div>

          <div className="p-6 grid grid-cols-2 gap-4 text-sm mb-2">
            <div>
              <span className="text-gray-500 block">Entry Time</span>
              <span className="font-semibold">{booking.entryTime ? formatDate(booking.entryTime) : 'N/A'}</span>
            </div>
            <div className="text-right">
              <span className="text-gray-500 block">Current Time</span>
              <span className="font-semibold">{formatDate(new Date().toISOString())}</span>
            </div>
            
            <div className="col-span-2 flex justify-between pt-4 border-t border-dashed mt-2">
              <span className="text-gray-600 font-medium">Booked Duration</span>
              <span className="font-bold">{booking.bookedDuration} Hours</span>
            </div>
          </div>

          {booking.status === 'ACTIVE' && (
            <div className="px-6 pb-6 space-y-4">
              {!overstayInfo.isOverstay ? (
                <div className="bg-green-100 p-4 rounded-xl border border-green-200 flex items-center justify-center text-green-800 shadow-inner">
                  <CheckCircle size={24} className="mr-2 text-green-600" />
                  <span className="font-bold text-lg tracking-wide">No extra charge. Exit free ✅</span>
                </div>
              ) : (
                <div className="bg-red-50 p-5 rounded-xl border-l-4 border-red-500 shadow-sm animate-pulse-slow">
                  <div className="flex items-center text-red-800 font-black text-lg mb-2">
                    <AlertTriangle size={24} className="mr-2" />
                    Overstay Detected
                  </div>
                  <div className="flex justify-between items-center bg-white p-3 rounded shadow-sm border border-red-100 mb-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase font-bold">Overstay By</p>
                      <p className="font-bold text-red-700">{Math.floor(overstayInfo.overMinutes / 60)}h {overstayInfo.overMinutes % 60}m</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 uppercase font-bold">Extra Charge</p>
                      <p className="text-2xl font-black text-red-600">{formatCurrency(overstayInfo.extraCharge)}</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Collect Payment Via:</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['CASH', 'UPI', 'CARD'].map(mode => (
                        <button
                          key={mode}
                          onClick={() => setPaymentMode(mode)}
                          className={`py-2 border rounded font-bold transition-all ${
                            paymentMode === mode 
                              ? 'bg-red-600 text-white border-red-700 shadow-inner' 
                              : 'bg-white text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {mode === 'CARD' && <CreditCard size={14} className="inline mr-1" />}
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={handleConfirmExit}
                disabled={processing}
                className="w-full mt-6 bg-gray-900 text-white py-4 rounded-xl font-bold text-xl hover:bg-black transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
              >
                {processing ? (
                  <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-3"></div>
                ) : (
                  <LogOut size={24} className="mr-2" />
                )}
                Confirm Exit & Open Gate
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExitGate;

import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, AlertTriangle, MapPin, Car, QrCode } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import QRTicket from '../../components/QRTicket';

const STATUS_CFG = {
  ACTIVE:    { label: 'Active · Parked',  cls: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300', bar: 'bg-violet-500' },
  PENDING:   { label: 'Pending Entry',    cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',   bar: 'bg-amber-400' },
  COMPLETED: { label: 'Completed',        cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300', bar: 'bg-emerald-500' },
  CANCELLED: { label: 'Cancelled',        cls: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400', bar: 'bg-slate-400' },
};

const BookingDetail = () => {
  const { state } = useLocation();
  const navigate  = useNavigate();
  const [showQR, setShowQR]   = useState(false);
  const [elapsed, setElapsed] = useState('');
  const [overstay, setOverstay] = useState({ isOverstay: false, amount: 0, text: '' });
  const booking = state?.booking;
  const ref = useRef();

  useEffect(() => {
    if (!booking) { navigate('/my-bookings'); return; }
    if (booking.status === 'ACTIVE' && booking.entryTime) {
      ref.current = setInterval(() => {
        const diff = Date.now() - new Date(booking.entryTime).getTime();
        const h = Math.floor(diff / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
        setElapsed(`${h}h ${m}m ${s}s`);
        const actualMin = Math.floor(diff / 60000), bookedMin = booking.bookedDuration * 60;
        if (actualMin > bookedMin) {
          const overMin = actualMin - bookedMin;
          const rate = booking.upfrontAmount / booking.bookedDuration;
          setOverstay({ isOverstay: true, amount: Math.ceil(overMin / 60) * rate, text: `${Math.floor(overMin/60)}h ${overMin%60}m` });
        }
      }, 1000);
      return () => clearInterval(ref.current);
    }
  }, [booking, navigate]);

  if (!booking) return null;
  const cfg = STATUS_CFG[booking.status] || STATUS_CFG.CANCELLED;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-slate-50 to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 transition-colors duration-300">
      <div className="max-w-2xl mx-auto px-5 py-10">
        <button
          onClick={() => navigate('/my-bookings')}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-violet-400 mb-8 font-semibold text-sm transition"
        >
          <ArrowLeft size={16} /> Back to My Bookings
        </button>

        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-slate-100 dark:border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-br from-violet-600 to-indigo-700 p-7">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-violet-200 text-xs font-bold uppercase tracking-widest mb-1">Booking</p>
                <h1 className="text-3xl font-black text-white">{booking.bookingId}</h1>
                <div className="flex items-center gap-2 mt-2 text-violet-200 text-sm">
                  <MapPin size={13} /> {booking.areaName} · Slot {booking.slotNumber}
                </div>
              </div>
              <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider ${cfg.cls}`}>
                {cfg.label}
              </span>
            </div>
          </div>

          <div className="p-7 space-y-6">
            {/* Live parking timer */}
            {booking.status === 'ACTIVE' && (
              <div className="bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl p-6 flex items-center justify-between shadow-lg">
                <div>
                  <div className="flex items-center gap-2 text-violet-200 text-xs font-bold uppercase tracking-wider mb-2">
                    <Clock size={14} /> Live Parked Time
                  </div>
                  <div className="text-4xl font-black text-white font-mono">{elapsed || '—'}</div>
                </div>
                <div className="text-right">
                  <p className="text-violet-200 text-xs font-semibold mb-1">Booked Duration</p>
                  <p className="text-2xl font-black text-white">{booking.bookedDuration}h</p>
                </div>
              </div>
            )}

            {/* Overstay alert */}
            {overstay.isOverstay && booking.status === 'ACTIVE' && (
              <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-700 rounded-2xl p-5 flex items-start gap-4">
                <div className="w-10 h-10 bg-rose-100 dark:bg-rose-900/50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <AlertTriangle size={20} className="text-rose-600 dark:text-rose-400" />
                </div>
                <div>
                  <h3 className="font-black text-rose-800 dark:text-rose-300 mb-1">Overstay Alert</h3>
                  <p className="text-rose-600 dark:text-rose-400 text-sm">Exceeded by <strong>{overstay.text}</strong></p>
                  <p className="text-rose-900 dark:text-rose-200 font-black text-xl mt-1">Extra: {formatCurrency(overstay.amount)}</p>
                </div>
              </div>
            )}

            {/* Details grid */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Vehicle Number', value: booking.vehicleNumber, bold: true },
                { label: 'Vehicle Type',   value: booking.vehicleType },
                { label: 'Upfront Paid',   value: formatCurrency(booking.upfrontAmount), extra: <span className="text-emerald-500 text-xs font-bold block">✓ Paid</span> },
                { label: 'Duration',       value: `${booking.bookedDuration} hour${booking.bookedDuration > 1 ? 's' : ''}` },
                booking.entryTime ? { label: 'Entry Time', value: new Date(booking.entryTime).toLocaleString('en-IN') } : null,
                booking.exitTime  ? { label: 'Exit Time',  value: new Date(booking.exitTime).toLocaleString('en-IN')  } : null,
              ].filter(Boolean).map(({ label, value, bold, extra }) => (
                <div key={label} className="bg-slate-50 dark:bg-gray-900 rounded-2xl p-4">
                  <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">{label}</p>
                  <p className={`text-slate-900 dark:text-white ${bold ? 'text-xl font-black' : 'font-semibold'}`}>{value}</p>
                  {extra}
                </div>
              ))}
            </div>

            {/* QR Button */}
            <button
              onClick={() => setShowQR(true)}
              className="w-full py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-black rounded-2xl hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-violet-200 dark:shadow-violet-900/30 flex items-center justify-center gap-3 text-base"
            >
              <QrCode size={20} /> View QR Ticket
            </button>
          </div>
        </div>
      </div>

      <QRTicket isOpen={showQR} onClose={() => setShowQR(false)} bookingDetails={booking} />
    </div>
  );
};

export default BookingDetail;

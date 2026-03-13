import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axiosInstance';
import Loader from '../../components/Loader';
import { toast } from 'react-toastify';
import { formatDate } from '../../utils/formatDate';
import { formatCurrency } from '../../utils/formatCurrency';
import { Eye, XCircle, CalendarDays, MapPin, Car, Ticket } from 'lucide-react';

const STATUS_CFG = {
  PENDING:   { label: 'Pending Entry', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' },
  ACTIVE:    { label: 'Active • Parked', cls: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' },
  COMPLETED: { label: 'Completed', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' },
  CANCELLED: { label: 'Cancelled', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' },
};

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const navigate = useNavigate();

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    try { const res = await axios.get('/bookings/my'); setBookings(res.data); }
    catch { toast.error('Failed to load bookings'); }
    finally { setLoading(false); }
  };

  const handleCancel = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Cancel this booking?')) return;
    try { await axios.delete(`/bookings/${id}`); toast.success('Booking cancelled'); fetchBookings(); }
    catch { toast.error('Failed to cancel booking'); }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-slate-50 to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
              <Ticket size={20} className="text-white" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">My Bookings</h1>
          </div>
          <p className="text-slate-500 dark:text-slate-400 ml-14">View and manage your parking reservations.</p>
        </div>

        {bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-gray-800 rounded-3xl border border-dashed border-slate-200 dark:border-gray-700">
            <Ticket size={48} className="text-slate-300 dark:text-gray-600 mb-4" />
            <p className="text-slate-500 dark:text-slate-400 font-medium mb-2">No bookings yet</p>
            <a href="/dashboard" className="text-sm font-bold text-violet-600 dark:text-violet-400 hover:underline">Book a slot →</a>
          </div>
        ) : (
          <div className="grid gap-4">
            {bookings.map((booking) => {
              const cfg = STATUS_CFG[booking.status] || STATUS_CFG.CANCELLED;
              return (
                <div
                  key={booking.bookingId}
                  className="bg-white dark:bg-gray-800 rounded-2xl border border-slate-100 dark:border-gray-700 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5"
                  onClick={() => navigate(`/bookings/${booking.bookingId.replace('BK', '')}`, { state: { booking } })}
                >
                  {/* Color side bar */}
                  <div className={`hidden sm:block w-1.5 self-stretch rounded-full ${
                    booking.status === 'ACTIVE' ? 'bg-violet-500' :
                    booking.status === 'PENDING' ? 'bg-amber-400' :
                    booking.status === 'COMPLETED' ? 'bg-emerald-400' : 'bg-slate-300'
                  }`} />

                  {/* Icon */}
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                    booking.status === 'ACTIVE' ? 'bg-violet-100 dark:bg-violet-900/30' :
                    booking.status === 'PENDING' ? 'bg-amber-100 dark:bg-amber-900/30' :
                    'bg-slate-100 dark:bg-gray-700'
                  }`}>
                    <Car size={22} className={
                      booking.status === 'ACTIVE' ? 'text-violet-600 dark:text-violet-400' :
                      booking.status === 'PENDING' ? 'text-amber-600 dark:text-amber-400' :
                      'text-slate-400'
                    } />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="font-black text-slate-900 dark:text-white text-lg">{booking.bookingId}</span>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${cfg.cls}`}>{cfg.label}</span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5"><MapPin size={13} /> {booking.areaName} · Slot {booking.slotNumber}</span>
                      <span className="flex items-center gap-1.5"><Car size={13} /> {booking.vehicleNumber} ({booking.vehicleType})</span>
                      <span className="flex items-center gap-1.5"><CalendarDays size={13} /> {formatDate(booking.bookingTime)}</span>
                    </div>
                  </div>

                  {/* Amount */}
                  <div className="text-right flex-shrink-0">
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{formatCurrency(booking.totalAmount)}</p>
                    {booking.overstayAmount > 0 && <p className="text-xs text-rose-500 font-semibold">+ overstay</p>}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 flex-shrink-0">
                    <button className="w-9 h-9 rounded-xl bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 flex items-center justify-center hover:bg-violet-100 transition" title="View">
                      <Eye size={16} />
                    </button>
                    {booking.status === 'PENDING' && (
                      <button onClick={(e) => handleCancel(e, booking.bookingId.replace('BK', ''))}
                        className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-900/20 text-rose-500 dark:text-rose-400 flex items-center justify-center hover:bg-rose-100 transition" title="Cancel">
                        <XCircle size={16} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;

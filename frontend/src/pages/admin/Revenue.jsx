import React, { useState, useEffect } from 'react';
import axios from '../../api/axiosInstance';
import Loader from '../../components/Loader';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../../utils/formatCurrency';
import { IndianRupee, TrendingUp, Calendar, Banknote } from 'lucide-react';

const Revenue = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [stats, setStats] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAll(); }, [selectedDate]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const isToday = selectedDate === new Date().toISOString().split('T')[0];
      const [dashRes, revRes, bookingsRes] = await Promise.all([
        axios.get('/admin/dashboard'), // We can still fetch dash for other stats if needed, or omit it. Actually let's keep it.
        axios.get(`/admin/revenue/stats${isToday ? '' : `?date=${selectedDate}`}`),
        axios.get(`/admin/bookings/date?date=${selectedDate}`)
      ]);
      setStats(dashRes.data);
      setRevenue(revRes.data);
      setBookings(bookingsRes.data);
    } catch (error) {
      console.error('Failed to fetch revenue data', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats || !revenue) return <Loader />;

  const isToday = selectedDate === new Date().toISOString().split('T')[0];
  const upfront = Number(isToday ? revenue.upfrontToday : revenue.upfrontRevenue) || 0;
  const overstay = Number(isToday ? revenue.overstayToday : revenue.overstayRevenue) || 0;
  const totalDay = Number(isToday ? revenue.totalToday : revenue.totalRevenue) || 0;
  const totalBookings = isToday ? stats.totalBookingsToday : revenue.totalBookings;

  // Build chart data from daily history (real DB data, persists across logins)
  const chartData = (revenue.dailyHistory || []).map(row => ({
    name: row.date ? row.date.slice(5) : '', // Show MM-DD
    revenue: Number(row.revenue) || 0,
  }));

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 leading-tight">Revenue Analytics</h1>
          <p className="mt-1 text-gray-500">Financial performance — data sourced from database</p>
        </div>
        <div className="flex items-center gap-3 bg-white border border-gray-200 shadow-sm rounded-xl px-4 py-2">
          <Calendar className="text-indigo-500" size={18} />
          <input
            type="date"
            value={selectedDate}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-sm font-bold text-gray-700 bg-transparent border-none focus:outline-none focus:ring-0 cursor-pointer"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Today's Gross Card */}
        <div className="bg-gradient-to-br from-indigo-900 to-indigo-700 rounded-2xl shadow-lg p-8 text-white flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-4">
              <span className="bg-indigo-800 bg-opacity-50 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-indigo-200">
                {isToday ? "Today's Gross" : `${selectedDate} Gross`}
              </span>
              <Calendar className="text-indigo-300" size={24} />
            </div>
            <h2 className="text-5xl font-black mb-2">{formatCurrency(totalDay)}</h2>
            <div className="text-sm font-medium text-indigo-300">
              {totalBookings} total bookings
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-indigo-500 border-opacity-30 grid grid-cols-2 gap-4 text-indigo-100">
            <div>
              <p className="text-xs font-semibold uppercase mb-1 opacity-70">Upfront</p>
              <p className="font-bold text-lg text-white">{formatCurrency(upfront)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase mb-1 opacity-70">Overstay</p>
              <p className={`font-bold text-lg ${overstay > 0 ? 'text-orange-300' : 'text-white'}`}>
                {overstay > 0 ? formatCurrency(overstay) : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Daily Revenue Trend Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border p-6 flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
            <TrendingUp size={20} className="mr-2 text-indigo-500" /> Daily Revenue (Past 30 Days)
          </h3>
          {chartData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
              No revenue data yet. Chart will populate as bookings are completed.
            </div>
          ) : (
            <div className="flex-1 w-full h-full min-h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} tickFormatter={v => `₹${v}`} dx={-10} />
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <Tooltip
                    formatter={(value) => [formatCurrency(value), 'Revenue']}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Revenue by Source */}
      <div className="bg-white rounded-2xl shadow-sm border p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-4">
          Revenue by Source — {isToday ? 'Today' : selectedDate}
        </h3>
        <div className="space-y-4">
          {/* Upfront */}
          <div className="flex justify-between items-center bg-indigo-50 p-4 rounded-lg">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mr-3 shadow-sm border border-indigo-200">
                <Banknote size={20} />
              </div>
              <div>
                <p className="font-bold text-gray-900">Upfront Booking</p>
                <p className="text-sm text-gray-500">Collected at time of reservation</p>
              </div>
            </div>
            <span className="font-black text-xl text-indigo-700">{formatCurrency(upfront)}</span>
          </div>

          {/* Overstay - only show if > 0 */}
          {overstay > 0 ? (
            <div className="flex justify-between items-center bg-orange-50 p-4 rounded-lg">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 mr-3 shadow-sm border border-orange-200">
                  <IndianRupee size={20} />
                </div>
                <div>
                  <p className="font-bold text-gray-900">Overstay Charges</p>
                  <p className="text-sm text-gray-500">Collected at exit gate for excess time</p>
                </div>
              </div>
              <span className="font-black text-xl text-orange-600">{formatCurrency(overstay)}</span>
            </div>
          ) : (
            <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg opacity-60">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mr-3">
                  <IndianRupee size={20} />
                </div>
                <div>
                  <p className="font-bold text-gray-500">Overstay Charges</p>
                  <p className="text-sm text-gray-400">No overstay charges recorded today</p>
                </div>
              </div>
              <span className="font-black text-xl text-gray-400">—</span>
            </div>
          )}

          {/* Total */}
          <div className="flex justify-between items-center bg-gray-900 p-4 rounded-lg">
            <p className="font-bold text-white text-lg">Total Revenue</p>
            <span className="font-black text-2xl text-white">{formatCurrency(totalDay)}</span>
          </div>
        </div>
      </div>

      {/* Booking List for selected date */}
      <div className="mt-8 bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">Bookings on {isToday ? 'Today' : selectedDate}</h3>
          <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {bookings.length} Results
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-[10px] font-bold uppercase tracking-widest border-b border-gray-100">
                <th className="px-6 py-4">Booking ID</th>
                <th className="px-6 py-4">Vehicle</th>
                <th className="px-6 py-4">Area / Slot</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-400 text-sm">
                    No bookings found for this date.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.bookingId} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-900 text-sm">{b.bookingId}</p>
                      <p className="text-[10px] text-gray-400">{b.userName}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-gray-800 text-sm">{b.vehicleNumber}</p>
                      <p className="text-[10px] text-gray-400 uppercase">{b.vehicleType}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700">{b.areaName}</p>
                      <p className="text-xs font-bold text-indigo-600">{b.slotNumber}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-tighter ${
                        b.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                        b.status === 'CANCELLED' ? 'bg-gray-100 text-gray-500' :
                        b.status === 'ACTIVE' ? 'bg-indigo-100 text-indigo-700' :
                        'bg-amber-100 text-amber-700'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <p className="font-black text-gray-900">{formatCurrency(b.totalAmount)}</p>
                      <p className="text-[10px] text-gray-400">
                        {b.overstayAmount > 0 ? `Incl. ${formatCurrency(b.overstayAmount)} overstay` : 'Upfront only'}
                      </p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Revenue;

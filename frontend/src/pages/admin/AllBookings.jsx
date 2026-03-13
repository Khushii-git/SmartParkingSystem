import React, { useState, useEffect } from 'react';
import axios from '../../api/axiosInstance';
import Loader from '../../components/Loader';
import { toast } from 'react-toastify';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';
import { Download, XCircle } from 'lucide-react';

const AllBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await axios.get('/admin/bookings');
      // Sort newest first
      const sorted = res.data.sort((a, b) => new Date(b.bookingTime) - new Date(a.bookingTime));
      setBookings(sorted);
    } catch (error) {
      toast.error('Failed to load all bookings');
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings = filter === 'ALL' ? bookings : bookings.filter(b => b.status === filter);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm(`Cancel booking ${bookingId}? The slot will be freed and the booking marked as CANCELLED.`)) return;
    try {
      const numericId = bookingId.replace('BK', '');
      await axios.put(`/admin/bookings/${numericId}/cancel`);
      toast.success(`Booking ${bookingId} cancelled successfully`);
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white leading-tight">All System Bookings</h1>
          <p className="mt-1 text-gray-500 dark:text-gray-400">Comprehensive log of all transactions across areas.</p>
        </div>

        <div className="flex space-x-2">
          <div className="bg-white p-1 rounded-lg border inline-flex shadow-sm">
            {['ALL', 'PENDING', 'ACTIVE', 'COMPLETED', 'CANCELLED'].map(status => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  filter === status 
                    ? 'bg-indigo-600 text-white shadow' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
          <button className="bg-white border text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 transition flex items-center shadow-sm">
            <Download size={18} className="mr-2 text-indigo-600" /> Export
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">ID / User</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Vehicle</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Location / Date</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Duration / Amount</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredBookings.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-12 text-center text-gray-500">No bookings matching filter.</td></tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr key={b.bookingId} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-indigo-700 dark:text-indigo-400">{b.bookingId}</div>
                      <div className="text-sm font-semibold text-gray-900 dark:text-white mt-1">{b.userName}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{b.userContact}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-1">
                        {b.vehicleType}
                      </span>
                      <div className="text-sm font-black text-gray-900 dark:text-white">{b.vehicleNumber}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">{b.areaName} - Slot {b.slotNumber}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-1">{formatDate(b.bookingTime)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-gray-900 dark:text-white">{b.bookedDuration} Hrs = {formatCurrency(b.upfrontAmount)}</div>
                      {b.overstayAmount > 0 && (
                        <div className="text-xs text-red-600 dark:text-red-400 font-bold mt-1">+ {formatCurrency(b.overstayAmount)} Overstay</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 text-xs font-bold rounded-full border
                        ${b.status === 'COMPLETED' ? 'bg-green-50 text-green-700 border-green-200' : 
                          b.status === 'ACTIVE' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          b.status === 'PENDING' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                          'bg-gray-50 text-gray-700 border-gray-200'}`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {(b.status === 'PENDING' || b.status === 'ACTIVE') && (
                        <button
                          onClick={() => handleCancelBooking(b.bookingId)}
                          className="flex items-center text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg transition"
                          title="Cancel this booking"
                        >
                          <XCircle size={14} className="mr-1" /> Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-gray-50 p-4 border-t text-sm text-gray-500 text-center font-medium">
          Showing {filteredBookings.length} bookings
        </div>
      </div>
    </div>
  );
};

export default AllBookings;

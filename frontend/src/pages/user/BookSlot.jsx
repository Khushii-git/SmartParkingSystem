import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../../api/axiosInstance';
import Loader from '../../components/Loader';
import SlotGrid from '../../components/SlotGrid';
import BookingModal from '../../components/BookingModal';
import QRTicket from '../../components/QRTicket';
import { toast } from 'react-toastify';
import { ArrowLeft } from 'lucide-react';

const BookSlot = () => {
  const { areaId } = useParams();
  const navigate = useNavigate();
  const [slots, setSlots] = useState([]);
  const [filterType, setFilterType] = useState('ALL');
  const [loading, setLoading] = useState(true);
  
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingConfirmedDetails, setBookingConfirmedDetails] = useState(null);

  useEffect(() => {
    fetchSlots();
  }, [areaId, filterType]);

  const fetchSlots = async () => {
    try {
      setLoading(true);
      const url = filterType === 'ALL' 
        ? `/areas/${areaId}/slots`
        : `/areas/${areaId}/slots?vehicleType=${filterType}`;
      const res = await axios.get(url);
      setSlots(res.data);
    } catch (error) {
      toast.error('Failed to load slots');
    } finally {
      setLoading(false);
    }
  };

  const handleBookSlot = async (bookingData) => {
    try {
      const res = await axios.post('/bookings', bookingData);
      toast.success('Slot booked successfully! 🎉');
      setSelectedSlot(null); // close booking modal
      setBookingConfirmedDetails(res.data); // open QR modal
      fetchSlots(); // refresh slots
    } catch (error) {
      toast.error(error.response?.data?.error || 'Booking failed');
      setSelectedSlot(null);
    }
  };

  const handleCloseQR = () => {
    setBookingConfirmedDetails(null);
    navigate('/my-bookings');
  };

  if (loading && slots.length === 0) return <Loader />;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <button 
        onClick={() => navigate('/dashboard')}
        className="flex items-center text-gray-500 hover:text-indigo-600 mb-6 font-medium transition"
      >
        <ArrowLeft size={18} className="mr-1" /> Back to Dashboard
      </button>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 leading-tight">Select a Slot</h1>
          <p className="mt-1 text-gray-600">Click on any available (green) slot to reserve.</p>
        </div>

        <div className="bg-white p-1 rounded-lg border inline-flex shadow-sm">
          {['ALL', 'BIKE', 'CAR', 'TRUCK'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${
                filterType === type 
                  ? 'bg-indigo-600 text-white shadow' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
        <div className="flex justify-center space-x-6 mb-8 text-sm font-medium border-b pb-4">
          <div className="flex items-center"><span className="w-4 h-4 rounded-full bg-green-100 border border-green-500 mr-2"></span> Available</div>
          <div className="flex items-center"><span className="w-4 h-4 rounded-full bg-yellow-100 border border-yellow-500 mr-2"></span> Reserved</div>
          <div className="flex items-center"><span className="w-4 h-4 rounded-full bg-red-100 border border-red-500 mr-2"></span> Occupied</div>
        </div>

        {loading ? (
          <Loader />
        ) : slots.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No slots found for selected vehicle type.</div>
        ) : (
          <SlotGrid slots={slots} onSlotClick={setSelectedSlot} />
        )}
      </div>

      <BookingModal 
        isOpen={!!selectedSlot} 
        onClose={() => setSelectedSlot(null)} 
        slot={selectedSlot}
        onConfirm={handleBookSlot}
      />

      <QRTicket 
        isOpen={!!bookingConfirmedDetails}
        onClose={handleCloseQR}
        bookingDetails={bookingConfirmedDetails}
      />
    </div>
  );
};

export default BookSlot;

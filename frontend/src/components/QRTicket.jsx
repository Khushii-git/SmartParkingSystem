import React, { useRef } from 'react';
import { Download, Printer, X, CheckCircle2 } from 'lucide-react';
import html2canvas from 'html2canvas';

const QRTicket = ({ isOpen, onClose, bookingDetails }) => {
  const ticketRef = useRef(null);

  if (!isOpen || !bookingDetails) return null;

  const handleDownload = async () => {
    if (!ticketRef.current) return;
    try {
      const canvas = await html2canvas(ticketRef.current, { scale: 2, useCORS: true });
      const link = document.createElement('a');
      link.download = `Parking-Ticket-${bookingDetails.bookingId}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
    } catch (error) {
      console.error('Download failed', error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 print:bg-white print:p-0">
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm flex flex-col print:max-w-full print:shadow-none"
        style={{ maxHeight: '92vh' }}
      >
        {/* ── Modal header ── */}
        <div className="bg-gray-900 text-white px-5 py-4 flex justify-between items-center rounded-t-2xl flex-shrink-0 print:hidden">
          <h2 className="font-bold text-base">Your Parking Ticket</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition">
            <X size={22} />
          </button>
        </div>

        {/* ── Scrollable ticket body ── */}
        <div className="overflow-y-auto flex-1">
          <div
            ref={ticketRef}
            className="bg-white m-4 rounded-xl border-4 border-t-8 border-indigo-600 overflow-hidden print:m-0 print:border-none"
          >
            {/* Ticket top accent */}
            <div className="bg-indigo-50 px-6 pt-6 pb-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <span className="bg-indigo-600 text-white w-8 h-8 rounded-lg flex items-center justify-center font-black text-lg">P</span>
                <span className="text-xl font-black text-indigo-900 uppercase">Smart Parking</span>
              </div>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Entry Ticket</p>
            </div>

            <div className="px-6 pb-6 pt-4">
              {/* Basic info */}
              <div className="border-y-2 border-dashed border-gray-200 py-4 mb-4 space-y-2.5">
                {[
                  ['Booking ID', bookingDetails.bookingId],
                  ['Name', bookingDetails.userName],
                  ['Contact', bookingDetails.userContact],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-gray-500 text-sm">{label}</span>
                    <span className="font-bold text-gray-800">{val}</span>
                  </div>
                ))}
              </div>

              {/* Vehicle & Slot */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gray-50 p-3 rounded-xl text-center">
                  <span className="text-xs text-gray-400 block uppercase font-semibold mb-1">Vehicle</span>
                  <span className="font-black text-indigo-700 block text-sm">{bookingDetails.vehicleNumber}</span>
                  <span className="text-xs font-bold bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full mt-1 inline-block">{bookingDetails.vehicleType}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-xl text-center">
                  <span className="text-xs text-gray-400 block uppercase font-semibold mb-1">Slot</span>
                  <span className="font-black text-indigo-700 text-xl block">{bookingDetails.slotNumber}</span>
                  <span className="text-xs text-gray-500 truncate block">{bookingDetails.areaName}</span>
                </div>
              </div>

              {/* Duration & Date */}
              <div className="space-y-1.5 mb-4 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Duration Booked:</span>
                  <span className="font-bold text-gray-900">{bookingDetails.bookedDuration} Hours</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Booked On:</span>
                  <span className="font-semibold text-gray-800">{new Date(bookingDetails.bookingTime).toLocaleString()}</span>
                </div>
              </div>

              {/* Payment badge */}
              <div className="bg-green-50 rounded-xl p-3 mb-5 flex items-center border border-green-200">
                <CheckCircle2 className="text-green-500 mr-2 flex-shrink-0" size={18} />
                <div>
                  <span className="text-xs text-green-700 font-bold uppercase block">Payment Complete</span>
                  <span className="text-sm font-bold text-green-900">₹{bookingDetails.upfrontAmount} Paid</span>
                </div>
              </div>

              {/* ── QR Code ── always fully visible ── */}
              <div className="flex flex-col items-center">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Scan at Entry &amp; Exit Gate</p>
                <div className="p-3 border-2 border-indigo-300 rounded-2xl bg-white shadow-lg">
                  {bookingDetails.qrCodeBase64 ? (
                    <img
                      src={bookingDetails.qrCodeBase64}
                      alt="QR Code"
                      width={220}
                      height={220}
                      className="block object-contain"
                    />
                  ) : (
                    <div className="w-56 h-56 bg-gray-100 rounded-xl flex flex-col items-center justify-center text-gray-400">
                      <span className="text-4xl mb-2">⬜</span>
                      <span className="text-xs">QR unavailable</span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-indigo-400 font-bold mt-3">SmartPark · Verified Ticket</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Footer actions ── */}
        <div className="bg-gray-50 border-t border-gray-100 p-4 flex gap-3 print:hidden flex-shrink-0 rounded-b-2xl">
          <button
            onClick={handleDownload}
            className="flex-1 bg-white border-2 border-gray-200 text-gray-700 py-2.5 rounded-xl font-semibold flex justify-center items-center gap-2 hover:bg-gray-50 hover:border-gray-300 transition text-sm"
          >
            <Download size={16} /> Download
          </button>
          <button
            onClick={() => window.print()}
            className="flex-1 bg-indigo-600 text-white py-2.5 rounded-xl font-semibold flex justify-center items-center gap-2 hover:bg-indigo-700 transition text-sm"
          >
            <Printer size={16} /> Print
          </button>
        </div>
      </div>
    </div>
  );
};

export default QRTicket;

import React, { useState, useEffect } from 'react';
import axios from '../../api/axiosInstance';
import Loader from '../../components/Loader';
import { toast } from 'react-toastify';
import { MapPin, Layers, Edit2, Plus, Trash2, ChevronDown, ChevronUp, X } from 'lucide-react';

const VEHICLE_TYPES = ['BIKE', 'CAR', 'TRUCK'];

const ManageAreas = () => {
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedAreaId, setExpandedAreaId] = useState(null);
  const [slots, setSlots] = useState({}); // { areaId: [...slots] }

  // Area modal
  const [areaModal, setAreaModal] = useState({ open: false, editing: null });
  const [areaForm, setAreaForm] = useState({ name: '', location: '', totalSlots: '' });

  // Slot modal
  const [slotModal, setSlotModal] = useState({ open: false, areaId: null });
  const [slotForm, setSlotForm] = useState({ slotNumber: '', vehicleType: 'CAR', ratePerHour: '' });

  useEffect(() => { fetchAreas(); }, []);

  const fetchAreas = async () => {
    try {
      const res = await axios.get('/areas');
      setAreas(res.data);
    } catch { toast.error('Failed to load areas'); }
    finally { setLoading(false); }
  };

  const fetchSlots = async (areaId) => {
    try {
      const res = await axios.get(`/areas/${areaId}/slots`);
      setSlots(prev => ({ ...prev, [areaId]: res.data }));
    } catch { toast.error('Failed to load slots'); }
  };

  const toggleExpand = (areaId) => {
    if (expandedAreaId === areaId) {
      setExpandedAreaId(null);
    } else {
      setExpandedAreaId(areaId);
      if (!slots[areaId]) fetchSlots(areaId);
    }
  };

  // ---------- Area CRUD ----------
  const openAddArea = () => {
    setAreaForm({ name: '', location: '', totalSlots: '' });
    setAreaModal({ open: true, editing: null });
  };

  const openEditArea = (area) => {
    setAreaForm({ name: area.name, location: area.location, totalSlots: area.totalSlots });
    setAreaModal({ open: true, editing: area });
  };

  const handleSaveArea = async (e) => {
    e.preventDefault();
    try {
      if (areaModal.editing) {
        await axios.put(`/areas/${areaModal.editing.id}`, areaForm);
        toast.success('Area updated!');
      } else {
        await axios.post('/areas', areaForm);
        toast.success('Area added!');
      }
      setAreaModal({ open: false, editing: null });
      fetchAreas();
    } catch { toast.error('Failed to save area'); }
  };

  // ---------- Slot CRUD ----------
  const openAddSlot = (areaId) => {
    setSlotForm({ slotNumber: '', vehicleType: 'CAR', ratePerHour: '' });
    setSlotModal({ open: true, areaId });
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/areas/${slotModal.areaId}/slots`, slotForm);
      toast.success('Slot added!');
      setSlotModal({ open: false, areaId: null });
      fetchSlots(slotModal.areaId); // refresh slot list
    } catch { toast.error('Failed to add slot'); }
  };

  const handleDeleteSlot = async (slotId, areaId) => {
    if (!window.confirm('Delete this slot?')) return;
    try {
      await axios.delete(`/areas/slots/${slotId}`);
      toast.success('Slot deleted');
      fetchSlots(areaId);
    } catch { toast.error('Failed to delete slot'); }
  };

  if (loading) return <Loader />;

  const statusColor = (status) => {
    if (status === 'AVAILABLE') return 'bg-green-100 text-green-700';
    if (status === 'RESERVED') return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 leading-tight">Manage Parking Areas</h1>
          <p className="mt-1 text-gray-500">Add or edit areas and manage individual slots.</p>
        </div>
        <button
          onClick={openAddArea}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-indigo-700 transition flex items-center shadow-lg"
        >
          <Plus size={20} className="mr-2" /> Add New Area
        </button>
      </div>

      {/* Area Cards */}
      <div className="space-y-4">
        {areas.map((area) => (
          <div key={area.id} className="bg-white rounded-xl shadow border overflow-hidden">
            {/* Area row */}
            <div className="flex justify-between items-center p-6">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 border border-indigo-100 flex-shrink-0">
                  <MapPin size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{area.name}</h3>
                  <p className="text-gray-500 text-sm">{area.location}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <span className="hidden sm:flex items-center text-sm font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
                  <Layers size={14} className="mr-1.5 text-indigo-500" /> {area.totalSlots} slots
                </span>
                <button
                  onClick={() => openAddSlot(area.id)}
                  className="text-sm flex items-center text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg font-semibold transition"
                  title="Add slot"
                >
                  <Plus size={15} className="mr-1" /> Slot
                </button>
                <button
                  onClick={() => openEditArea(area)}
                  className="text-gray-400 hover:text-indigo-600 p-2 rounded-lg hover:bg-gray-100 transition"
                  title="Edit area"
                >
                  <Edit2 size={16} />
                </button>
                <button
                  onClick={() => toggleExpand(area.id)}
                  className="text-gray-400 hover:text-indigo-600 p-2 rounded-lg hover:bg-gray-100 transition"
                  title="View slots"
                >
                  {expandedAreaId === area.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
              </div>
            </div>

            {/* Slots sub-panel */}
            {expandedAreaId === area.id && (
              <div className="border-t bg-gray-50 p-6">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-gray-700 text-sm uppercase tracking-wide">Slots in this area</h4>
                  <button
                    onClick={() => fetchSlots(area.id)}
                    className="text-xs text-indigo-600 hover:underline"
                  >Refresh</button>
                </div>
                {!slots[area.id] ? (
                  <p className="text-gray-400 text-sm">Loading...</p>
                ) : slots[area.id].length === 0 ? (
                  <p className="text-gray-400 text-sm">No slots yet. Click "+ Slot" to add one.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {slots[area.id].map(slot => (
                      <div key={slot.id} className="bg-white rounded-lg border p-3 flex flex-col items-center relative group shadow-sm">
                        <span className="text-lg font-black text-gray-800">{slot.slotNumber}</span>
                        <span className="text-xs text-gray-500 mt-0.5">{slot.vehicleType}</span>
                        <span className={`text-xs mt-1 px-2 py-0.5 rounded-full font-semibold ${statusColor(slot.status)}`}>{slot.status}</span>
                        <span className="text-xs text-gray-400 mt-1">₹{slot.ratePerHour}/hr</span>
                        <button
                          onClick={() => handleDeleteSlot(slot.id, area.id)}
                          className="absolute top-1 right-1 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition"
                          title="Delete slot"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── Area Modal ── */}
      {areaModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">{areaModal.editing ? 'Edit Area' : 'Add New Area'}</h2>
              <button onClick={() => setAreaModal({ open: false, editing: null })}><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveArea} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input type="text" required value={areaForm.name}
                  onChange={e => setAreaForm({ ...areaForm, name: e.target.value })}
                  className="w-full border rounded p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. City Mall Parking" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location / Address</label>
                <input type="text" required value={areaForm.location}
                  onChange={e => setAreaForm({ ...areaForm, location: e.target.value })}
                  className="w-full border rounded p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. MG Road, Level B1" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Capacity</label>
                <input type="number" required min="1" value={areaForm.totalSlots}
                  onChange={e => setAreaForm({ ...areaForm, totalSlots: e.target.value })}
                  className="w-full border rounded p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="100" />
              </div>
              <div className="flex space-x-3 pt-4 border-t">
                <button type="button" onClick={() => setAreaModal({ open: false, editing: null })}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 rounded font-bold hover:bg-gray-200">Cancel</button>
                <button type="submit"
                  className="flex-1 bg-indigo-600 text-white py-2 rounded font-bold hover:bg-indigo-700">
                  {areaModal.editing ? 'Update Area' : 'Save Area'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Add Slot Modal ── */}
      {slotModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">Add New Slot</h2>
              <button onClick={() => setSlotModal({ open: false, areaId: null })}><X size={20} /></button>
            </div>
            <form onSubmit={handleAddSlot} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slot Number</label>
                <input type="text" required value={slotForm.slotNumber}
                  onChange={e => setSlotForm({ ...slotForm, slotNumber: e.target.value })}
                  className="w-full border rounded p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. A1, B3" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Type</label>
                <select value={slotForm.vehicleType}
                  onChange={e => setSlotForm({ ...slotForm, vehicleType: e.target.value })}
                  className="w-full border rounded p-2 focus:ring-2 focus:ring-indigo-500 outline-none">
                  {VEHICLE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rate per Hour (₹)</label>
                <input type="number" required min="1" value={slotForm.ratePerHour}
                  onChange={e => setSlotForm({ ...slotForm, ratePerHour: e.target.value })}
                  className="w-full border rounded p-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. 30" />
              </div>
              <div className="flex space-x-3 pt-4 border-t">
                <button type="button" onClick={() => setSlotModal({ open: false, areaId: null })}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 rounded font-bold hover:bg-gray-200">Cancel</button>
                <button type="submit"
                  className="flex-1 bg-indigo-600 text-white py-2 rounded font-bold hover:bg-indigo-700">Add Slot</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAreas;

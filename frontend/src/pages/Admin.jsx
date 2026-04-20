import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { trainAPI, bookingAPI } from '../services/api';

function Admin() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [trains, setTrains] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [trainStats, setTrainStats] = useState([]);

  // Modal States
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showTrainBookingsModal, setShowTrainBookingsModal] = useState(false);
  
  const [formData, setFormData] = useState({ name: '', number: '', source: '', destination: '', departureTime: '', arrivalTime: '', totalSeats: '', basePrice: '' });
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [selectedTrainBookings, setSelectedTrainBookings] = useState(null);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchAnalytics();
      fetchTrains().then(trainsData => {
        if (trainsData) fetchPerTrainStats(trainsData);
      });
    } else if (activeTab === 'trains') {
      fetchTrains();
    } else if (activeTab === 'allbookings') {
      fetchAllBookings();
    }
  }, [activeTab]);

  const fetchTrains = async () => {
    try {
      const res = await trainAPI.getTrains();
      setTrains(res.data);
      return res.data;
    } catch (e) {
      toast.error('Failed to load trains');
      return null;
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await trainAPI.getAnalytics();
      setAnalytics(res.data);
    } catch (e) {
      toast.error('Failed to load analytics');
    }
  };

  const fetchPerTrainStats = async (trainsData) => {
    try {
      const stats = await Promise.all(trainsData.map(async (t) => {
        try {
          const res = await trainAPI.getTrainBookings(t._id);
          return { train: t, ...res.data };
        } catch {
          return { train: t, bookings: [], stats: {} };
        }
      }));
      setTrainStats(stats);
    } catch (e) {
      toast.error('Failed to sync per-train stats');
    }
  };

  const fetchAllBookings = async () => {
    try {
      const res = await bookingAPI.getAllBookings();
      setAllBookings(res.data);
    } catch (e) {
      toast.error('Failed to fetch all bookings');
    }
  };

  const viewTrainBookings = async (trainId, trainName) => {
    setSelectedTrain({ _id: trainId, name: trainName });
    setShowTrainBookingsModal(true);
    setSelectedTrainBookings(null);
    try {
      const res = await trainAPI.getTrainBookings(trainId);
      setSelectedTrainBookings(res.data);
    } catch (e) {
      toast.error('Failed to load train bookings');
    }
  };

  const handleDeleteTrain = async (id) => {
    if (!window.confirm('Delete this train?')) return;
    try {
      await trainAPI.deleteTrain(id);
      toast.success('Train deleted');
      fetchTrains();
    } catch (e) {
      toast.error('Delete failed');
    }
  };

  const handleFormChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSaveTrain = async (e) => {
    e.preventDefault();
    try {
      if (showEditForm) {
        await trainAPI.updateTrain(selectedTrain._id, formData);
        toast.success('Train updated');
      } else {
        await trainAPI.createTrain(formData);
        toast.success('Train added');
      }
      setShowAddForm(false);
      setShowEditForm(false);
      fetchTrains();
    } catch (e) {
      toast.error('Failed to save train');
    }
  };

  const openEditTrain = (train) => {
    setSelectedTrain(train);
    setFormData({
      name: train.name, number: train.number, source: train.source, destination: train.destination,
      departureTime: new Date(train.departureTime).toISOString().slice(0, 16),
      arrivalTime: new Date(train.arrivalTime).toISOString().slice(0, 16),
      totalSeats: train.totalSeats, basePrice: train.basePrice
    });
    setShowEditForm(true);
  };

  return (
    <div className="admin-layout" style={{ display: 'flex', minHeight: '100vh', paddingTop: '70px', background: '#1e1628', color: '#e2e0e8' }}>
      
      {/* Sidebar */}
      <aside className="p-6 border-r border-[#9b89b340] w-64 bg-[#2a1f3db3] sticky top-[70px] shrink-0" style={{ minHeight: 'calc(100vh - 70px)' }}>
        <div className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">Overview</div>
        <button className={`w-full text-left p-3 mb-2 rounded-lg transition-colors ${activeTab==='dashboard'? 'bg-[#9b89b326] text-white border border-[#9b89b340] font-bold' : 'text-[#c4b8d8] hover:bg-[#9b89b326] border border-transparent'}`} onClick={() => setActiveTab('dashboard')}>📊 Dashboard</button>
        
        <div className="text-xs font-bold tracking-widest text-gray-400 uppercase mt-6 mb-2">Train Management</div>
        <button className={`w-full text-left p-3 mb-2 rounded-lg transition-colors ${activeTab==='trains'? 'bg-[#9b89b326] text-white border border-[#9b89b340] font-bold' : 'text-[#c4b8d8] hover:bg-[#9b89b326] border border-transparent'}`} onClick={() => setActiveTab('trains')}>🚂 Manage Trains</button>
        
        <div className="text-xs font-bold tracking-widest text-gray-400 uppercase mt-6 mb-2">Bookings</div>
        <button className={`w-full text-left p-3 mb-2 rounded-lg transition-colors ${activeTab==='allbookings'? 'bg-[#9b89b326] text-white border border-[#9b89b340] font-bold' : 'text-[#c4b8d8] hover:bg-[#9b89b326] border border-transparent'}`} onClick={() => setActiveTab('allbookings')}>📋 All Bookings</button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        {activeTab === 'dashboard' && (
          <div>
            <h2 className="text-2xl font-extrabold text-[#d4c4e9] mb-6">📊 Overview Dashboard</h2>
            {analytics ? (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                {[
                  { icon: '🚂', val: trains.length, title: 'Total Trains' },
                  { icon: '🎟️', val: analytics.totalBookings, title: 'Total Bookings' },
                  { icon: '✅', val: analytics.confirmedBookings, title: 'Confirmed' },
                  { icon: '❌', val: analytics.cancelledBookings, title: 'Cancelled' },
                  { icon: '💰', val: `₹${analytics.totalRevenue.toLocaleString()}`, title: 'Total Revenue' }
                ].map((s, i) => (
                  <div key={i} className="bg-[#2a1f3d] border border-[#9b89b340] rounded-xl p-6 text-center shadow-lg transition-transform hover:-translate-y-1">
                    <div className="text-3xl mb-2">{s.icon}</div>
                    <div className="text-2xl font-bold text-[#d4c4e9]">{s.val}</div>
                    <div className="text-xs text-gray-400 mt-1">{s.title}</div>
                  </div>
                ))}
              </div>
            ) : <p>Loading analytics...</p>}

            <h2 className="text-xl font-extrabold text-[#d4c4e9] mb-4 mt-8">🚂 Bookings per Train</h2>
            {trainStats.length === 0 ? <p>Loading per-train stats...</p> : (
              trainStats.map((d) => (
                <div key={d.train._id} className="bg-[#2a1f3d] border border-[#9b89b340] rounded-xl p-6 mb-4">
                  <div className="flex justify-between items-center mb-4">
                     <div>
                        <div className="font-bold text-white text-lg">🚂 {d.train.name} <span className="text-sm text-gray-400">({d.train.number})</span></div>
                        <div className="text-sm text-gray-400">{d.train.source} → {d.train.destination}</div>
                     </div>
                     <button className="px-3 py-1 bg-green-500/10 text-green-400 border border-green-400/30 rounded-lg hover:bg-green-500/20 transition-colors" onClick={() => viewTrainBookings(d.train._id, d.train.name)}>View Bookings</button>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                     {[
                        { val: d.stats?.totalBookings || 0, label: 'Total', color: 'text-white' },
                        { val: d.stats?.confirmedBookings || 0, label: 'Confirmed', color: 'text-green-400' },
                        { val: d.stats?.cancelledBookings || 0, label: 'Cancelled', color: 'text-red-400' },
                        { val: `₹${(d.stats?.totalRevenue||0).toLocaleString()}`, label: 'Revenue', color: 'text-[#d4c4e9]' }
                     ].map((s,i) => (
                       <div key={i} className="border border-[#9b89b340] rounded-lg p-3 text-center">
                         <div className={`text-xl font-bold ${s.color}`}>{s.val}</div>
                         <div className="text-xs text-gray-400">{s.label}</div>
                       </div>
                     ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'trains' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-extrabold text-[#d4c4e9]">🚂 Manage Trains</h2>
              <button className="bg-[var(--primary)] text-white px-4 py-2 rounded-lg font-semibold hover:bg-[var(--primary-hover)]" onClick={() => { setFormData({name:'', number:'', source:'', destination:'', departureTime:'', arrivalTime:'', totalSeats:'', basePrice:''}); setShowAddForm(true); }}>＋ Add Train</button>
            </div>
            {trains.map(t => (
              <div key={t._id} className="bg-[#2a1f3d] border border-[#9b89b340] rounded-xl p-6 mb-4 hover:border-[#9b89b380] transition-colors">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <div className="font-bold text-white text-lg">🚂 {t.name}</div>
                        <div className="text-sm text-gray-400 mt-1">#{t.number}</div>
                    </div>
                    <div className="flex gap-2">
                        <button className="px-3 py-1 text-sm font-semibold bg-green-500/10 text-green-400 border border-green-500/30 rounded-lg hover:bg-green-500/20" onClick={() => viewTrainBookings(t._id, t.name)}>📋 Bookings</button>
                        <button className="px-3 py-1 text-sm font-semibold bg-[#9b89b3]/20 text-[#d4c4e9] border border-[#9b89b3]/40 rounded-lg hover:bg-[#9b89b3]/40" onClick={() => openEditTrain(t)}>✏️ Edit</button>
                        <button className="px-3 py-1 text-sm font-semibold bg-red-500/10 text-red-500 border border-red-500/30 rounded-lg hover:bg-red-500/30" onClick={() => handleDeleteTrain(t._id)}>🗑️ Delete</button>
                    </div>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-[#b0a8c0]">
                    <span>📍 {t.source} → {t.destination}</span>
                    <span>🕒 {new Date(t.departureTime).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span>
                    <span>🏁 ₹{t.basePrice} base</span>
                    <span>💺 {t.availableSeats}/{t.totalSeats} avail</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'allbookings' && (
          <div>
            <h2 className="text-2xl font-extrabold text-[#d4c4e9] mb-6">📋 All Bookings</h2>
            <div className="w-full overflow-x-auto rounded-xl border border-[#9b89b340] bg-[#2a1f3d]">
               <table className="w-full text-left border-collapse">
                  <thead className="bg-[#9b89b320]">
                     <tr>
                        <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Train / User</th>
                        <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Passengers</th>
                        <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Amt</th>
                        <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                     </tr>
                  </thead>
                  <tbody>
                     {allBookings.map(b => (
                         <tr key={b._id} className="border-t border-[#9b89b340] hover:bg-[#9b89b30d]">
                            <td className="p-4">
                                <strong className="text-white">{b.train?.name || 'Unknown'}</strong>
                                <div className="text-xs text-gray-400 mt-1">{b.user?.name || ''} ({b.user?.email || ''})</div>
                            </td>
                            <td className="p-4 text-sm text-[#c4b8d8]">
                                {b.passengers.map(p => <div key={p.seatNumber}>{p.name} ({p.seatNumber})</div>)}
                            </td>
                            <td className="p-4 text-[#d4c4e9] font-bold">₹{b.totalAmount}</td>
                            <td className="p-4">
                                <span className={`px-2 py-1 text-xs font-bold rounded-full ${b.status==='Confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-500'}`}>{b.status}</span>
                            </td>
                         </tr>
                     ))}
                  </tbody>
               </table>
            </div>
          </div>
        )}
      </main>

      {/* MODALS */}
      {(showAddForm || showEditForm) && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex justify-center items-center p-4">
            <div className="bg-[#2a1f3d] border border-[#9b89b340] rounded-2xl w-full max-w-lg p-8 shadow-2xl opacity-100 scale-100">
                <h3 className="text-xl font-bold text-[#d4c4e9] mb-6">{showAddForm ? '➕ Add New Train' : '✏️ Edit Train'}</h3>
                <form onSubmit={handleSaveTrain}>
                    <div className="mb-4">
                        <label className="block text-xs font-bold text-[#b0a8c0] mb-1">Train Name</label>
                        <input type="text" name="name" value={formData.name} onChange={handleFormChange} required className="w-full bg-white/5 border border-[#9b89b340] rounded-lg p-2 text-white outline-none focus:border-[#9b89b3]" />
                    </div>
                    <div className="mb-4">
                        <label className="block text-xs font-bold text-[#b0a8c0] mb-1">Train Number</label>
                        <input type="text" name="number" value={formData.number} onChange={handleFormChange} required className="w-full bg-white/5 border border-[#9b89b340] rounded-lg p-2 text-white outline-none focus:border-[#9b89b3]" />
                    </div>
                    <div className="flex gap-4 mb-4">
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-[#b0a8c0] mb-1">Source</label>
                            <input type="text" name="source" value={formData.source} onChange={handleFormChange} required className="w-full bg-white/5 border border-[#9b89b340] rounded-lg p-2 text-white outline-none focus:border-[#9b89b3]" />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-[#b0a8c0] mb-1">Destination</label>
                            <input type="text" name="destination" value={formData.destination} onChange={handleFormChange} required className="w-full bg-white/5 border border-[#9b89b340] rounded-lg p-2 text-white outline-none focus:border-[#9b89b3]" />
                        </div>
                    </div>
                    <div className="flex gap-4 mb-4">
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-[#b0a8c0] mb-1">Departure</label>
                            <input type="datetime-local" name="departureTime" value={formData.departureTime} onChange={handleFormChange} required className="w-full bg-white/5 border border-[#9b89b340] rounded-lg p-2 text-white outline-none focus:border-[#9b89b3] [color-scheme:dark]" />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-[#b0a8c0] mb-1">Arrival</label>
                            <input type="datetime-local" name="arrivalTime" value={formData.arrivalTime} onChange={handleFormChange} required className="w-full bg-white/5 border border-[#9b89b340] rounded-lg p-2 text-white outline-none focus:border-[#9b89b3] [color-scheme:dark]" />
                        </div>
                    </div>
                    <div className="flex gap-4 mb-6">
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-[#b0a8c0] mb-1">Total Seats</label>
                            <input type="number" name="totalSeats" value={formData.totalSeats} onChange={handleFormChange} required min="1" className="w-full bg-white/5 border border-[#9b89b340] rounded-lg p-2 text-white outline-none focus:border-[#9b89b3]" />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-bold text-[#b0a8c0] mb-1">Base Price ₹</label>
                            <input type="number" name="basePrice" value={formData.basePrice} onChange={handleFormChange} required min="1" className="w-full bg-white/5 border border-[#9b89b340] rounded-lg p-2 text-white outline-none focus:border-[#9b89b3]" />
                        </div>
                    </div>
                    <div className="flex gap-4 cursor-pointer">
                        <button type="submit" className="flex-1 bg-[var(--primary)] text-white p-3 rounded-lg font-bold hover:bg-[var(--primary-hover)]">Save</button>
                        <button type="button" className="flex-1 bg-red-500/80 text-white p-3 rounded-lg font-bold hover:bg-red-500" onClick={() => { setShowAddForm(false); setShowEditForm(false); }}>Cancel</button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {showTrainBookingsModal && selectedTrain && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex justify-center items-center p-4">
            <div className="bg-[#2a1f3d] border border-[#9b89b340] rounded-2xl w-full max-w-3xl p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between mb-6">
                    <h3 className="text-xl font-bold text-[#d4c4e9]">📋 {selectedTrain.name} — Bookings</h3>
                    <button className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg" onClick={() => setShowTrainBookingsModal(false)}>✕ Close</button>
                </div>
                {!selectedTrainBookings ? <p>Loading...</p> : (
                    <>
                        <div className="grid grid-cols-4 gap-4 mb-6">
                             <div className="border border-[#9b89b340] rounded-lg p-4 text-center">
                               <div className="text-2xl font-bold text-white">{selectedTrainBookings.stats.totalBookings}</div>
                               <div className="text-xs text-gray-400 mt-1">Total</div>
                             </div>
                             <div className="border border-[#9b89b340] rounded-lg p-4 text-center">
                               <div className="text-2xl font-bold text-green-400">{selectedTrainBookings.stats.confirmedBookings}</div>
                               <div className="text-xs text-gray-400 mt-1">Confirmed</div>
                             </div>
                             <div className="border border-[#9b89b340] rounded-lg p-4 text-center">
                               <div className="text-2xl font-bold text-red-400">{selectedTrainBookings.stats.cancelledBookings}</div>
                               <div className="text-xs text-gray-400 mt-1">Cancelled</div>
                             </div>
                             <div className="border border-[#9b89b340] rounded-lg p-4 text-center">
                               <div className="text-2xl font-bold text-[#d4c4e9]">₹{selectedTrainBookings.stats.totalRevenue.toLocaleString()}</div>
                               <div className="text-xs text-gray-400 mt-1">Revenue</div>
                             </div>
                        </div>
                        <div className="w-full overflow-x-auto rounded-xl border border-[#9b89b340]">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-[#9b89b320]">
                                    <tr>
                                        <th className="p-3 text-xs font-bold text-gray-400 uppercase">Passengers</th>
                                        <th className="p-3 text-xs font-bold text-gray-400 uppercase">Status</th>
                                        <th className="p-3 text-xs font-bold text-gray-400 uppercase">Amt</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedTrainBookings.bookings.length === 0 ? <tr><td colSpan="3" className="p-4 text-center text-gray-400">No bookings</td></tr> : 
                                    selectedTrainBookings.bookings.map(b => (
                                       <tr key={b._id} className="border-t border-[#9b89b340]">
                                            <td className="p-3 text-sm text-[#c4b8d8]">{b.passengers.map(p => p.name).join(', ')}</td>
                                            <td className="p-3"><span className={`px-2 py-1 text-xs font-bold rounded-full ${b.status==='Confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-500'}`}>{b.status}</span></td>
                                            <td className="p-3 text-sm font-bold text-white">₹{b.totalAmount}</td>
                                       </tr> 
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>
        </div>
      )}
    </div>
  );
}

export default Admin;

import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { trainAPI, bookingAPI } from '../services/api';

const multiplierMap = { 'General': 1, '3E': 2, '3A': 2.5, '2A': 3, '1A': 4 };

function Dashboard() {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  
  const [activeTab, setActiveTab] = useState('search'); // 'search' or 'bookings'
  
  // Search State
  const [searchParams, setSearchParams] = useState({
    source: queryParams.get('source') || '',
    destination: queryParams.get('destination') || '',
    date: queryParams.get('date') || ''
  });
  const [trains, setTrains] = useState([]);
  
  // My Bookings State
  const [myBookings, setMyBookings] = useState([]);

  // Booking Modal State
  const [showModal, setShowModal] = useState(false);
  const [step, setStep] = useState(1); // 1: Coaches, 2: Seats, 3: Passengers
  const [selectedTrain, setSelectedTrain] = useState(null);
  const [selectedCoach, setSelectedCoach] = useState(null);
  const [userSelectedSeats, setUserSelectedSeats] = useState([]);
  const [passengers, setPassengers] = useState([]);

  useEffect(() => {
    if (activeTab === 'search') {
      fetchTrains();
    } else {
      fetchMyBookings();
    }
  }, [activeTab]);

  const fetchTrains = async () => {
    try {
      const res = await trainAPI.getTrains(searchParams);
      setTrains(res.data);
    } catch (error) {
      toast.error('Failed to load trains');
    }
  };

  const fetchMyBookings = async () => {
    try {
      const res = await bookingAPI.getUserBookings();
      setMyBookings(res.data);
    } catch (error) {
      toast.error('Failed to load your bookings');
    }
  };

  const handleSearchChange = (e) => setSearchParams({ ...searchParams, [e.target.name]: e.target.value });

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTrains();
  };

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingAPI.cancelBooking(id);
      toast.success('Booking Cancelled');
      fetchMyBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Cancel failed');
    }
  };

  // --- BOOKING FLOW ---
  const startBooking = (train) => {
    setSelectedTrain(train);
    setUserSelectedSeats([]);
    setPassengers([]);
    setStep(1);
    setShowModal(true);
  };

  const openCoach = (coachName, maxSeats) => {
    setSelectedCoach({ name: coachName, maxSeats });
    setStep(2);
  };

  const toggleSeat = (seatNum) => {
    if (userSelectedSeats.includes(seatNum)) {
      setUserSelectedSeats(userSelectedSeats.filter(s => s !== seatNum));
    } else {
      if (userSelectedSeats.length >= 6) {
        toast.warning('You can only select up to 6 seats at once.');
        return;
      }
      setUserSelectedSeats([...userSelectedSeats, seatNum]);
    }
  };

  const continueToPassengers = () => {
    if (userSelectedSeats.length === 0) return toast.warning('Please select at least one seat.');
    setPassengers(userSelectedSeats.map(seat => ({ seatNumber: seat, name: '', age: '' })));
    setStep(3);
  };

  const handlePassengerChange = (index, field, value) => {
    const newPass = [...passengers];
    newPass[index][field] = value;
    setPassengers(newPass);
  };

  const confirmBooking = async () => {
    for (let p of passengers) {
      if (!p.name || !p.age) return toast.warning('Please fill in all passenger details!');
    }

    try {
      await bookingAPI.createBooking({
        trainId: selectedTrain._id,
        passengers: passengers.map(p => ({ ...p, age: parseInt(p.age) }))
      });
      toast.success('Booking Confirmed! Check your email.');
      setShowModal(false);
      fetchTrains();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    }
  };

  const calculateTotal = () => {
    return userSelectedSeats.reduce((sum, seat) => {
      const coach = seat.split('-')[0];
      return sum + Math.round(selectedTrain.basePrice * multiplierMap[coach]);
    }, 0);
  };

  const renderSeatGrid = () => {
    if (!selectedCoach) return null;
    const isGeneral = selectedCoach.name === 'General';
    const berthTypes = isGeneral ? ['W', 'Mid', 'A', 'A', 'W'] : ['L', 'M', 'U', 'SL', 'SU'];
    const seatsHtml = [];

    for (let i = 1; i <= selectedCoach.maxSeats; i++) {
        const berthIdx = (i - 1) % 5;
        const berth = berthTypes[berthIdx];
        const seatNum = `${selectedCoach.name}-${i}${berth}`;
        const isBooked = selectedTrain.bookedSeats.includes(seatNum);
        const isSelected = userSelectedSeats.includes(seatNum);

        let className = `seat berth-${berth}`;
        if (isBooked) className += ' booked-gray opacity-50 cursor-not-allowed';
        else if (isSelected) className += ' selected bg-blue-600 text-white border-blue-700';
        else className += ' available';

        seatsHtml.push(
          <div key={seatNum} className={className} 
               onClick={() => !isBooked && toggleSeat(seatNum)}
               style={isSelected ? {backgroundColor: 'var(--primary)', color: 'white'} : {}}>
             <div>{i}</div>
             <div style={{fontSize: '0.5rem', opacity: 0.8, fontWeight: 700}}>{berth}</div>
          </div>
        );

        if (berthIdx === 2) {
          seatsHtml.push(<div key={`aisle-${i}`} className="seat-aisle"></div>);
        }
    }
    return <div className="seat-grid">{seatsHtml}</div>;
  };

  return (
    <div className="container" style={{ paddingTop: '100px' }}>
      <div className="flex gap-4 mb-8">
        <button className={`btn w-auto ${activeTab === 'search' ? 'bg-[var(--primary)]' : 'bg-gray-400'}`} onClick={() => setActiveTab('search')}>Search Trains</button>
        <button className={`btn w-auto ${activeTab === 'bookings' ? 'bg-[var(--primary)]' : 'bg-gray-400'}`} onClick={() => setActiveTab('bookings')}>My Bookings</button>
      </div>

      {activeTab === 'search' && (
        <>
          <div className="header-actions">
            <h1>Search Trains</h1>
          </div>
          <form className="search-box" onSubmit={handleSearch}>
            <input type="text" name="source" className="form-control" placeholder="Source Station" value={searchParams.source} onChange={handleSearchChange} />
            <input type="text" name="destination" className="form-control" placeholder="Destination Station" value={searchParams.destination} onChange={handleSearchChange} />
            <input type="date" name="date" className="form-control" value={searchParams.date} onChange={handleSearchChange} />
            <button type="submit" className="btn" style={{ width: 'auto' }}>Search</button>
          </form>

          <div className="grid">
            {trains.length === 0 ? <p>No trains found.</p> : trains.map(t => (
              <div key={t._id} className="card train-card">
                  <div className="flex justify-between items-center border-b pb-2 mb-2">
                      <div className="font-bold text-lg">🚂 {t.name} <span className="text-sm text-gray-500">({t.number})</span></div>
                      <div className={`badge ${t.availableSeats > 0 ? 'success' : 'danger'}`}>
                        {t.availableSeats > 0 ? `Available: ${t.availableSeats}` : 'Train Full'}
                      </div>
                  </div>
                  <div>
                      <div className="flex justify-between items-center font-semibold mb-2">
                          <div>{t.source}</div>
                          <div>➡️</div>
                          <div>{t.destination}</div>
                      </div>
                      <div className="text-sm text-gray-600 my-2">
                          🕒 Departs: {new Date(t.departureTime).toLocaleString()}<br/>
                          🏁 Arrives: {new Date(t.arrivalTime).toLocaleString()}
                      </div>
                      <div className="font-bold mt-2" style={{color: 'var(--primary)'}}>Base Fare: ₹{t.basePrice}</div>
                  </div>
                  <button className="btn mt-4" onClick={() => startBooking(t)}>Select Coaches</button>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === 'bookings' && (
        <>
          <h1 className="mb-6">My Bookings</h1>
          <div className="grid">
            {myBookings.length === 0 ? <p>No bookings found.</p> : myBookings.map(b => (
              <div key={b._id} className="card train-card">
                  <div className="flex justify-between border-b pb-2 mb-2">
                      <div className="font-bold">Train: {b.train ? b.train.name : 'N/A'} <span className={`badge ${b.status === 'Confirmed' ? 'success' : 'danger'} ml-2`}>{b.status}</span></div>
                      <div className="font-bold" style={{color: 'var(--primary)'}}>₹{b.totalAmount}</div>
                  </div>
                  <div className="mt-4">
                      <p><strong>Passengers:</strong> {b.passengers.map(p => `${p.name} (${p.seatNumber})`).join(', ')}</p>
                      <p className="text-sm text-gray-500 mt-2">Booked on: {new Date(b.createdAt).toLocaleDateString()}</p>
                      {b.status !== 'Cancelled' && (
                        <button className="btn btn-danger mt-4" style={{width: 'auto'}} onClick={() => handleCancelBooking(b._id)}>Cancel Booking</button>
                      )}
                  </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Booking Modal */}
      {showModal && selectedTrain && (
        <div className="modal active">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <h3>Book Ticket - {selectedTrain.name}</h3>
            <p className="text-sm text-gray-500 mb-4">Total Seats: {selectedTrain.totalSeats} | Available Globally: {selectedTrain.availableSeats}</p>
            
            {step === 1 && (
              <div>
                <h4>Select Coach</h4>
                <div className="train-composition">
                    <div className="locopilot">Engine</div>
                    {['General','3E','3A','2A','1A'].map(coach => (
                      <div key={coach} className="coach-box" onClick={() => openCoach(coach, coach==='General'?100:72)}>
                        {coach}<br/><span>₹{Math.round(selectedTrain.basePrice * multiplierMap[coach])}</span>
                      </div>
                    ))}
                </div>
                <div className="mt-6 text-right">
                    <button className="btn btn-danger w-auto" onClick={() => setShowModal(false)}>Cancel Booking</button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                 <div className="flex justify-between items-center mb-4">
                    <h4>Coach Layout: <span className="font-bold">{selectedCoach?.name}</span></h4>
                    <button className="btn bg-gray-400 w-auto text-sm px-3 py-1" onClick={() => setStep(1)}>Back to Map</button>
                </div>
                <p>Select your seats (<span className="font-bold">{userSelectedSeats.length}</span> selected)</p>
                {renderSeatGrid()}
                <p className="text-sm text-gray-500 mt-4">* You can select up to 6 seats across different coaches.</p>
                <div className="mt-6">
                    <button className="btn" onClick={continueToPassengers}>Continue to Passenger Details</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <div className="flex justify-between items-center mb-4">
                    <h4>Passenger Details</h4>
                    <button className="btn bg-gray-400 w-auto text-sm px-3 py-1" onClick={() => setStep(2)}>Back to Seats</button>
                </div>
                
                <div className="max-h-64 overflow-y-auto pr-2">
                  {passengers.map((p, idx) => (
                    <div key={idx} className="bg-slate-50 p-4 border border-slate-200 rounded-lg mb-4">
                        <div className="flex justify-between mb-2">
                            <strong>Seat: {p.seatNumber}</strong>
                            <span className="font-bold" style={{color: 'var(--accent)'}}>₹{Math.round(selectedTrain.basePrice * multiplierMap[p.seatNumber.split('-')[0]])}</span>
                        </div>
                        <div className="flex gap-4">
                            <input type="text" className="form-control" placeholder="Passenger Name" value={p.name} onChange={e => handlePassengerChange(idx, 'name', e.target.value)} required />
                            <input type="number" className="form-control max-w-[100px]" placeholder="Age" value={p.age} onChange={e => handlePassengerChange(idx, 'age', e.target.value)} min="1" max="120" required />
                        </div>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-100 p-4 rounded-lg mt-6 flex justify-between items-center">
                    <div className="font-bold">Total Amount: <span style={{color: 'var(--primary)', fontSize: '1.25rem'}}>₹{calculateTotal()}</span></div>
                    <button className="btn w-auto" onClick={confirmBooking}>Confirm & Pay</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;

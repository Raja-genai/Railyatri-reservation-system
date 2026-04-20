require('dotenv').config();
const mongoose = require('mongoose');
const Booking = require('./models/Booking');

async function test() {
    await mongoose.connect(process.env.MONGODB_URI);
    const total = await Booking.countDocuments();
    const confirmed = await Booking.countDocuments({ status: 'Confirmed' });
    console.log('Total Bookings:', total);
    console.log('Confirmed Bookings:', confirmed);
    process.exit(0);
}
test();

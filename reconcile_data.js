require('dotenv').config();
const mongoose = require('mongoose');
const Booking = require('./models/Booking');
const Train = require('./models/User'); // Wait, check path
const TrainModel = require('./models/Train');

async function reconcile() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('--- Starting Data Reconcile ---');

        const trains = await TrainModel.find().limit(5);
        if (!trains.length) {
            console.log('No trains found. Please seed the database first.');
            process.exit(1);
        }

        const bookings = await Booking.find();
        console.log(`Found ${bookings.length} total bookings.`);

        let updatedCount = 0;
        for (let i = 0; i < bookings.length; i++) {
            const b = bookings[i];
            
            // 1. Assign to a revolving train from the first 5 to make it look realistic
            const targetTrain = trains[i % trains.length];
            
            // 2. Compute total amount if missing or 0
            let amount = b.totalAmount || 0;
            if (amount === 0 && b.passengers.length > 0) {
                amount = b.passengers.length * (targetTrain.basePrice || 500);
            }

            b.train = targetTrain._id;
            b.totalAmount = amount;
            
            // Ensure status is valid
            if (!['Confirmed', 'Cancelled'].includes(b.status)) {
                b.status = 'Confirmed';
            }

            await b.save();
            updatedCount++;
        }

        console.log(`Successfully updated and distributed ${updatedCount} bookings across ${trains.length} trains.`);
        console.log('--- Reconcile Complete ---');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

reconcile();

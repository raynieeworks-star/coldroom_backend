import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const mongoUri = process.env.MONGO_URI;

export async function runHousekeeping() {
    if (!mongoUri) {
        throw new Error('MONGO_URI is required');
    }

    await mongoose.connect(mongoUri);

    const now = new Date();
    const bookings = mongoose.connection.collection('bookings');

    const expiredPayments = await bookings.updateMany(
        {
            lifecycleStatus: 'pending_payment',
            paymentStatus: 'pending',
            startDate: { $lt: now },
        },
        {
            $set: {
                lifecycleStatus: 'expired',
                updatedAt: now,
            },
        }
    );

    console.log(`Housekeeping complete: expired ${expiredPayments.modifiedCount} booking(s)`);
    return { expiredBookings: expiredPayments.modifiedCount };
}

const currentFile = fileURLToPath(import.meta.url);
const isDirectRun =
    process.argv[1] &&
    path.resolve(process.argv[1]) === path.resolve(currentFile);

if (isDirectRun) {
    runHousekeeping()
        .catch((error) => {
            console.error(`Housekeeping failed: ${error.message}`);
            process.exitCode = 1;
        })
        .finally(async () => {
            await mongoose.disconnect();
        });
}
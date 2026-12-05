// Connects to the configured MongoDB database.

import mongoose from 'mongoose';
import { config } from '../config/config.js';

let connectionPromise;

export async function connectToDatabase() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!connectionPromise) {
        connectionPromise = mongoose
            .connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 })
            .then(() => mongoose.connection)
            .catch(error => {
                throw new Error(
                    'Could not connect to MongoDB. Check MONGO_URI and confirm the database is reachable.',
                    { cause: error },
                );
            })
            .finally(() => {
                connectionPromise = undefined;
            });
    }

    return connectionPromise;
}

export const connectDatabase = connectToDatabase;
// Loads environment variables and exports shared application configuration.
import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const port = Number(process.env.PORT || process.env.port || 5000);
const mongoUri =
    process.env.MONGO_URI ||
    process.env.mongo_uri ||
    (nodeEnv === 'production' ? '' : 'mongodb://127.0.0.1:27017/coldroom');
const configuredJwtSecret = process.env.JWT_SECRET || process.env.jwt_secret;
const jwtSecret =
    configuredJwtSecret ||
    (nodeEnv === 'production' ? '' : 'development-only-change-me');
const corsOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
}

if (nodeEnv === 'production' && !mongoUri) {
    throw new Error('Set MONGO_URI to a MongoDB connection string in production.');
}

if (
    nodeEnv === 'production' &&
    (jwtSecret.length < 32 ||
        jwtSecret === 'development-only-change-me' ||
        jwtSecret.startsWith('replace-with-'))
) {
    throw new Error(
        'Set JWT_SECRET to a unique secret of at least 32 characters in production.',
    );
}

export const config = Object.freeze({
    nodeEnv,
    port,
    mongoUri,
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || process.env.jwt_expires_in || '7d',
    storageConnection:
        process.env.AZURE_STORAGE_CONNECTION_STRING || 'UseDevelopmentStorage=true',
    storageContainer: process.env.AZURE_STORAGE_CONTAINER || 'coldroom',
    paystackSecret: process.env.PAYSTACK_SECRET_KEY || '',
    paystackPublicKey: process.env.PAYSTACK_PUBLIC_KEY || '',
    corsOrigins,
});
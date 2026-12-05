// Limits API request rates and returns a consistent JSON response for all clients.

import { rateLimit } from 'express-rate-limit';

export const appLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler(req, res) {
        const resetTime = req.rateLimit?.resetTime;
        const retryAfterSeconds =
            resetTime instanceof Date
                ? Math.max(0, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
                : undefined;

        return res.status(429).json({
            success: false,
            message: 'Too many requests. Please try again later.',
            code: 'TOO_MANY_REQUESTS',
            ...(retryAfterSeconds === undefined ? {} : { retryAfterSeconds }),
        });
    },
});
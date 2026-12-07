// Verifies bearer tokens and attaches the authenticated user to the request.

import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';

export function authenticate(req, res, next) {
    const header = req.headers.authorization || '';
    const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
    const token = match?.[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required',
            code: 'UNAUTHORIZED',
        });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    } catch (error) {
        if (
            error instanceof jwt.JsonWebTokenError ||
            error instanceof jwt.TokenExpiredError ||
            error instanceof jwt.NotBeforeError
        ) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired token',
                code: 'UNAUTHORIZED',
            });
        }

        return next(error);
    }

    if (!decoded || typeof decoded !== 'object' || Array.isArray(decoded)) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
            code: 'UNAUTHORIZED',
        });
    }

    req.user = decoded;
    return next();
}
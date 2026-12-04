// Verifies bearer tokens and attaches the authenticated user to the request.

import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';

export function authenticate(req, res, next) {
    try {
        const header = req.headers.authorization || '';
        const match = /^Bearer\s+(.+)$/i.exec(header.trim());
        const token = match?.[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required',
                code: 'UNAUTHORIZED',
            });
        }

        const decoded = jwt.verify(token, config.jwtSecret, {algorithms:['HS256']});

        if (!decoded || typeof decoded !== 'object') {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired token',
                code: 'UNAUTHORIZED',
            });
        }

        req.user = decoded;
        return next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
            code: 'UNAUTHORIZED',
        });

        return next(error);
    }
}
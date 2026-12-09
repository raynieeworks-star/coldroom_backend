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
        decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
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

    req.user = { ...decoded, id: decoded.id, role: decoded.role };
    return next();
}
// Restricts access to users with permitted roles.
export function authorize(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. User role not found.',
                code: 'FORBIDDEN',
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to access this resource.',
                code: 'FORBIDDEN',
            });
        }

        return next();
    };
}
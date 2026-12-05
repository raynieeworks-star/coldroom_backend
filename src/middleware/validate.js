import { validationResult } from 'express-validator';
import { respond } from '../utils/respond.js';

export function validate(req, res, next) {
    const result = validationResult(req);
    if (result.isEmpty()) return next();

    const errors = result.array().map((error) => ({
        field: error.path,
        location: error.location,
        message:
            typeof error.msg === 'string'
                ? error.msg
                : error.msg instanceof Error
                  ? error.msg.message
                  : 'Invalid value',
    }));

    return respond(
        res,
        400,
        false,
        'Validation failed',
        { errors },
        'VALIDATION_ERROR',
    );
}

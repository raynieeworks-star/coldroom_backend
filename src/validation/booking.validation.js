import { body, param } from 'express-validator';

const mongoIdParam = () => param('Id').isMongoId().withMessage('invalid id');

// Requires a valid calendar date (e.g. 2026-12-06) and converts it to a date object.
const isoDate = (field) =>
    body(field)
        .isString().withMessage(`${field} is required`).bail()
        .isISO8601({ strict: true }).withMessage(`${field} must be a valid date, e.g 2026-12-06`).bail()
        .toDate();

export const idValidation = [mongoIdParam()];

export const createBookingValidation = [
    body('facilityId')
        .isString().withMessage('facilityId is required').bail()
        .isMongoId().withMessage('invalid facilityId'),

    body('productType')
        .isString().withMessage('productType is required')
        .trim()
        .notEmpty().withMessage('productType is required')
        .isLength({ max: 100 }).withMessage('productType is too long'),

    body('quantityKg')
        .isFloat({ min: 0.01 }).withMessage('quantityKg must be at least 0.01')
        .toFloat(),

    isoDate('startDate').custom((start) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (start < today) throw new Error('startDate cannot be in the past');
        return true;
    }),

    isoDate('endDate').custom((end, { req }) => {
        const start = req.body.startDate;
        if (start && end < new Date(start)) {
            throw new Error('endDate cannot be before startDate');
        }
        return true;
    })
];

export const ratingValidation = [
    body('score')
        .isInt({ min: 1, max: 5 }).withMessage('score must be a whole number from 1 to 5')
        .toInt(),

    body('comment')
        .optional({ values: 'undefined' })
        .isString().withMessage('comment must be text')
        .bail()
        .trim()
        .isLength({ max: 1000 }).withMessage('comment must not exceed 1000 characters')
];

export const checkinValidation = [
    body('agreedQuantityKg')
        .isFloat({ min: 0 }).withMessage('agreedQuantityKg must be at least 0')
        .toFloat(),

    body('discrepancyKg')
        .optional({ values: 'undefined' })
        .isFloat().withMessage('discrepancyKg must be a number')
        .toFloat(),

    body('discrepancyNote')
        .optional({ values: 'undefined' })
        .isString().withMessage('discrepancyNote must be text')
        .bail()
        .trim()
        .isLength({ max: 1000 }).withMessage('discrepancyNote must not exceed 1000 characters')
];

export const acknowledgeValidation = [];

export const extendValidation = [
    isoDate('requestedUntil').custom((requestedUntil) => {
        if (Number.isNaN(requestedUntil.getTime())) {
            throw new Error('requestedUntil must be a valid date');
        }
        return true;
    })
];

export const checkoutValidation = [];

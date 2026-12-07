import { body, param } from 'express-validator';

export const idValidation = [
    param('Id').isMongoId().withMessage('invalid id')
];

export const createPaymentValidation = [
    body('bookingId')
        .isString().withMessage('bookingId is required').bail()
        .isMongoId().withMessage('invalid bookingId'),

    body('amount')
        .optional({ values: 'undefined' })
        .isInt({ min: 1 }).withMessage('amount must be a whole number of kobo')
        .toInt(),

    body('amountKobo')
        .optional({ values: 'undefined' })
        .isInt({ min: 1 }).withMessage('amountKobo must be a whole number of kobo')
        .toInt(),

    body().custom((value) => {
        if (value.amount === undefined && value.amountKobo === undefined) {
            throw new Error('amount or amountKobo is required');
        }
        return true;
    }),

    body('method')
        .isString().withMessage('payment method is required').bail()
        .trim()
        .isIn(['cash', 'bank_transfer', 'test'])
        .withMessage('invalid payment method'),

    body('reference')
        .optional({ values: 'undefined' })
        .isString().withMessage('reference must be text')
        .bail()
        .trim()
        .notEmpty().withMessage('reference cannot be empty')
        .isLength({ max: 200 }).withMessage('reference is too long')
];

export const initiatePaymentValidation = createPaymentValidation;

export const verifyPaymentValidation = [
    body('reference')
        .isString().withMessage('reference is required').bail()
        .trim()
        .notEmpty().withMessage('reference is required')
        .isLength({ max: 200 }).withMessage('reference is too long')
];

export const recordPaymentValidation = [
    body('amount')
        .optional({ values: 'undefined' })
        .isInt({ min: 1 }).withMessage('amount must be a whole number of kobo')
        .toInt(),

    body('amountKobo')
        .optional({ values: 'undefined' })
        .isInt({ min: 1 }).withMessage('amountKobo must be a whole number of kobo')
        .toInt(),

    body().custom((value) => {
        if (value.amount === undefined && value.amountKobo === undefined) {
            throw new Error('amount or amountKobo is required');
        }
        return true;
    }),

    body('method')
        .isString().withMessage('payment method is required').bail()
        .trim()
        .isIn(['cash', 'bank_transfer', 'test'])
        .withMessage('invalid payment method'),

    body('reference')
        .optional({ values: 'undefined' })
        .isString().withMessage('reference must be text')
        .bail()
        .trim()
        .notEmpty().withMessage('reference cannot be empty')
        .isLength({ max: 200 }).withMessage('reference is too long')
];

export const paymentCallbackValidation = verifyPaymentValidation;
import { body, param, query } from 'express-validator';

const facilityIdParam = () =>
    param('Id').isMongoId().withMessage('invalid facilityId');

const textField = (field, maxLength) =>
    body(field)
        .isString().withMessage(`${field} is required`).bail()
        .trim()
        .notEmpty().withMessage(`${field} is required`)
        .isLength({ max: maxLength }).withMessage(`${field} is too long`);

const acceptedProduceValidation = () =>
    body('acceptedProduce')
        .optional({ values: 'undefined' })
        .isArray({ min: 1 }).withMessage('acceptedProduce must be a non-empty array')
        .bail()
        .custom((values) =>
            values.every((value) =>
                typeof value === 'string' &&
                value.trim().length > 0 &&
                value.trim().length <= 100
            )
        ).withMessage('acceptedProduce must contain valid produce names');

const photosValidation = () =>
    body('photos')
        .optional({ values: 'undefined' })
        .isArray().withMessage('photos must be an array')
        .bail()
        .custom((values) =>
            values.every((value) =>
                typeof value === 'string' &&
                value.trim().length > 0 &&
                value.trim().length <= 2048
            )
        ).withMessage('photos must contain valid image URLs');

export const idValidation = [facilityIdParam()];

export const createFacilityValidation = [
    textField('name', 120),
    textField('region', 100),
    textField('address', 255),

    body('capacityKg')
        .isInt({ min: 1 }).withMessage('capacityKg must be at least 1')
        .toInt(),

    body('priceperKgperDay')
        .isInt({ min: 0 }).withMessage('priceperKgperDay must be a whole number of kobo, at least 0')
        .toInt(),

    acceptedProduceValidation(),
    photosValidation(),

    body('isAvailable')
        .optional({ values: 'undefined' })
        .isBoolean().withMessage('isAvailable must be true or false')
        .toBoolean()
];

export const updateFacilityValidation = [
    textField('name', 120).optional({ values: 'undefined' }),
    textField('region', 100).optional({ values: 'undefined' }),
    textField('address', 255).optional({ values: 'undefined' }),

    body('capacityKg')
        .optional({ values: 'undefined' })
        .isInt({ min: 1 }).withMessage('capacityKg must be at least 1')
        .toInt(),

    body('priceperKgperDay')
        .optional({ values: 'undefined' })
        .isInt({ min: 0 }).withMessage('priceperKgperDay must be a whole number of kobo, at least 0')
        .toInt(),

    acceptedProduceValidation(),
    photosValidation(),

    body('isAvailable')
        .optional({ values: 'undefined' })
        .isBoolean().withMessage('isAvailable must be true or false')
        .toBoolean()
];

export const searchFacilityValidation = [
    query('region')
        .optional({ values: 'undefined' })
        .isString().withMessage('region must be text')
        .bail()
        .trim()
        .isLength({ max: 100 }).withMessage('region is too long'),

    query('isAvailable')
        .optional({ values: 'undefined' })
        .isBoolean().withMessage('isAvailable must be true or false')
        .toBoolean()
];
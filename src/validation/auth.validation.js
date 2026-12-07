import { body } from 'express-validator';

const emailRule = () =>
    body('email')
        .isString().withMessage('Email is required').bail()
        .trim()
        .notEmpty().withMessage('Email is required').bail()
        .isEmail().withMessage('Enter a valid email address')
        .normalizeEmail();

export const registerValidation = [
    body('name')
        .isString().withMessage('Name is required').bail()
        .trim()
        .notEmpty().withMessage('Name is required').bail()
        .isLength({ max: 120 }).withMessage('Name must not exceed 120 characters'),
    
    emailRule(),
    body('phone')
        .isString().withMessage('Phone is required').bail()
        .trim()
        .customSanitizer((value) => value.replace(/[\s-]/g, ''))
        .matches(/^\+?\d{7,15}$/).withMessage('Enter a valid phone number'),

    body('password')
        .isString().withMessage('Password is required').bail()
        .isLength({ min: 8, max: 72 }).withMessage('Password must be 8 to 72 characters').bail()
        .matches(/[A-Za-z]/).withMessage('Password must contain a letter').bail()
        .matches(/[0-9]/).withMessage('Password must contain a number'),

    body('role')
        .isString().withMessage('Role is required').bail()
        .isIn(['farmer', 'trader', 'operator', 'attendant'])
        .withMessage('invalid role'),

    body('region')
        .isString().withMessage('Region is required').bail()
        .trim()
        .notEmpty().withMessage('Region is required').bail()
        .isLength({ max: 100 }).withMessage('Region is too long'),

];

export const verifyValidation = [
    emailRule(),
    body('code')
        .isString().withMessage('code must be text').bail()
        .trim()
        .matches(/^\d{6}$/).withMessage('code must be six digits'),
];

export const loginValidation = [
    emailRule(),
    body('password')
        .isString().withMessage('Password is required').bail()
        .notEmpty().withMessage('Password is required').bail()
        .isLength({ max: 72 }).withMessage('invalid credentials'),
];

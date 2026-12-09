// Generates unique, prefixed references for bookings and related records.
import crypto from 'node:crypto';

const DEFAULT_PREFIX = 'IV';
const PREFIX_PATTERN = /^[A-Z][A-Z0-9_-]*$/;

export function makeReference(prefix = DEFAULT_PREFIX) {
    if (typeof prefix !== 'string') {
        throw new TypeError('Reference prefix must be a string');
    }

    const normalizedPrefix = prefix.trim().toUpperCase();
    if (!PREFIX_PATTERN.test(normalizedPrefix)) {
        throw new TypeError('Reference prefix must start with a letter and contain only letters, numbers, "_" or "-"');
    }

    const randomPart = crypto.randomBytes(10).toString('hex').toUpperCase();
    return `${normalizedPrefix}_${randomPart}`;
}



export const makereference = makeReference;

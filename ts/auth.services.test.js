import { describe, expect, test } from '@jest/globals';
import * as authService from '../src/services/auth.service.js';

describe('authentication service contract', () => {
    test('exposes registration, email verification, and login operations', () => {
        expect(typeof authService.registerUser).toBe('function');
        expect(typeof authService.verifyEmail).toBe('function');
        expect(typeof authService.loginUser).toBe('function');
    });
});
import { describe, expect, test } from '@jest/globals';
import * as emailService from '../src/services/email.service.js';

describe('email service contract', () => {
    test('exposes a verification email operation', () => {
        expect(typeof emailService.sendVerificationEmail).toBe('function');
    });
});
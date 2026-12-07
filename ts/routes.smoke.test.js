import { describe, expect, test } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('API route smoke tests', () => {
    test.each([
        '/api/auth',
        '/api/facilities',
        '/api/bookings',
        '/api/storage',
        '/api/payments',
        '/api/notifications',
    ])('%s is handled without an internal server error', async (route) => {
        const response = await request(createApp()).get(route);

        expect(response.status).toBeLessThan(500);
    });
});
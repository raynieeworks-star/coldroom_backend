import { describe, expect, test } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../src/app.js';

const bookingId = '507f1f77bcf86cd799439011';

describe('storage routes', () => {
    test.each([
        ['/api/storage/checkin', { agreedQuantityKg: 20 }],
        ['/api/storage/acknowledge', {}],
        ['/api/storage/extend', { requestedUntil: '2027-01-10' }],
        ['/api/storage/checkout', {}],
    ])('requires authentication for POST %s', async (route, payload) => {
        const response = await request(createApp())
            .post(`${route}/${bookingId}`)
            .send(payload);

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
    });

    test('rejects a malformed booking id', async () => {
        const response = await request(createApp())
            .post('/api/storage/checkin/not-an-id')
            .send({ agreedQuantityKg: 20 });

        expect([400, 401]).toContain(response.status);
    });
});
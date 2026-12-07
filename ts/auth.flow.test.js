import { describe, expect, test } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('authentication HTTP flow', () => {
    test('rejects registration with missing required fields', async () => {
        const response = await request(createApp())
            .post('/api/auth/register')
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test('rejects verification with an invalid code', async () => {
        const response = await request(createApp())
            .post('/api/auth/verify')
            .send({ email: 'user@example.com', code: 'abc' });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test('rejects login when credentials are missing', async () => {
        const response = await request(createApp())
            .post('/api/auth/login')
            .send({});

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
    });
});
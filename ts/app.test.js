import { describe, expect, test } from '@jest/globals';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('application factory', () => {
    test('creates an Express application', () => {
        const app = createApp();

        expect(typeof app).toBe('function');
        expect(app).toHaveProperty('listen');
        expect(app).toHaveProperty('handle');
    });

    test('returns a not-found response for an unknown API route', async () => {
        const response = await request(createApp()).get('/api/not-a-real-route');

        expect(response.status).toBe(404);
    });
});
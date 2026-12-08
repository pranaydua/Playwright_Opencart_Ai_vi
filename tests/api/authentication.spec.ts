import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';

dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;

/** Authentication API tests @master @sanity @api */
test.describe('Authentication API Tests', () => {
    test('Successful login returns a non-empty token @master @sanity @api', async ({ request }) => {
        await test.step('POST valid credentials', async () => {
            const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
                data: {
                    username: process.env.USERNAME,
                    password: process.env.PASSWORD,
                },
            });

            expect(response.status(), 'Login status should be 201').toBe(201);
            const body = await response.json();
            expect(typeof body.token).toBe('string');
            expect(body.token.length).toBeGreaterThan(0);
        });
    });

    test('Invalid login returns the authentication error @master @sanity @api', async ({ request }) => {
        await test.step('POST invalid credentials', async () => {
            const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
                data: {
                    username: 'invalid-user',
                    password: 'invalid-password',
                },
            });

            expect(response.status(), 'Invalid login status should be 401').toBe(401);
            const body = await response.text();
            expect(body).toBe('username or password is incorrect');
        });
    });
});

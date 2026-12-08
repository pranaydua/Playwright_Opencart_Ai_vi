import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const USER_ID = Number(process.env.USER_ID || 1);
const LIMIT = Number(process.env.LIMIT || 3);

interface User {
    id: number;
    email: string;
    username: string;
}

/** User API tests @master @sanity @regression @api */
test.describe('Users API Tests', () => {
    test('GET all users @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);
        expect(response.status()).toBe(200);
        const users = await response.json() as User[];
        expect(Array.isArray(users)).toBeTruthy();
        expect(users.length).toBeGreaterThan(0);
    });

    test('GET user by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const user = await response.json() as User;
        expect(user.id).toBe(USER_ID);
        expect(typeof user.email).toBe('string');
    });

    test('GET users with limit @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const users = await response.json() as User[];
        expect(Array.isArray(users)).toBeTruthy();
        expect(users).toHaveLength(LIMIT);
    });

    test('GET users sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const users = await response.json() as User[];
        const ids = users.map(user => user.id);
        expect(ids).toEqual([...ids].sort((a, b) => a - b));
    });

    test('GET users sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const users = await response.json() as User[];
        const ids = users.map(user => user.id);
        expect(ids).toEqual([...ids].sort((a, b) => b - a));
    });

    test('POST create user @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUserPayload();
        const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });
        expect(response.status()).toBe(201);
        const created = await response.json();
        expect(created.id).toBeTruthy();
        expect(typeof created.id).toBe('number');
    });

    test('PUT update user @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUserUpdatePayload();
        const route = Routes.UPDATE_USER.replace('{id}', String(USER_ID));
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });
        expect(response.status()).toBe(200);
        const updated = await response.json();
        expect(updated.username).toBe(payload.username);
        expect(updated.email).toBe(payload.email);
    });

    test('DELETE user @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_USER.replace('{id}', String(USER_ID));
        const response = await request.delete(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        expect(await response.json()).toBeTruthy();
    });

    test('GET user response matches JSON schema @master @regression @api', async ({ request }) => {
        const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const body = await response.json();
        const schema = DataProvider.readJson('api/schemas/user_api_schema.json');
        const ajv = new Ajv({ allErrors: true });
        const validate = ajv.compile(schema);
        expect(validate(body), JSON.stringify(validate.errors)).toBeTruthy();
    });

    test.describe.serial('User CRUD workflow @master @regression @api', () => {
        test('create, update, and delete the same user', async ({ request }) => {
            const createdPayload = RandomDataUtil.generateUserPayload();
            const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: createdPayload });
            expect(createResponse.status()).toBe(201);
            const created = await createResponse.json();
            const userId = created.id;
            expect(userId).toBeTruthy();

            const updatedPayload = RandomDataUtil.generateUserUpdatePayload();
            const updateRoute = Routes.UPDATE_USER.replace('{id}', String(userId));
            const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatedPayload });
            expect(updateResponse.status()).toBe(200);
            const updated = await updateResponse.json();
            expect(updated.username).toBe(updatedPayload.username);
            expect(updated.email).toBe(updatedPayload.email);

            const deleteRoute = Routes.DELETE_USER.replace('{id}', String(userId));
            const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
            expect(deleteResponse.status()).toBe(200);
        });
    });
});

import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const CART_ID = Number(process.env.CART_ID || 1);
const USER_ID = Number(process.env.USER_ID || 1);
const LIMIT = Number(process.env.LIMIT || 3);
const START_DATE = process.env.START_DATE || '2019-12-10';
const END_DATE = process.env.END_DATE || '2020-10-10';

interface Cart {
    id: number;
    userId: number;
    date: string;
    products: Array<{ productId: number; quantity: number }>;
}

/** Cart API tests @master @sanity @regression @api */
test.describe('Carts API Tests', () => {
    test('GET all carts @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);
        expect(response.status()).toBe(200);
        const carts = await response.json() as Cart[];
        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts.length).toBeGreaterThan(0);
    });

    test('GET cart by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const cart = await response.json() as Cart;
        expect(cart.id).toBe(CART_ID);
    });

    test('GET carts by date range @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CARTS_BY_DATE_RANGE
            .replace('{startdate}', START_DATE)
            .replace('{enddate}', END_DATE);
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const carts = await response.json() as Cart[];
        expect(Array.isArray(carts)).toBeTruthy();
        carts.forEach(cart => {
            const date = new Date(cart.date);
            expect(date >= new Date(START_DATE)).toBeTruthy();
            expect(date <= new Date(END_DATE)).toBeTruthy();
        });
    });

    test('GET carts for a specific user @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_USER_CART.replace('{userId}', String(USER_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const carts = await response.json() as Cart[];
        expect(Array.isArray(carts)).toBeTruthy();
        carts.forEach(cart => expect(cart.userId).toBe(USER_ID));
    });

    test('GET carts with limit @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const carts = await response.json() as Cart[];
        expect(Array.isArray(carts)).toBeTruthy();
        expect(carts).toHaveLength(LIMIT);
    });

    test('GET carts sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const carts = await response.json() as Cart[];
        const ids = carts.map(cart => cart.id);
        expect(ids).toEqual([...ids].sort((a, b) => a - b));
    });

    test('GET carts sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CARTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const carts = await response.json() as Cart[];
        const ids = carts.map(cart => cart.id);
        expect(ids).toEqual([...ids].sort((a, b) => b - a));
    });

    test('POST create cart @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateCartPayload(USER_ID);
        const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });
        expect(response.status()).toBe(201);
        const created = await response.json();
        expect(created.id).toBeTruthy();
        expect(created.userId).toBe(payload.userId);
        expect(created.products).toEqual(payload.products);
    });

    test('PUT update cart quantity @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
        payload.products[0].quantity = 7;
        const route = Routes.UPDATE_CART.replace('{id}', String(CART_ID));
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });
        expect(response.status()).toBe(200);
        const updated = await response.json();
        expect(updated.id).toBe(CART_ID);
        expect(updated.userId).toBe(payload.userId);
        expect(updated.products[0].quantity).toBe(7);
    });

    test('DELETE cart @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_CART.replace('{id}', String(CART_ID));
        const response = await request.delete(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        expect(await response.json()).toBeTruthy();
    });

    test('GET cart response matches JSON schema @master @regression @api', async ({ request }) => {
        const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const body = await response.json();
        const schema = DataProvider.readJson('api/schemas/cart_api_schema.json');
        const ajv = new Ajv({ allErrors: true });
        const validate = ajv.compile(schema);
        expect(validate(body), JSON.stringify(validate.errors)).toBeTruthy();
    });

    test.describe.serial('Cart CRUD workflow @master @regression @api', () => {
        test('create, update, and delete the same cart', async ({ request }) => {
            const createdPayload = RandomDataUtil.generateCartPayload(USER_ID);
            const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: createdPayload });
            expect(createResponse.status()).toBe(201);
            const created = await createResponse.json();
            const cartId = created.id;
            expect(cartId).toBeTruthy();
            expect(created.userId).toBe(createdPayload.userId);
            expect(created.products).toEqual(createdPayload.products);

            const updatedPayload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
            updatedPayload.products[0].quantity = 9;
            const updateRoute = Routes.UPDATE_CART.replace('{id}', String(cartId));
            const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatedPayload });
            expect(updateResponse.status()).toBe(200);
            const updated = await updateResponse.json();
            expect(updated.id).toBe(cartId);
            expect(updated.products[0].quantity).toBe(9);

            const deleteRoute = Routes.DELETE_CART.replace('{id}', String(cartId));
            const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
            expect(deleteResponse.status()).toBe(200);
        });
    });
});

import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { DataProvider } from '../../utils/DataReader';

dotenv.config();

const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
const PRODUCT_ID = Number(process.env.PRODUCT_ID || 1);
const LIMIT = Number(process.env.LIMIT || 3);

interface Product {
    id: number;
    title: string;
    price: number;
    description: string;
    category: string;
    image: string;
}

function assertProductStructure(product: Product, message = 'Product structure') {
    expect(product.id, `${message}: id`).toBeTruthy();
    expect(typeof product.title, `${message}: title`).toBe('string');
    expect(typeof product.price, `${message}: price`).toBe('number');
    expect(typeof product.category, `${message}: category`).toBe('string');
    expect(typeof product.image, `${message}: image`).toBe('string');
}

/** Product API tests @master @sanity @regression @api */
test.describe('Products API Tests', () => {
    test('GET all products @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);
        expect(response.status()).toBe(200);
        const products = await response.json() as Product[];
        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length).toBeGreaterThan(0);
        assertProductStructure(products[0]);
    });

    test('GET product by ID @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const product = await response.json() as Product;
        expect(product.id).toBe(PRODUCT_ID);
        assertProductStructure(product);
    });

    test('GET products with limit @master @sanity @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const products = await response.json() as Product[];
        expect(Array.isArray(products)).toBeTruthy();
        expect(products).toHaveLength(LIMIT);
    });

    test('GET products sorted ascending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const products = await response.json() as Product[];
        const ids = products.map(product => product.id);
        expect(ids).toEqual([...ids].sort((a, b) => a - b));
    });

    test('GET products sorted descending @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const products = await response.json() as Product[];
        const ids = products.map(product => product.id);
        expect(ids).toEqual([...ids].sort((a, b) => b - a));
    });

    test('GET all product categories @master @sanity @api', async ({ request }) => {
        const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);
        expect(response.status()).toBe(200);
        const categories = await response.json() as string[];
        expect(Array.isArray(categories)).toBeTruthy();
        expect(categories.length).toBeGreaterThan(0);
    });

    test('GET products by category @master @sanity @api', async ({ request }) => {
        const category = 'electronics';
        const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace('{category}', category);
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const products = await response.json() as Product[];
        expect(Array.isArray(products)).toBeTruthy();
        expect(products.length).toBeGreaterThan(0);
        products.forEach(product => expect(product.category).toBe(category));
    });

    test('POST create product @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateProductPayload();
        const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });
        expect(response.status()).toBe(201);
        const created = await response.json();
        expect(created.id).toBeTruthy();
        expect(created.title).toBe(payload.title);
        expect(created.price).toBe(payload.price);
        expect(created.category).toBe(payload.category);
    });

    test('PUT update product @master @regression @api', async ({ request }) => {
        const payload = RandomDataUtil.generateUpdatedProductPayload();
        const route = Routes.UPDATE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const response = await request.put(`${BASE_URL}${route}`, { data: payload });
        expect(response.status()).toBe(200);
        const updated = await response.json();
        expect(updated.id).toBe(PRODUCT_ID);
        expect(updated.title).toBe(payload.title);
        expect(updated.price).toBe(payload.price);
        expect(updated.category).toBe(payload.category);
    });

    test('DELETE product @master @regression @api', async ({ request }) => {
        const route = Routes.DELETE_PRODUCT.replace('{id}', String(PRODUCT_ID));
        const response = await request.delete(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const deleted = await response.json();
        expect(deleted).toBeTruthy();
    });

    test('GET product response matches JSON schema @master @regression @api', async ({ request }) => {
        const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
        const response = await request.get(`${BASE_URL}${route}`);
        expect(response.status()).toBe(200);
        const body = await response.json();
        const schema = DataProvider.readJson('api/schemas/product_api_schema.json');
        const ajv = new Ajv({ allErrors: true });
        const validate = ajv.compile(schema);
        expect(validate(body), JSON.stringify(validate.errors)).toBeTruthy();
    });

    test.describe.serial('Product CRUD workflow @master @regression @api', () => {
        test('create, update, and delete the same product', async ({ request }) => {
            const createdPayload = RandomDataUtil.generateProductPayload();
            const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: createdPayload });
            expect(createResponse.status()).toBe(201);
            const created = await createResponse.json();
            const productId = created.id;
            expect(productId).toBeTruthy();

            const updatedPayload = RandomDataUtil.generateUpdatedProductPayload();
            const updateRoute = Routes.UPDATE_PRODUCT.replace('{id}', String(productId));
            const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, { data: updatedPayload });
            expect(updateResponse.status()).toBe(200);
            const updated = await updateResponse.json();
            expect(updated.id).toBe(productId);
            expect(updated.title).toBe(updatedPayload.title);

            const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(productId));
            const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
            expect(deleteResponse.status()).toBe(200);
        });
    });
});

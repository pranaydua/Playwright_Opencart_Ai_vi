import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { executeQuery } from '../../utils/dbClient';

interface CustomerRow {
    customer_id: number;
    firstname: string;
    lastname: string;
    email: string;
    status: number;
    date_added: Date | string;
}

/**
 * Test Case: Validate a newly registered OpenCart customer through frontend, admin, and MySQL.
 * Tags: @master @sanity @end-to-end @db
 */
test('New customer is consistent across frontend, admin, and MySQL @master @sanity @end-to-end @db', async ({
    homePage,
    registerPage,
    accountPage,
    adminLoginPage,
    adminCustomerPage,
}) => {
    const timestamp = Date.now();
    const customer = {
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email: `e2e${timestamp}@example.com`,
        telephone: '1234567890',
        password: 'Test@123',
    };

    await test.step('1) Register a unique customer through the storefront', async () => {
        await homePage.openRegister();
        expect(await registerPage.isDisplayed()).toBeTruthy();
        await registerPage.register(
            customer.firstName,
            customer.lastName,
            customer.email,
            customer.telephone,
            customer.password,
        );
        expect(await accountPage.isCreated(), 'Frontend account-created confirmation should be displayed').toBeTruthy();
    });

    await test.step('2) Find and validate the customer in the OpenCart admin portal', async () => {
        await adminLoginPage.open(`${process.env.WEB_APP_URL || 'http://localhost/opencart/upload/'}admin/index.php`);
        await adminLoginPage.login(
            process.env.ADMIN_USERNAME || 'admin',
            process.env.ADMIN_PASSWORD || 'admin',
        );
        const token = await adminLoginPage.getUserToken();

        await adminCustomerPage.open(token);
        await adminCustomerPage.filterByEmail(customer.email);
        expect(await adminCustomerPage.isCustomerVisible(customer.email), `Admin customer ${customer.email} should be visible`).toBeTruthy();

        await adminCustomerPage.openCustomerDetails(customer.email);
        expect(
            await adminCustomerPage.verifyDetails(customer.firstName, customer.lastName, customer.email),
            'Admin customer names, email, and enabled status should match the registered customer',
        ).toBeTruthy();
    });

    await test.step('3) Validate exactly one matching customer in MySQL', async () => {
        const [rows] = await executeQuery(
            'SELECT customer_id, firstname, lastname, email, status, date_added FROM oc_customer WHERE email = ?',
            [customer.email],
        );
        const customers = rows as CustomerRow[];

        expect(customers, `Exactly one MySQL row should match ${customer.email}`).toHaveLength(1);
        const dbCustomer = customers[0];
        expect(dbCustomer.firstname, 'MySQL firstname should match frontend registration').toBe(customer.firstName);
        expect(dbCustomer.lastname, 'MySQL lastname should match frontend registration').toBe(customer.lastName);
        expect(dbCustomer.email, 'MySQL email should match frontend registration').toBe(customer.email);
        expect(Number(dbCustomer.status), 'MySQL customer status should be enabled').toBe(1);
        expect(dbCustomer.date_added, 'MySQL date_added should exist').toBeTruthy();
    });

    console.log('✅ ✔️ Frontend, Admin, and MySQL customer validation completed successfully!');
});

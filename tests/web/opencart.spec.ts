import path from 'path';
import { test, expect } from '../../fixtures/pageFixtures';
import { RandomDataUtil } from '../../utils/dataGenerator';
import { Helper } from '../../utils/helper';
import { DataProvider } from '../../utils/DataReader';

interface LoginDataRow {
    testName: string;
    email: string;
    password: string;
    expected: 'success' | 'failure';
}

/**
 * Test Case: OpenCart web registration, authentication, search, cart, and shopping journeys.
 * Tags: @master @sanity @regression @datadriven @end-to-end @web
 */
test('Customer registration succeeds @master @sanity @regression @web', async ({ homePage, registerPage, accountPage }) => {
    await test.step('1) Open registration page through account navigation', async () => {
        await homePage.openMyAccount();
        await homePage.openRegister();
        expect(await registerPage.isDisplayed()).toBeTruthy();
    });

    await test.step('2) Submit unique customer details', async () => {
        const timestamp = Date.now();
        const firstName = RandomDataUtil.getFirstName();
        const lastName = RandomDataUtil.getLastName();
        const email = `qa${timestamp}@example.com`;
        await registerPage.register(firstName, lastName, email, '1234567890', 'Test@123');
    });

    await test.step('3) Verify registration confirmation', async () => {
        expect(await accountPage.isCreated()).toBeTruthy();
    });

    console.log('✅ ✔️ Customer registration completed successfully!');
});

test('Valid customer login succeeds @master @sanity @regression @web', async ({ homePage, registerPage, loginPage, accountPage }) => {
    await test.step('1) Prepare configured valid customer', async () => {
        const { email, password } = Helper.getLoginDetails();
        await homePage.openRegister();
        await registerPage.register('Pavan', 'Customer', email, '1234567890', password);
        await homePage.openLogout();
    });

    await test.step('2) Open login page and submit configured valid credentials', async () => {
        await homePage.openLogin();
        const { email, password } = Helper.getLoginDetails();
        expect(await loginPage.isDisplayed()).toBeTruthy();
        await loginPage.login(email, password);
    });

    await test.step('3) Verify My Account dashboard', async () => {
        expect(await accountPage.isDisplayed()).toBeTruthy();
    });

    console.log('✅ ✔️ Valid login completed successfully!');
});

test('Invalid customer login fails with warning @master @sanity @regression @web', async ({ homePage, loginPage }) => {
    await test.step('1) Open login page', async () => {
        await homePage.openLogin();
        expect(await loginPage.isDisplayed()).toBeTruthy();
    });

    await test.step('2) Submit invalid credentials', async () => {
        await loginPage.login(`invalid.${Date.now()}@example.com`, 'Invalid@123');
    });

    await test.step('3) Verify authentication warning', async () => {
        await expect(await loginPage.getWarningText()).toContain('Warning: No match for E-Mail Address and/or Password.');
    });

    console.log('✅ ✔️ Invalid login rejected with expected warning!');
});

test('Customer logout succeeds @master @sanity @regression @web', async ({ homePage, registerPage, loginPage, accountPage, logoutPage }) => {
    const timestamp = Date.now();
    const email = `logout${timestamp}@example.com`;
    const password = 'Test@123';

    await test.step('1) Register and login with a unique valid customer', async () => {
        await homePage.openRegister();
        await registerPage.register('Logout', 'Customer', email, '1234567890', password);
        expect(await accountPage.isCreated()).toBeTruthy();
        await homePage.openLogout();
        await homePage.openLogin();
        await loginPage.login(email, password);
        expect(await accountPage.isDisplayed()).toBeTruthy();
    });

    await test.step('2) Logout from My Account', async () => {
        await accountPage.logout();
        expect(await logoutPage.isDisplayed()).toBeTruthy();
    });

    await test.step('3) Continue and verify returned to the homepage', async () => {
        await logoutPage.continue();
        expect(await homePage.isSearchVisible()).toBeTruthy();
    });

    console.log('✅ ✔️ Customer logout completed successfully!');
});

test('Product search returns expected product @master @sanity @regression @web', async ({ homePage, searchPage }) => {
    await test.step('1) Search for a known product', async () => {
        await homePage.search('MacBook');
    });

    await test.step('2) Verify search results and product name', async () => {
        expect(await searchPage.isDisplayed('MacBook')).toBeTruthy();
        expect(await searchPage.hasProduct('MacBook')).toBeTruthy();
    });

    console.log('✅ ✔️ Product search returned the expected product!');
});

test('Product is added to cart with requested quantity @master @sanity @regression @web', async ({ homePage, searchPage, productPage, cartPage }) => {
    await test.step('1) Search and open the MacBook product', async () => {
        await homePage.search('MacBook');
        expect(await searchPage.hasProduct('MacBook')).toBeTruthy();
        await searchPage.openProduct('MacBook');
    });

    await test.step('2) Verify product details and add quantity 2', async () => {
        expect(await productPage.isDisplayed('MacBook')).toBeTruthy();
        await productPage.addToCart('2');
        expect(await productPage.isSuccessDisplayed('MacBook')).toBeTruthy();
    });

    await test.step('3) Open cart and verify product and quantity', async () => {
        await productPage.openCart();
        expect(await cartPage.isDisplayed()).toBeTruthy();
        expect(await cartPage.hasProductWithQuantity('MacBook', '2')).toBeTruthy();
    });

    console.log('✅ ✔️ Product and quantity verified in the shopping cart!');
});

test('Complete customer shopping journey succeeds @master @sanity @regression @end-to-end @web', async ({ homePage, registerPage, loginPage, accountPage, searchPage, productPage, cartPage }) => {
    const timestamp = Date.now();
    const email = `journey${timestamp}@example.com`;
    const password = 'Test@123';

    await test.step('1) Register a new customer', async () => {
        await homePage.openRegister();
        await registerPage.register('Journey', 'Customer', email, '1234567890', password);
        expect(await accountPage.isCreated()).toBeTruthy();
    });

    await test.step('2) Logout and re-login', async () => {
        await homePage.openLogout();
        await homePage.openLogin();
        await loginPage.login(email, password);
        expect(await accountPage.isDisplayed()).toBeTruthy();
    });

    await test.step('3) Search and open the product', async () => {
        await homePage.search('MacBook');
        expect(await searchPage.hasProduct('MacBook')).toBeTruthy();
        await searchPage.openProduct('MacBook');
        expect(await productPage.isDisplayed('MacBook')).toBeTruthy();
    });

    await test.step('4) Add product to cart', async () => {
        await productPage.addToCart('2');
        expect(await productPage.isSuccessDisplayed('MacBook')).toBeTruthy();
    });

    await test.step('5) Verify cart product, quantity, price, and total', async () => {
        await productPage.openCart();
        expect(await cartPage.hasProductWithQuantity('MacBook', '2')).toBeTruthy();
        const cartText = await cartPage.getText();
        expect(cartText).toContain('$602.00');
        expect(cartText).toContain('$1,204.00');
        expect(cartText).toContain('Total:');
    });

    console.log('✅ ✔️ Complete customer shopping journey completed successfully!');
});

const loginDataPath = path.resolve('testdata/opencart_logindata.json');
const loginRows = DataProvider.readJson(loginDataPath) as LoginDataRow[];

for (const [index, row] of loginRows.entries()) {
    test(`Row ${index + 1}: ${row.testName} - external data login @master @sanity @datadriven @web`, async ({ homePage, registerPage, loginPage, accountPage }) => {
        if (row.expected === 'success') {
            await test.step('Prepare external success customer', async () => {
                await homePage.openRegister();
                await registerPage.register('Data', 'Customer', row.email, '1234567890', row.password);
                await homePage.openLogout();
            });
        }

        await test.step(`1) Open login page and submit ${row.testName}`, async () => {
            await homePage.openLogin();
            expect(await loginPage.isDisplayed()).toBeTruthy();
            const email = row.email && row.email.trim() ? row.email : '';
            const password = row.password && row.password.trim() ? row.password : '';
            await loginPage.login(email, password);
        });

        await test.step('2) Validate expected login result', async () => {
            if (row.expected === 'success') {
                expect(await accountPage.isDisplayed()).toBeTruthy();
            } else {
                expect(await loginPage.getWarningText()).toContain('Warning:');
            }
        });
    });
}

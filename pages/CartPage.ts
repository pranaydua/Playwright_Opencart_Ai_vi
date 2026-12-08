import { Locator, Page } from '@playwright/test';

export class CartPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly cartTable: Locator;

    constructor(page: Page) {
        this.page = page;
        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: /Shopping Cart/ });
        this.cartTable = page.locator('#content form table, #content table').first();
    }

    /** Verify that the cart page is displayed. */
    async isDisplayed(): Promise<boolean> {
        await this.heading.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return this.heading.isVisible();
    }

    /** Verify that a product and quantity are in the cart. */
    async hasProductWithQuantity(productName: string, quantity: string): Promise<boolean> {
        const row = this.cartTable.locator('tbody tr').filter({ hasText: productName });
        const quantityInput = row.locator('input[name^="quantity"]');
        await row.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return (await row.isVisible()) && (await quantityInput.inputValue()) === quantity;
    }

    /** Get the cart table text for price and total assertions. */
    async getText(): Promise<string> {
        return this.page.locator('#content').innerText();
    }
}

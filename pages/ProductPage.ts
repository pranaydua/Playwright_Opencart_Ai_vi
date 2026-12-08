import { Locator, Page } from '@playwright/test';

export class ProductPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly quantityInput: Locator;
    private readonly addToCartButton: Locator;
    private readonly successAlert: Locator;

    constructor(page: Page) {
        this.page = page;
        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { level: 1 });
        this.quantityInput = page.locator('#input-quantity');
        this.addToCartButton = page.locator('#button-cart');
        this.successAlert = page.locator('body .alert-success');
    }

    /** Verify that the product details page is displayed. */
    async isDisplayed(productName: string): Promise<boolean> {
        const title = this.heading.getByText(productName, { exact: true });
        await title.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return title.isVisible();
    }

    /** Set quantity and add the product to cart. */
    async addToCart(quantity: string): Promise<void> {
        await this.quantityInput.fill(quantity);
        await this.addToCartButton.click();
        await this.successAlert.waitFor({ state: 'visible' });
    }

    /** Verify product-added confirmation. */
    async isSuccessDisplayed(productName: string): Promise<boolean> {
        const confirmation = this.successAlert.getByText(productName, { exact: true });
        await confirmation.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return confirmation.isVisible();
    }

    /** Open the shopping cart. */
    async openCart(): Promise<void> {
        await this.page.getByRole('link', { name: 'shopping cart', exact: true }).click();
    }
}

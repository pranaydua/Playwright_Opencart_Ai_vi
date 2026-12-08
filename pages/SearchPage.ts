import { Locator, Page } from '@playwright/test';

export class SearchPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;

    constructor(page: Page) {
        this.page = page;
        // Initialize locators with CSS selectors
        this.heading = page.locator('#content').getByRole('heading', { level: 1 });
    }

    /** Verify that the search results page is displayed. */
    async isDisplayed(searchTerm: string): Promise<boolean> {
        const isVisible = await this.heading.isVisible();
        const text = await this.heading.innerText();
        return isVisible && text.includes(searchTerm);
    }

    /** Verify that a product appears in search results. */
    async hasProduct(productName: string): Promise<boolean> {
        const titleLink = this.getProductTitleLink(productName);
        await titleLink.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return titleLink.isVisible();
    }

    /** Open a product from the search results. */
    async openProduct(productName: string): Promise<void> {
        await this.getProductTitleLink(productName).click();
        await this.page.waitForLoadState('load');
    }

    /** Locate the product title link (the image link can have zero height until the image loads). */
    private getProductTitleLink(productName: string): Locator {
        return this.page.locator('#content h4').getByRole('link', { name: productName, exact: true }).first();
    }
}

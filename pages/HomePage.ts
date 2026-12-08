import { Locator, Page } from '@playwright/test';

export class HomePage {
    private readonly page: Page;

    // Locators
    private readonly myAccountLink: Locator;
    private readonly searchInput: Locator;
    private readonly searchButton: Locator;

    constructor(page: Page) {
        this.page = page;
        // Initialize locators with CSS selectors
        this.myAccountLink = page.locator('#top-links').getByRole('link', { name: 'My Account' });
        this.searchInput = page.locator('#search').getByRole('textbox', { name: 'Search' });
        this.searchButton = page.locator('#search').getByRole('button');
    }

    /** Navigate directly to the configured home page. */
    async open(url: string): Promise<void> {
        await this.page.goto(url);
    }

    /** Verify that the homepage search control is visible. */
    async isSearchVisible(): Promise<boolean> {
        await this.searchInput.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return this.searchInput.isVisible();
    }

    /** Open My Account. */
    async openMyAccount(): Promise<void> {
        await this.myAccountLink.click();
    }

    /** Open the account registration page. */
    async openRegister(): Promise<void> {
        await this.page.goto(`${process.env.WEB_APP_URL || 'http://localhost/opencart/upload/'}index.php?route=account/register`);
    }

    /** Open the account login page. */
    async openLogin(): Promise<void> {
        await this.page.goto(`${process.env.WEB_APP_URL || 'http://localhost/opencart/upload/'}index.php?route=account/login`);
    }

    /** Open the logout route. */
    async openLogout(): Promise<void> {
        await this.page.goto(`${process.env.WEB_APP_URL || 'http://localhost/opencart/upload/'}index.php?route=account/logout`);
    }

    /** Search for a product. */
    async search(productName: string): Promise<void> {
        await this.searchInput.fill(productName);
        await this.searchButton.click();
    }
}

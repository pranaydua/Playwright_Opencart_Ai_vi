import { Locator, Page } from '@playwright/test';

export class LogoutPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly continueLink: Locator;

    constructor(page: Page) {
        this.page = page;
        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Account Logout', exact: true });
        this.continueLink = page.getByRole('link', { name: 'Continue', exact: true });
    }

    /** Verify that the logout confirmation is displayed. */
    async isDisplayed(): Promise<boolean> {
        await this.heading.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return this.heading.isVisible();
    }

    /** Continue from logout to the home page. */
    async continue(): Promise<void> {
        await this.continueLink.click();
    }
}

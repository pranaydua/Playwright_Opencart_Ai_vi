import { Locator, Page } from '@playwright/test';

export class AccountPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly successHeading: Locator;
    private readonly logoutLink: Locator;

    constructor(page: Page) {
        this.page = page;
        // Initialize locators with CSS selectors
        this.heading = page.locator('#content').getByRole('heading', { name: 'My Account', exact: true });
        this.successHeading = page.locator('#content').getByRole('heading', { name: 'Your Account Has Been Created!', exact: true });
        this.logoutLink = page.locator('#column-right').getByRole('link', { name: 'Logout', exact: true }).first();
    }

    /** Verify that the My Account dashboard is displayed. */
    async isDisplayed(): Promise<boolean> {
        await this.heading.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return this.heading.isVisible();
    }

    /** Verify that account creation succeeded. */
    async isCreated(): Promise<boolean> {
        await this.successHeading.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return this.successHeading.isVisible();
    }

    /** Open account logout. */
    async logout(): Promise<void> {
        await this.logoutLink.click();
    }
}

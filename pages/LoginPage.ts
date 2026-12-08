import { Locator, Page } from '@playwright/test';

export class LoginPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly emailInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;
    private readonly warning: Locator;

    constructor(page: Page) {
        this.page = page;
        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Returning Customer', exact: true });
        this.emailInput = page.locator('#input-email');
        this.passwordInput = page.locator('#input-password');
        this.loginButton = page.locator('#content').getByRole('button', { name: 'Login' });
        this.warning = page.locator('#account-login .alert-danger, #content .alert-danger');
    }

    /** Verify that the login page is displayed. */
    async isDisplayed(): Promise<boolean> {
        await this.heading.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return this.heading.isVisible();
    }

    /** Submit login credentials. */
    async login(email: string, password: string): Promise<void> {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    /** Get the login warning text. */
    async getWarningText(): Promise<string> {
        return this.warning.innerText();
    }
}

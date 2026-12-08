import { Locator, Page } from '@playwright/test';

export class AdminLoginPage {
    private readonly page: Page;

    // Locators
    private readonly usernameInput: Locator;
    private readonly passwordInput: Locator;
    private readonly loginButton: Locator;

    constructor(page: Page) {
        this.page = page;
        // Initialize locators with live admin form selectors
        this.usernameInput = page.locator('#input-username');
        this.passwordInput = page.locator('#input-password');
        this.loginButton = page.locator('button.btn-primary');
    }

    /** Open the OpenCart admin login page. */
    async open(url: string): Promise<void> {
        await this.page.goto(url);
    }

    /** Submit configured administrator credentials. */
    async login(username: string, password: string): Promise<void> {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    /** Verify successful admin authentication and return the user token. */
    async getUserToken(): Promise<string> {
        await this.page.waitForURL(/route=common\/dashboard/);
        const token = new URL(this.page.url()).searchParams.get('user_token');
        if (!token) throw new Error('OpenCart admin user_token was not found after login');
        return token;
    }
}

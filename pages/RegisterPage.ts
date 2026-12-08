import { Locator, Page } from '@playwright/test';

export class RegisterPage {
    private readonly page: Page;

    // Locators
    private readonly heading: Locator;
    private readonly firstNameInput: Locator;
    private readonly lastNameInput: Locator;
    private readonly emailInput: Locator;
    private readonly telephoneInput: Locator;
    private readonly passwordInput: Locator;
    private readonly confirmPasswordInput: Locator;
    private readonly privacyPolicyCheckbox: Locator;
    private readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;
        // Initialize locators with CSS selectors
        this.heading = page.getByRole('heading', { name: 'Register Account', exact: true });
        this.firstNameInput = page.locator('#input-firstname');
        this.lastNameInput = page.locator('#input-lastname');
        this.emailInput = page.locator('#input-email');
        this.telephoneInput = page.locator('#input-telephone');
        this.passwordInput = page.locator('#input-password');
        this.confirmPasswordInput = page.locator('#input-confirm');
        this.privacyPolicyCheckbox = page.locator('input[name="agree"]');
        this.continueButton = page.getByRole('button', { name: 'Continue' });
    }

    /** Verify that the registration page is displayed. */
    async isDisplayed(): Promise<boolean> {
        await this.heading.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        return this.heading.isVisible();
    }

    /** Complete customer registration. */
    async register(firstName: string, lastName: string, email: string, telephone: string, password: string): Promise<void> {
        await this.firstNameInput.fill(firstName);
        await this.lastNameInput.fill(lastName);
        await this.emailInput.fill(email);
        await this.telephoneInput.fill(telephone);
        await this.passwordInput.fill(password);
        await this.confirmPasswordInput.fill(password);
        await this.privacyPolicyCheckbox.check();
        await this.continueButton.click();
    }
}

import { Locator, Page } from '@playwright/test';

export class AdminCustomerPage {
    private readonly page: Page;

    // Locators
    private readonly emailFilter: Locator;
    private readonly filterButton: Locator;

    constructor(page: Page) {
        this.page = page;
        // Initialize locators with live admin customer selectors
        this.emailFilter = page.locator('#input-email');
        this.filterButton = page.locator('#button-filter');
    }

    /** Open the admin customer list using the active user token. */
    async open(token: string): Promise<void> {
        await this.page.goto(`${process.env.WEB_APP_URL || 'http://localhost/opencart/upload/'}admin/index.php?route=customer/customer&user_token=${encodeURIComponent(token)}`);
    }

    /** Filter the customer list using the unique email address. */
    async filterByEmail(email: string): Promise<void> {
        await this.emailFilter.fill(email);
        await this.filterButton.click();
    }

    /** Verify the customer exists in the filtered table. */
    async isCustomerVisible(email: string): Promise<boolean> {
        const row = this.page.locator('#form-customer table tbody tr').filter({ hasText: email });
        return row.isVisible();
    }

    /** Open the filtered customer's admin edit/details record. */
    async openCustomerDetails(email: string): Promise<void> {
        const row = this.page.locator('#form-customer table tbody tr').filter({ hasText: email });
        await row.locator('a[href*="customer/customer/edit"]').click();
    }

    /** Verify customer fields and status in the admin edit page. */
    async verifyDetails(firstName: string, lastName: string, email: string): Promise<boolean> {
        const firstNameValue = await this.page.locator('#input-firstname').inputValue();
        const lastNameValue = await this.page.locator('#input-lastname').inputValue();
        const emailValue = await this.page.locator('#input-email').inputValue();
        const statusValue = await this.page.locator('#input-status').inputValue();
        return firstNameValue === firstName
            && lastNameValue === lastName
            && emailValue === email
            && statusValue === '1';
    }
}

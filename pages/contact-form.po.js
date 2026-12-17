import { expect } from '@playwright/test';

export class ContactFormPage {
  constructor(page) {
    this.page = page;
    this.firstName = page.locator('#firstName');
    this.lastName = page.locator('#lastName');
    this.birthdate = page.locator('#birthdate');
    this.email = page.locator('#email');
    this.phone = page.locator('#phone');
    this.street1 = page.locator('#street1');
    this.street2 = page.locator('#street2');
    this.city = page.locator('#city');
    this.stateProvince = page.locator('#stateProvince');
    this.postalCode = page.locator('#postalCode');
    this.country = page.locator('#country');
    this.submitButton = page.locator('#submit');
    this.cancelButton = page.locator('#cancel');
    this.error = page.locator('#error');
  }

  /** Wait until the form's scripts and any pre-fill requests have finished. */
  async ready() {
    await expect(this.firstName).toBeVisible();
    await this.page.waitForLoadState('networkidle');
  }

  /** Fills only the fields present in `contact`, so partial/negative data works. */
  async fill(contact) {
    await this.ready();
    for (const [key, value] of Object.entries(contact)) {
      if (this[key]) await this[key].fill(value);
    }
  }

  async submit() {
    await this.submitButton.click();
  }

  /** Fill, submit, and wait until we're back on the contact list. */
  async create(contact) {
    await this.fill(contact);
    await this.submit();
    await expect(this.page).toHaveURL(/contactList/);
  }
}
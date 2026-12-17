import { expect } from '@playwright/test';

export class ContactDetailsPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Contact Details' });
    this.editButton = page.locator('#edit-contact');
    this.deleteButton = page.locator('#delete');
    this.returnButton = page.locator('#return');
    this.firstName = page.locator('#firstName');
    this.lastName = page.locator('#lastName');
    this.birthdate = page.locator('#birthdate');
    this.email = page.locator('#email');
    this.phone = page.locator('#phone');
    this.street1 = page.locator('#street1');
    this.city = page.locator('#city');
    this.stateProvince = page.locator('#stateProvince');
    this.postalCode = page.locator('#postalCode');
    this.country = page.locator('#country');
  }

  /** Wait until the contact's data has loaded and scripts are ready. */
  async ready() {
    await expect(this.firstName).not.toHaveText('');
    await this.page.waitForLoadState('networkidle');
  }

  /** Deleting triggers a native confirm() dialog. */
  async delete({ confirm = true } = {}) {
    await this.ready();
    this.page.once('dialog', (dialog) => (confirm ? dialog.accept() : dialog.dismiss()));
    await this.deleteButton.click();
    if (confirm) await expect(this.page).toHaveURL(/contactList/);
  }
}
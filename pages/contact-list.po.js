export class ContactListPage {
  constructor(page) {
    this.page = page;
    this.addContactButton = page.locator('#add-contact');
    this.logoutButton = page.locator('#logout');
    this.table = page.locator('.contactTable');
    this.rows = page.locator('tr.contactTableBodyRow');
  }

  rowByName(fullName) {
    return this.rows.filter({ hasText: fullName });
  }

  async openContact(fullName) {
    await this.rowByName(fullName).first().click();
  }

  async logout() {
    await this.logoutButton.click();
  }
}
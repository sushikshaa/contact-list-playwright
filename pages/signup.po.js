export class SignUpPage {
  constructor(page) {
    this.page = page;
    this.firstName = page.locator('#firstName');
    this.lastName = page.locator('#lastName');
    this.email = page.locator('#email');
    this.password = page.locator('#password');
    this.submitButton = page.locator('#submit');
    this.cancelButton = page.locator('#cancel');
    this.error = page.locator('#error');
  }

  async goto() {
    await this.page.goto('/addUser');
  }

  async register(user) {
    await this.firstName.fill(user.firstName);
    await this.lastName.fill(user.lastName);
    await this.email.fill(user.email);
    await this.password.fill(user.password);
    await this.submitButton.click();
  }
}
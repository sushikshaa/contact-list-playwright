export class LoginPage {
  constructor(page) {
    this.page = page;
    this.email = page.locator('#email');
    this.password = page.locator('#password');
    this.submitButton = page.locator('#submit');
    this.signUpButton = page.locator('#signup');
    this.error = page.locator('#error');
  }

  async goto() {
    await this.page.goto('/');
  }

  async login(email, password) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submitButton.click();
  }
}
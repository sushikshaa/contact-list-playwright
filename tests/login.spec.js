import { test, expect } from '../fixtures/fixtures.js';
import { createUser } from '../fixtures/test-data.js';

test.describe('Login Module', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('LOGIN_001 - Login with valid credentials', async ({ page, loginPage, registeredUser }) => {
    await loginPage.login(registeredUser.email, registeredUser.password);
    await expect(page).toHaveURL(/contactList/);
  });

  test('LOGIN_002 - Login with unregistered email', async ({ loginPage }) => {
    await loginPage.login(createUser().email, 'TestPassword123');
    await expect(loginPage.error).toBeVisible();
    await expect(loginPage.error).toContainText(/incorrect|invalid/i);
  });

  test('LOGIN_003 - Login with incorrect password', async ({ loginPage, registeredUser }) => {
    await loginPage.login(registeredUser.email, 'WrongPassword123');
    await expect(loginPage.error).toContainText(/incorrect|invalid/i);
  });

  test('LOGIN_004 - Login with invalid email and password', async ({ loginPage }) => {
    await loginPage.login(createUser().email, 'WrongPassword123');
    await expect(loginPage.error).toBeVisible();
  });

  test('LOGIN_005 - Login with both fields empty', async ({ page, loginPage }) => {
    await loginPage.submitButton.click();
    await expect(loginPage.error).toBeVisible();
    await expect(page).not.toHaveURL(/contactList/);
  });

  test('LOGIN_006 - Login with empty Email field', async ({ page, loginPage, registeredUser }) => {
    await loginPage.login('', registeredUser.password);
    await expect(loginPage.error).toBeVisible();
    await expect(page).not.toHaveURL(/contactList/);
  });

  test('LOGIN_007 - Login with empty Password field', async ({ page, loginPage, registeredUser }) => {
    await loginPage.login(registeredUser.email, '');
    await expect(loginPage.error).toBeVisible();
    await expect(page).not.toHaveURL(/contactList/);
  });

  test('LOGIN_008 - Navigate to Sign Up page', async ({ page, loginPage, signUpPage }) => {
    await loginPage.signUpButton.click();
    await expect(page).toHaveURL(/addUser/);
    await expect(signUpPage.firstName).toBeVisible();
    await expect(signUpPage.lastName).toBeVisible();
  });

  test('LOGIN_009 - Successful login redirects to Contact List', async ({ page, loginPage, contactListPage, registeredUser }) => {
    await loginPage.login(registeredUser.email, registeredUser.password);
    await expect(page).toHaveURL(/contactList/);
    await expect(contactListPage.logoutButton).toBeVisible();
  });

  test('LOGIN_010 - Verify Logout functionality', async ({ page, loginPage, contactListPage, registeredUser }) => {
    await loginPage.login(registeredUser.email, registeredUser.password);
    await expect(page).toHaveURL(/contactList/);
    await contactListPage.logout();
    await expect(loginPage.email).toBeVisible();
    await expect(loginPage.password).toBeVisible();
  });
});
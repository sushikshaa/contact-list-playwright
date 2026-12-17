import { test, expect } from '../fixtures/fixtures.js';
import { createUser } from '../fixtures/test-data.js';

test.describe('Sign Up Module', () => {
  test.beforeEach(async ({ signUpPage }) => {
    await signUpPage.goto();
  });

  test('SIGNUP_001 - Register with valid information', async ({ page, signUpPage }) => {
    await signUpPage.register(createUser());
    await expect(page).toHaveURL(/contactList/);
  });

  test('SIGNUP_002 - Submit with all fields empty', async ({ page, signUpPage }) => {
    await signUpPage.submitButton.click();
    await expect(signUpPage.error).toBeVisible();
    await expect(page).not.toHaveURL(/contactList/);
  });

  test('SIGNUP_003 - Register with invalid email format', async ({ page, signUpPage }) => {
    await signUpPage.register(createUser({ email: 'invalid-email' }));
    await expect(page).not.toHaveURL(/contactList/);
  });

  // Data-driven: one test per missing field
  for (const field of ['firstName', 'lastName', 'email', 'password']) {
    test(`SIGNUP - Register with empty ${field}`, async ({ page, signUpPage }) => {
      await signUpPage.register(createUser({ [field]: '' }));
      await expect(page).not.toHaveURL(/contactList/);
    });
  }

  test('SIGNUP_008 - Register using an existing email', async ({ signUpPage, registeredUser }) => {
    await signUpPage.register(createUser({ email: registeredUser.email }));
    await expect(signUpPage.error).toContainText(/already in use|already exists/i);
  });

  test('SIGNUP_009 - Register with password below minimum length', async ({ page, signUpPage }) => {
    await signUpPage.register(createUser({ password: '123' }));
    await expect(page).not.toHaveURL(/contactList/);
  });

  test('SIGNUP_010 - Navigate back to Login page (Cancel)', async ({ page, signUpPage, loginPage }) => {
  await signUpPage.cancelButton.click();
  await expect(page).toHaveURL(/\/(login)?$/);
  await expect(loginPage.email).toBeVisible();
});
});
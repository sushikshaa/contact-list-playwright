import { test, expect } from '../fixtures/fixtures.js';

test.describe('Homepage Module', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('HOME_001 - Verify homepage is displayed', async ({ page, loginPage }) => {
    await expect(page).toHaveURL('/');
    await expect(loginPage.email).toBeVisible();
  });

  test('HOME_002 - Verify application title', async ({ page }) => {
    await expect(page).toHaveTitle('Contact List App');
  });

  test('HOME_003 - Verify Email field', async ({ loginPage }) => {
    await expect(loginPage.email).toBeVisible();
    await expect(loginPage.email).toBeEditable();
  });

  test('HOME_004 - Verify Password field', async ({ loginPage }) => {
    await expect(loginPage.password).toBeVisible();
    await expect(loginPage.password).toHaveAttribute('type', 'password');
  });

  test('HOME_005 - Verify Submit button', async ({ loginPage }) => {
    await expect(loginPage.submitButton).toBeVisible();
    await expect(loginPage.submitButton).toBeEnabled();
  });

  test('HOME_006 - Verify Sign Up button', async ({ loginPage }) => {
    await expect(loginPage.signUpButton).toBeVisible();
  });
});
import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.po.js';
import { SignUpPage } from '../pages/signup.po.js';
import { ContactListPage } from '../pages/contact-list.po.js';
import { ContactFormPage } from '../pages/contact-form.po.js';
import { ContactDetailsPage } from '../pages/contact-details.po.js';
import { createUser } from './test-data.js';
import { loginAndGetToken, deleteEntity } from '../helpers/api-helper.js';
import { ENDPOINTS } from '../helpers/utils.js';
import { baseHeaders } from '../helpers/headers.js';

export const test = base.extend({
  // Page objects
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signUpPage: async ({ page }, use) => use(new SignUpPage(page)),
  contactListPage: async ({ page }, use) => use(new ContactListPage(page)),
  contactForm: async ({ page }, use) => use(new ContactFormPage(page)),
  contactDetails: async ({ page }, use) => use(new ContactDetailsPage(page)),

  // A fresh account created through the API (resolved against baseURL).
  registeredUser: async ({ request }, use) => {
    const user = createUser();
    const res = await request.post('/users', { data: user });
    expect(res.ok(), 'API user registration should succeed').toBeTruthy();
    await use(user);
  },

  // Logs the registered user in and lands on the contact list.
  loggedIn: async ({ page, loginPage, registeredUser }, use) => {
    await loginPage.goto();
    await loginPage.login(registeredUser.email, registeredUser.password);
    await expect(page).toHaveURL(/contactList/);
    await use(registeredUser);
  },

  // API bearer token for the registered user. Teardown deletes the user.
  authToken: async ({ request, registeredUser }, use) => {
    const token = await loginAndGetToken(request, registeredUser);
    await use(token);

    // Teardown: delete the user and validate it
    const res = await deleteEntity(request, token, ENDPOINTS.me);
    expect(res.status(), 'cleanup: DELETE /users/me should return 200').toBe(200);

    // The deleted user must no longer be able to log in
    const login = await request.post(ENDPOINTS.login, {
      headers: baseHeaders,
      data: { email: registeredUser.email, password: registeredUser.password },
    });
    expect(login.status(), 'cleanup: deleted user should not log in').toBe(401);
  },
});

export { expect };
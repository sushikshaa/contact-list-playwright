import { test, expect } from '@playwright/test';
import { createUser, createContact } from '../fixtures/test-data.js';
import { ENDPOINTS, verifyContact } from '../helpers/utils.js';
import {
  apiClient, registerUser, loginAndGetToken,
  createEntity, getEntity, updateEntity, deleteEntity,
  expectAxiosStatus, verifyDeletedAxios,
} from '../helpers/axios-client.js';

test.describe('Contact CRUD via axios', () => {
  let user;
  let api;

  // Setup: a fresh user for every test, then an authenticated client
  test.beforeEach(async () => {
    user = createUser();
    await registerUser(user);
    const token = await loginAndGetToken(user);
    api = apiClient(token);
  });

  // Teardown: delete the user and confirm the account is gone
  test.afterEach(async () => {
    const res = await deleteEntity(api, ENDPOINTS.me);
    expectAxiosStatus(res, 200, 'cleanup: DELETE /users/me');

    const login = await apiClient().post(ENDPOINTS.login, {
      email: user.email,
      password: user.password,
    });
    expectAxiosStatus(login, 401, 'cleanup: deleted user should not log in');
  });

  test('contact CRUD via axios', async () => {
    // CREATE
    const input = createContact();
    const created = await createEntity(api, ENDPOINTS.contacts, input);
    verifyContact(created, input);
    const path = ENDPOINTS.contact(created._id);

    // READ
    const readRes = await getEntity(api, path);
    expectAxiosStatus(readRes, 200, `GET ${path}`);
    verifyContact(readRes.data, input);

    // UPDATE, then confirm it was stored with a fresh GET
    const updated = { ...input, city: 'Pokhara' };
    const updateRes = await updateEntity(api, path, updated);
    expectAxiosStatus(updateRes, 200, `PUT ${path}`);
    verifyContact(updateRes.data, updated);

    const afterUpdate = await getEntity(api, path);
    expectAxiosStatus(afterUpdate, 200, `GET ${path} after update`);
    verifyContact(afterUpdate.data, updated);

    // DELETE
    const deleteRes = await deleteEntity(api, path);
    await verifyDeletedAxios(api, path, deleteRes);
  });
});
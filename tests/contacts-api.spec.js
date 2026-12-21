import { test, expect } from '../fixtures/fixtures.js';
import { createContact } from '../fixtures/test-data.js';
import { createEntity, getEntity, updateEntity, deleteEntity } from '../helpers/api-helper.js';

test('contact CRUD via API', async ({ request, authToken }) => {
  // CREATE
  const input = createContact();
  const created = await createEntity(request, authToken, '/contacts', input);
  expect(created._id).toBeTruthy();
  expect(created.lastName).toBe(input.lastName);
  const path = `/contacts/${created._id}`;

  // READ
  const readRes = await getEntity(request, authToken, path);
  expect(readRes.status()).toBe(200);
  expect((await readRes.json()).email).toBe(input.email);

  // UPDATE
  const updateRes = await updateEntity(request, authToken, path, { ...input, city: 'Pokhara' });
  expect(updateRes.status()).toBe(200);
  expect((await updateRes.json()).city).toBe('Pokhara');

  // DELETE
  const deleteRes = await deleteEntity(request, authToken, path);
  expect(deleteRes.status()).toBe(200);

  // Confirm it's gone
  const gone = await getEntity(request, authToken, path);
  expect(gone.status()).toBe(404);
});
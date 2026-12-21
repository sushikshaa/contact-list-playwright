import { test } from '../fixtures/fixtures.js';
import { createContact } from '../fixtures/test-data.js';
import { createEntity, getEntity, updateEntity, deleteEntity } from '../helpers/api-helper.js';
import { ENDPOINTS, expectStatus, parseJson, verifyContact, verifyDeleted } from '../helpers/utils.js';

test('contact CRUD via API', async ({ request, authToken }) => {
  // CREATE
  const input = createContact();
  const created = await createEntity(request, authToken, ENDPOINTS.contacts, input);
  verifyContact(created, input);
  const path = ENDPOINTS.contact(created._id);

  // READ
  const readRes = await getEntity(request, authToken, path);
  await expectStatus(readRes, 200, `GET ${path}`);
  verifyContact(await parseJson(readRes), input);

  // UPDATE, then confirm it was stored with a fresh GET
  const updated = { ...input, city: 'Pokhara' };
  const updateRes = await updateEntity(request, authToken, path, updated);
  await expectStatus(updateRes, 200, `PUT ${path}`);
  verifyContact(await parseJson(updateRes), updated);

  const afterUpdate = await getEntity(request, authToken, path);
  await expectStatus(afterUpdate, 200, `GET ${path} after update`);
  verifyContact(await parseJson(afterUpdate), updated);

  // DELETE
  const deleteRes = await deleteEntity(request, authToken, path);
  await verifyDeleted(request, authToken, path, deleteRes);
});
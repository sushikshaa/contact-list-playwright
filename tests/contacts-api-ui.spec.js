import { test, expect } from '../fixtures/fixtures.js';
import { createContact, fullName } from '../fixtures/test-data.js';
import { createEntity, getEntity, updateEntity, deleteEntity } from '../helpers/api-helper.js';
import { ENDPOINTS, expectStatus, parseJson, verifyContact, verifyDeleted } from '../helpers/utils.js';

test('contact CRUD via API is reflected in the UI', async ({
  page, request, authToken, loggedIn,
}) => {
  const input = createContact();
  const row = page.getByRole('row', { name: new RegExp(input.lastName) });

  // CREATE (API) -> UI shows it
  const created = await createEntity(request, authToken, ENDPOINTS.contacts, input);
  verifyContact(created, input);
  const path = ENDPOINTS.contact(created._id);

  await page.reload();
  await expect(row).toBeVisible();
  await expect(row).toContainText(fullName(input));
  await expect(row).toContainText(input.email);

  // READ (API)
  const readRes = await getEntity(request, authToken, path);
  await expectStatus(readRes, 200, `GET ${path}`);
  verifyContact(await parseJson(readRes), input);

  // UPDATE (API) -> UI shows the new city
  const updated = { ...input, city: 'Pokhara' };
  const updateRes = await updateEntity(request, authToken, path, updated);
  await expectStatus(updateRes, 200, `PUT ${path}`);
  verifyContact(await parseJson(updateRes), updated);

  const afterUpdate = await getEntity(request, authToken, path);
  await expectStatus(afterUpdate, 200, `GET ${path} after update`);
  verifyContact(await parseJson(afterUpdate), updated);

  await page.reload();
  await expect(row).toContainText('Pokhara');

  // DELETE (API) -> API confirms 404, UI no longer shows it
  const deleteRes = await deleteEntity(request, authToken, path);
  await verifyDeleted(request, authToken, path, deleteRes);

  await page.reload();
  await expect(row).toHaveCount(0);
});
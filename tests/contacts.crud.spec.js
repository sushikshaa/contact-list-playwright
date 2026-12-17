import { test, expect } from '../fixtures/fixtures.js';
import { createContact, fullName, invalidContacts } from '../fixtures/test-data.js';

// ==========================================
// CREATE
// ==========================================
test.describe('Contact Module - Create', () => {
  test.beforeEach(async ({ loggedIn, contactListPage }) => {
    await contactListPage.addContactButton.click();
  });

  test('CONTACT_C001 - Add contact with all fields', async ({ page, contactForm, contactListPage }) => {
    const contact = createContact();
    await contactForm.fill(contact);
    await contactForm.submit();

    await expect(page).toHaveURL(/contactList/);
    await expect(contactListPage.rowByName(fullName(contact))).toBeVisible();
  });

  test('CONTACT_C002 - Add contact with required fields only', async ({ page, contactForm, contactListPage }) => {
    const { firstName, lastName } = createContact();
    await contactForm.fill({ firstName, lastName });
    await contactForm.submit();

    await expect(page).toHaveURL(/contactList/);
    await expect(contactListPage.rowByName(`${firstName} ${lastName}`)).toHaveCount(1);
  });

  test('CONTACT_C003 - Cancel adding a contact', async ({ page, contactForm, contactListPage }) => {
    const contact = createContact();
    await contactForm.fill(contact);
    await contactForm.cancelButton.click();

    await expect(page).toHaveURL(/contactList/);
    await expect(contactListPage.rowByName(fullName(contact))).toHaveCount(0);
  });

  for (const { title, data } of invalidContacts) {
    test(`CONTACT_C_NEG - Reject contact with ${title}`, async ({ page, contactForm }) => {
      await contactForm.fill(createContact(data));
      await contactForm.submit();

      await expect(contactForm.error).toBeVisible();
      await expect(contactForm.error).toContainText(/validation failed/i);
      await expect(page).not.toHaveURL(/contactList$/);
    });
  }
});

// ==========================================
// READ
// ==========================================
test.describe('Contact Module - Read', () => {
  let contact;

  test.beforeEach(async ({ loggedIn, contactListPage, contactForm }) => {
    contact = createContact();
    await contactListPage.addContactButton.click();
    await contactForm.create(contact);
  });

  test('CONTACT_R001 - Contact is listed in the table', async ({ contactListPage }) => {
    await expect(contactListPage.table).toBeVisible();
    await expect(contactListPage.rowByName(fullName(contact))).toContainText(contact.email);
  });

  test('CONTACT_R002 - Contact details page shows saved data', async ({ page, contactListPage, contactDetails }) => {
    await contactListPage.openContact(fullName(contact));

    await expect(page).toHaveURL(/contactDetails/);
    await expect(contactDetails.firstName).toHaveText(contact.firstName);
    await expect(contactDetails.lastName).toHaveText(contact.lastName);
    await expect(contactDetails.birthdate).toHaveText(contact.birthdate);
    await expect(contactDetails.email).toHaveText(contact.email);
    await expect(contactDetails.phone).toHaveText(contact.phone);
    await expect(contactDetails.city).toHaveText(contact.city);
    await expect(contactDetails.country).toHaveText(contact.country);
  });

  test('CONTACT_R003 - Return to list from details page', async ({ page, contactListPage, contactDetails }) => {
    await contactListPage.openContact(fullName(contact));
    await contactDetails.returnButton.click();
    await expect(page).toHaveURL(/contactList/);
  });
});

// ==========================================
// UPDATE
// ==========================================
test.describe('Contact Module - Update', () => {
  let contact;

  test.beforeEach(async ({ page, loggedIn, contactListPage, contactForm, contactDetails }) => {
    contact = createContact();
    await contactListPage.addContactButton.click();
    await contactForm.create(contact);
    await contactListPage.openContact(fullName(contact));
    await contactDetails.editButton.click();
    await expect(page).toHaveURL(/editContact/);
    await contactForm.ready();
    await expect(contactForm.firstName).toHaveValue(contact.firstName);
  });

  test('CONTACT_U001 - Edit form is pre-filled with existing data', async ({ page, contactForm }) => {
    await expect(page).toHaveURL(/editContact/);
    await expect(contactForm.firstName).toHaveValue(contact.firstName);
    await expect(contactForm.email).toHaveValue(contact.email);
  });

  test('CONTACT_U002 - Update contact with valid data', async ({ page, contactForm, contactDetails }) => {
    await contactForm.fill({ firstName: 'Updated', phone: '9800000000', city: 'Pokhara' });
    await contactForm.submit();

    await expect(page).toHaveURL(/contactDetails/);
    await expect(contactDetails.firstName).toHaveText('Updated');
    await expect(contactDetails.phone).toHaveText('9800000000');
    await expect(contactDetails.city).toHaveText('Pokhara');
  });

  test('CONTACT_U003 - Cancel edit keeps original data', async ({ page, contactForm, contactDetails }) => {
    await contactForm.fill({ firstName: 'ShouldNotSave' });
    await contactForm.cancelButton.click();

    await expect(page).toHaveURL(/contactDetails/);
    await expect(contactDetails.firstName).toHaveText(contact.firstName);
  });

  test('CONTACT_U004 - Reject update with empty first name', async ({ contactForm }) => {
    await contactForm.ready();
    await contactForm.firstName.fill('');
    await contactForm.submit();
    await expect(contactForm.error).toBeVisible();
  });

  test('CONTACT_U005 - Reject update with invalid email', async ({ contactForm }) => {
    await contactForm.ready();
    await contactForm.email.fill('bad-email');
    await contactForm.submit();
    await expect(contactForm.error).toContainText(/validation failed/i);
  });
});

// ==========================================
// DELETE
// ==========================================
test.describe('Contact Module - Delete', () => {
  let contact;

  test.beforeEach(async ({ loggedIn, contactListPage, contactForm }) => {
    contact = createContact();
    await contactListPage.addContactButton.click();
await contactForm.create(contact);
    await contactListPage.openContact(fullName(contact));
  });

  test('CONTACT_D001 - Delete contact (confirm dialog)', async ({ page, contactDetails, contactListPage }) => {
    await contactDetails.delete({ confirm: true });

    await expect(page).toHaveURL(/contactList/);
    await expect(contactListPage.rowByName(fullName(contact))).toHaveCount(0);
  });

  test('CONTACT_D002 - Cancel delete keeps the contact', async ({ page, contactDetails }) => {
    await contactDetails.delete({ confirm: false });

    await expect(page).toHaveURL(/contactDetails/);
    await expect(contactDetails.email).toHaveText(contact.email);
  });

  test('CONTACT_D003 - Deleted contact stays gone after reload', async ({ page, contactDetails, contactListPage }) => {
    await contactDetails.delete({ confirm: true });
    await page.reload();
    await expect(contactListPage.rowByName(fullName(contact))).toHaveCount(0);
  });
});
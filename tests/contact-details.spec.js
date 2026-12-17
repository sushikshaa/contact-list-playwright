import { test, expect } from '../fixtures/fixtures.js';
import { createContact, fullName } from '../fixtures/test-data.js';

// ==========================================
// CONTACT DETAILS PAGE
// ==========================================
test.describe('Contact Details Page', () => {
  let contact;

  test.beforeEach(async ({ loggedIn, contactListPage, contactForm }) => {
    contact = createContact();
    await contactListPage.addContactButton.click();
   await contactForm.create(contact);
  });

  test.describe('Page elements', () => {
    test.beforeEach(async ({ contactListPage }) => {
      await contactListPage.openContact(fullName(contact));
    });

    test('DETAILS_001 - Page URL is contactDetails', async ({ page }) => {
      await expect(page).toHaveURL(/contactDetails/);
    });

      test('DETAILS_002 - Page heading is displayed', async ({ page }) => {
      await expect(page.getByRole('heading', { name: 'Contact Details' })).toBeVisible();
    });

    test('DETAILS_003 - Edit, Delete and Return buttons are visible', async ({ contactDetails }) => {
      await expect(contactDetails.editButton).toBeVisible();
      await expect(contactDetails.deleteButton).toBeVisible();
      await expect(contactDetails.returnButton).toBeVisible();
    });

    test('DETAILS_004 - Buttons are enabled', async ({ contactDetails }) => {
      await expect(contactDetails.editButton).toBeEnabled();
      await expect(contactDetails.deleteButton).toBeEnabled();
      await expect(contactDetails.returnButton).toBeEnabled();
    });
  });

  test.describe('Displayed data', () => {
    test('DETAILS_005 - All saved fields are shown correctly', async ({ contactListPage, contactDetails }) => {
      await contactListPage.openContact(fullName(contact));

      await expect(contactDetails.firstName).toHaveText(contact.firstName);
      await expect(contactDetails.lastName).toHaveText(contact.lastName);
      await expect(contactDetails.birthdate).toHaveText(contact.birthdate);
      await expect(contactDetails.email).toHaveText(contact.email);
      await expect(contactDetails.phone).toHaveText(contact.phone);
      await expect(contactDetails.street1).toHaveText(contact.street1);
      await expect(contactDetails.city).toHaveText(contact.city);
      await expect(contactDetails.stateProvince).toHaveText(contact.stateProvince);
      await expect(contactDetails.postalCode).toHaveText(contact.postalCode);
      await expect(contactDetails.country).toHaveText(contact.country);
    });

  test('DETAILS_006 - Contact with only required fields is saved', async ({ contactListPage, contactForm, contactDetails }) => {
  const minimal = createContact();
  await contactListPage.addContactButton.click();
  await contactForm.fill({ firstName: minimal.firstName, lastName: minimal.lastName });
  await contactForm.submit();
  await contactListPage.openContact(fullName(minimal));

  await expect(contactDetails.firstName).toHaveText(minimal.firstName);
  await expect(contactDetails.lastName).toHaveText(minimal.lastName);
});
  });

  test.describe('Navigation', () => {
    test.beforeEach(async ({ contactListPage }) => {
      await contactListPage.openContact(fullName(contact));
    });

    test('DETAILS_007 - Edit button opens the edit page', async ({ page, contactDetails }) => {
      await contactDetails.editButton.click();
      await expect(page).toHaveURL(/editContact/);
    });

    test('DETAILS_008 - Return button goes back to the contact list', async ({ page, contactDetails, contactListPage }) => {
      await contactDetails.returnButton.click();
      await expect(page).toHaveURL(/contactList/);
      await expect(contactListPage.rowByName(fullName(contact))).toBeVisible();
    });
  });

  test.describe('Delete from details page', () => {
    test.beforeEach(async ({ contactListPage }) => {
      await contactListPage.openContact(fullName(contact));
    });

    test('DETAILS_009 - Confirming delete removes the contact', async ({ page, contactDetails, contactListPage }) => {
      await contactDetails.delete({ confirm: true });
      await expect(page).toHaveURL(/contactList/);
      await expect(contactListPage.rowByName(fullName(contact))).toHaveCount(0);
    });

    test('DETAILS_010 - Dismissing delete keeps the contact', async ({ page, contactDetails }) => {
      await contactDetails.delete({ confirm: false });
      await expect(page).toHaveURL(/contactDetails/);
      await expect(contactDetails.email).toHaveText(contact.email);
    });
  });
});
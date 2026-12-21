# Contact List - Playwright Test Automation

UI and API tests for the [Thinking Tester Contact List app](https://thinking-tester-contact-list.herokuapp.com/), written with Playwright (JavaScript). The suite covers login, sign up, and full contact CRUD through the browser, plus API-level CRUD tests and hybrid tests that check API changes in the UI. It uses the Page Object Model, test fixtures and shared API helpers.

## Features

- Base URL configured once in `playwright.config.js`; tests navigate with relative paths such as `/`
- Page Object Model (`pages/*.po.js`)
- Data fixtures and generated test data (`fixtures/`)
- API helpers for create, read, update and delete (`helpers/`), using Playwright's `request` client, with an axios alternative
- Bearer-token auth fixture (`authToken`) that cleans up its test user afterwards
- Hybrid tests: data is changed through the API and the contact list in the browser is checked after each step
- Tests grouped with `test.describe` by module
- Positive and negative testing, plus data-driven invalid-input cases
- Runs on Chromium
- Screenshots and videos for every test, viewable in the HTML report

## Project structure

```
.
├── playwright.config.js        # base URL, timeouts, reporters, browser
├── fixtures/
│   ├── fixtures.js             # extended `test` with page objects, API user, login, auth token
│   └── test-data.js            # createUser, createContact, invalid data sets
├── helpers/
│   ├── api-helper.js           # loginAndGetToken, createEntity, getEntity, updateEntity, deleteEntity
│   ├── headers.js              # baseHeaders, authHeaders (bearer token)
│   ├── utils.js                # ENDPOINTS, expectStatus, parseJson, verifyContact
│   └── axios-client.js         # axios version of the API helpers
├── pages/
│   ├── login.po.js
│   ├── signup.po.js
│   ├── contact-list.po.js
│   ├── contact-form.po.js      # shared by Add and Edit Contact
│   └── contact-details.po.js
    └── contacts-axios.spec.js  # Contact CRUD through the API using axios
└── tests/
    ├── homepage.spec.js
    ├── login.spec.js
    ├── signup.spec.js
    ├── contacts.crud.spec.js   # Create, Read, Update, Delete (UI)
    ├── contact-details.spec.js
    ├── contacts-api.spec.js    # Contact CRUD through the API
    └── contacts-api-ui.spec.js # API CRUD with each change checked in the UI
```

## What is tested

| Spec | Covers |
|---|---|
| `homepage.spec.js` | Title, fields and buttons on the home page |
| `login.spec.js` | Valid and invalid login, empty fields, logout, navigation to sign up |
| `signup.spec.js` | Valid registration, empty and invalid fields, duplicate email, short password, cancel |
| `contacts.crud.spec.js` | Create (full, minimal, invalid data, cancel), Read, Update (valid, invalid, cancel), Delete (confirm, dismiss, reload) |
| `contact-details.spec.js` | Details page elements, displayed data, navigation, delete from details |
| `contacts-api.spec.js` | Create, read, update and delete a contact through the API, with field-by-field verification and a 404 check after delete |
| `contacts-api-ui.spec.js` | The same API CRUD flow, reloading the contact list after each step to confirm the UI shows the created, updated and deleted contact |
| `contacts-axios.spec.js` | The same contact CRUD flow through the API using axios, with setup and cleanup in `beforeEach` and `afterEach` |

## Setup

Requires Node.js 18 or later.

```bash
npm install
npx playwright install chromium
```

`npm install` also installs `axios`, which is used by `helpers/axios-client.js`.

## Running the tests

```bash
# all tests
npx playwright test

# one file
npx playwright test tests/contacts.crud.spec.js

# API tests only
npx playwright test tests/contacts-api.spec.js
# axios API tests
npx playwright test tests/contacts-axios.spec.js

# API changes checked in the browser
npx playwright test tests/contacts-api-ui.spec.js --headed

# one test by name
npx playwright test -g "DETAILS_009"

# watch the browser / step through tests
npx playwright test --headed
npx playwright test --ui

# open the HTML report (includes screenshots and videos)
npx playwright show-report
```

To point the suite at a different host, set `BASE_URL`:

```bash
BASE_URL=https://other-host npx playwright test
```

## API helpers

The helpers in `helpers/` keep API calls out of the tests:

| Function | Purpose |
|---|---|
| `loginAndGetToken(request, user)` | Logs in via `POST /users/login` and returns the bearer token |
| `createEntity(request, token, path, data)` | `POST`, asserts `201`, returns the created object |
| `getEntity(request, token, path)` | `GET`, returns the raw response |
| `updateEntity(request, token, path, data)` | `PUT`, returns the raw response |
| `deleteEntity(request, token, path)` | `DELETE`, returns the raw response |
| `authHeaders(token)` / `baseHeaders` | Request headers, including `Authorization: Bearer <token>` |
| `ENDPOINTS` | Central list of API paths |
| `expectStatus(res, code, label)` | Asserts a status code and prints the response body if it fails |
| `verifyContact(actual, expected)` | Checks every contact field in an API response against the data that was sent |

Example:

```javascript
test('contact CRUD via API', async ({ request, authToken }) => {
  const input = createContact();
  const created = await createEntity(request, authToken, ENDPOINTS.contacts, input);
  verifyContact(created, input);
});
```

`createContact(overrides)` and `createUser(overrides)` accept an object that replaces any default field, which is how the negative cases are built.

## Notes

- **Test data:** every test creates its own user through the API (`POST /users`) with a unique email, so tests are independent and can run in parallel. Do not replace the generated email in `createUser()` with a fixed one, because the app rejects duplicate emails.
- **Auth token and cleanup:** the `authToken` fixture logs the generated user in through the API and, after the test, attempts to delete the user (`DELETE /users/me`) so the shared server is not filled with test accounts.
- **Hybrid tests:** the browser does not update by itself when data changes through the API, so `contacts-api-ui.spec.js` reloads the page after each API call and then asserts on the contact's row.
- **Timing:** the app runs on Heroku and can be slow. Page objects wait for pages to be ready (`ready()`) before interacting, and the config sets longer timeouts.
- **Artifacts:** screenshots and videos are saved to `test-results/` and attached to the HTML report. Both folders are git-ignored.
- **Auth token and cleanup:** the `authToken` fixture logs the generated user in through the API and, after the test, deletes the user (`DELETE /users/me`) and checks that the account can no longer log in, so the shared server is not filled with test accounts.
- **Delete validation:** deleting a contact is validated by the 200 response and then a 404 when fetching it again (`verifyDeleted` in `helpers/utils.js`).
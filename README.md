# Contact List - Playwright Test Automation

End-to-end UI tests for the [Thinking Tester Contact List app](https://thinking-tester-contact-list.herokuapp.com/), written with Playwright (JavaScript). The suite covers login, sign up, and full contact CRUD, with positive and negative scenarios, using the Page Object Model and test fixtures.

## Features

- Base URL configured once in `playwright.config.js`; tests navigate with relative paths such as `/`
- Page Object Model (`pages/*.po.js`)
- Data fixtures and generated test data (`fixtures/`)
- Tests grouped with `test.describe` by module
- Positive and negative testing, plus data-driven invalid-input cases
- Cross-browser runs: Chromium, Firefox, WebKit
- Screenshots and videos for every test, viewable in the HTML report

## Project structure

```
.
├── playwright.config.js        # base URL, timeouts, reporters, browsers
├── fixtures/
│   ├── fixtures.js             # extended `test` with page objects, API user, login
│   └── test-data.js            # createUser, createContact, invalid data sets
├── pages/
│   ├── login.po.js
│   ├── signup.po.js
│   ├── contact-list.po.js
│   ├── contact-form.po.js      # shared by Add and Edit Contact
│   └── contact-details.po.js
└── tests/
    ├── homepage.spec.js
    ├── login.spec.js
    ├── signup.spec.js
    ├── contacts.crud.spec.js   # Create, Read, Update, Delete
    └── contact-details.spec.js
```

## What is tested

| Spec | Covers |
|---|---|
| `homepage.spec.js` | Title, fields and buttons on the home page |
| `login.spec.js` | Valid and invalid login, empty fields, logout, navigation to sign up |
| `signup.spec.js` | Valid registration, empty and invalid fields, duplicate email, short password, cancel |
| `contacts.crud.spec.js` | Create (full, minimal, invalid data, cancel), Read, Update (valid, invalid, cancel), Delete (confirm, dismiss, reload) |
| `contact-details.spec.js` | Details page elements, displayed data, navigation, delete from details |

## Setup

Requires Node.js 18 or later.

```bash
npm install
npx playwright install
```

## Running the tests

```bash
# all tests, all browsers
npx playwright test

# one browser
npx playwright test --project=chromium

# one file
npx playwright test tests/contacts.crud.spec.js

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

## Notes

- **Test data:** every test creates its own user through the API (`POST /users`) with a unique email, so tests are independent and can run in parallel. Do not replace the generated email in `createUser()` with a fixed one, because the app rejects duplicate emails.
- **Timing:** the app runs on Heroku and can be slow, especially in Firefox and WebKit. Page objects wait for pages to be ready (`ready()`) before interacting, and the config sets longer timeouts.
- **Artifacts:** screenshots and videos are saved to `test-results/` and attached to the HTML report. Both folders are git-ignored.

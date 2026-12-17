// @ts-check
import { defineConfig, devices } from '@playwright/test';

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',

  /* Timeouts: the app is hosted on Heroku, so the first request can be slow. */
  timeout: 30_000,
 expect: { timeout: 10_000 },

  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if test.only is left in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Fewer workers on CI, and a modest cap locally to avoid rate-limiting the demo site. */
  workers: process.env.CI ? 1 : 4,

  /* Console output while running, plus an HTML report to open afterwards. */
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    /* Specs call page.goto('/') and request.post('/users'); both resolve against this.
       Override with: BASE_URL=https://other-host npx playwright test */
    baseURL: process.env.BASE_URL || 'https://thinking-tester-contact-list.herokuapp.com',

    actionTimeout: 10_000,
    navigationTimeout: 20_000,

    /* Artifacts for every test (visible in the HTML report).
       To save disk space, use 'only-on-failure' / 'retain-on-failure' instead. */
    trace: 'on-first-retry',
    screenshot: 'on',
    video: 'on',
  },

  /* Configure projects for major browsers */
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    //{ name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    //{ name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
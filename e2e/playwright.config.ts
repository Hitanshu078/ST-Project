import { defineConfig, devices } from '@playwright/test'
import { BASE_URL } from './support/env'

/**
 * Projects
 *  - api:       client-side BYPASS tests. They talk to the same HTTP endpoints the browser
 *               uses, but skip the UI so its validation and controls can be bypassed.
 *               Browser-independent, so they run once.
 *  - chromium / firefox / webkit: UI end-to-end, form-validation, access-control and
 *               network-failure tests, run in all three engines for cross-browser coverage.
 */
export default defineConfig({
  testDir: './tests',
  globalSetup: require.resolve('./global-setup'),
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 3,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
    ['junit', { outputFile: 'reports/junit.xml' }],
  ],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 45_000,
  },
  projects: [
    { name: 'api', testMatch: /bypass\/.*\.spec\.ts/ },
    {
      name: 'chromium',
      testIgnore: /bypass\//,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: /bypass\//,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testIgnore: /bypass\//,
      use: { ...devices['Desktop Safari'] },
    },
  ],
})

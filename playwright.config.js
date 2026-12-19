import { defineConfig, devices } from '@playwright/test'

// E2E tests run the real app in a real browser against the real DummyJSON API.
// First time: `npx playwright install chromium`. Then: `npm run e2e`.
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'on-first-retry', // a step-by-step recording when a test fails in CI
  },
  // Builds the app and serves the production build, like a real deployment.
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})

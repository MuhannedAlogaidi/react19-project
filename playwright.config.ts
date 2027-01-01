import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

// Local runs can point at another Chromium (PW_CHROMIUM_PATH) when the
// Playwright download is not available. CI uses Playwright's own browser.
const executablePath = process.env.PW_CHROMIUM_PATH;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        ...(executablePath && {
          launchOptions: { executablePath, args: ['--no-sandbox', '--disable-gpu'] },
        }),
      },
    },
    {
      name: 'phone',
      use: {
        ...devices['Pixel 7'],
        ...(executablePath && {
          launchOptions: { executablePath, args: ['--no-sandbox', '--disable-gpu'] },
        }),
      },
    },
  ],
  // The E2E build: the real router with the in-page mock API, served as static files.
  webServer: {
    command: `npm run build:e2e && npx vite preview --outDir dist-e2e --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});

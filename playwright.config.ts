import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4374';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 2,
  // On CI, failures also appear as annotations on the pull request.
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL,
    channel: process.platform === 'win32' ? 'chrome' : undefined,
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 5'], viewport: { width: 360, height: 800 } },
    },
  ],
  webServer: {
    command: 'node scripts/preview.mjs --port 4374',
    url: baseURL,
    timeout: 30_000,
    reuseExistingServer: false,
  },
});

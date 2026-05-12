import { defineConfig, devices } from '@playwright/test';
import { loadRuntimeConfig } from './src/config/env';
import { existsSync } from 'fs';

const runtime = loadRuntimeConfig();
const systemChromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browserMatrix = process.env.BROWSER_MATRIX ?? 'chromium';
const uiTestMatch = ['tests/ui/**/*.spec.ts', 'tests/hybrid/**/*.spec.ts'];

const chromiumProject = {
  name: 'chromium',
  testMatch: uiTestMatch,
  use: {
    ...devices['Desktop Chrome'],
    ...(existsSync(systemChromePath)
      ? { channel: 'chrome' as const, launchOptions: { executablePath: systemChromePath } }
      : {})
  }
};

const crossBrowserProjects =
  browserMatrix === 'full'
    ? [
        chromiumProject,
        {
          name: 'firefox',
          testMatch: uiTestMatch,
          use: devices['Desktop Firefox']
        },
        {
          name: 'webkit',
          testMatch: uiTestMatch,
          use: devices['Desktop Safari']
        },
        {
          name: 'mobile-chrome',
          testMatch: uiTestMatch,
          use: devices['Pixel 5']
        }
      ]
    : [chromiumProject];

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  fullyParallel: true,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'artifacts/reports/results.json' }]
  ],
  use: {
    baseURL: runtime.uiBaseUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000
  },
  projects: [
    ...crossBrowserProjects,
    {
      name: 'api-only',
      testMatch: ['tests/api/**/*.spec.ts']
    }
  ]
});

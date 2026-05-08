import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './src/setup',
  retries: 0,
  reporter: [['list']],
  use: {
    trace: 'off',
    screenshot: 'off',
    video: 'off'
  }
});

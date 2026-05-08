import { test as setup } from '@playwright/test';
import { STORAGE_STATES } from '@config/constants';
import { TestAutomationPlaygroundPage } from '@pages/app/test-automation-playground.page';
import fs from 'fs';
import path from 'path';

setup('create admin storage state', async ({ page }) => {
  fs.mkdirSync(path.dirname(STORAGE_STATES.admin), { recursive: true });
  const playgroundPage = new TestAutomationPlaygroundPage(page);
  await playgroundPage.open();
  await playgroundPage.expectLoaded();
  await page.context().storageState({ path: STORAGE_STATES.admin });
});

setup('create user storage state', async ({ page }) => {
  fs.mkdirSync(path.dirname(STORAGE_STATES.user), { recursive: true });
  const playgroundPage = new TestAutomationPlaygroundPage(page);
  await playgroundPage.open();
  await playgroundPage.expectLoaded();
  await page.context().storageState({ path: STORAGE_STATES.user });
});

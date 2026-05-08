// scenarioId: UI_PLAYGROUND_FILES_001
// sourceRef: apptesting.pl#files
// scenarioId: UI_PLAYGROUND_DYNAMIC_001
// sourceRef: apptesting.pl#dynamic
// scenarioId: UI_PLAYGROUND_BROKEN_001
// sourceRef: apptesting.pl#broken

import { test, expect } from '@fixtures/base.fixture';

test.describe('@ui @smoke playground files dynamic and broken elements', () => {
  test('[ui] UI_PLAYGROUND_FILES_001 - validates file operations through wrappers', async ({ playgroundPage, page }) => {
    await playgroundPage.verifyFiles();
    await expect(page.getByRole('heading', { name: 'File Operations Testing' })).toBeVisible();
  });

  test('[ui] UI_PLAYGROUND_DYNAMIC_001 - validates dynamic content through wrappers', async ({ playgroundPage, page }) => {
    await playgroundPage.verifyDynamicContent();
    await expect(page.getByRole('heading', { name: 'Dynamic Content Testing' })).toBeVisible();
  });

  test('[ui] UI_PLAYGROUND_BROKEN_001 - validates broken element handling through wrappers', async ({
    playgroundPage,
    page
  }) => {
    await playgroundPage.verifyBrokenElements();
    await expect(page.getByRole('heading', { name: 'Broken Elements Testing' })).toBeVisible();
  });
});

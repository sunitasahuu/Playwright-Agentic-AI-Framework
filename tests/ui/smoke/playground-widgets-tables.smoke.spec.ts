// scenarioId: UI_PLAYGROUND_WIDGETS_001
// sourceRef: apptesting.pl#widgets
// scenarioId: UI_PLAYGROUND_TABLES_001
// sourceRef: apptesting.pl#tables

import { test, expect } from '@fixtures/base.fixture';

test.describe('@ui @smoke playground widgets and tables', () => {
  test('[ui] UI_PLAYGROUND_WIDGETS_001 - validates widget controls through wrappers', async ({ playgroundPage, page }) => {
    await playgroundPage.verifyWidgets();
    await expect(page.getByRole('heading', { name: 'Widgets Testing' })).toBeVisible();
  });

  test('[ui] UI_PLAYGROUND_TABLES_001 - validates table controls through wrappers', async ({ playgroundPage, page }) => {
    await playgroundPage.verifyTables();
    await expect(page.getByRole('heading', { name: 'Tables Testing' })).toBeVisible();
  });
});

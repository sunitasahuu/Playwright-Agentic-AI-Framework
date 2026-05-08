// scenarioId: UI_PLAYGROUND_ALERTS_001
// sourceRef: apptesting.pl#alerts
// scenarioId: UI_PLAYGROUND_WINDOWS_001
// sourceRef: apptesting.pl#windows

import { test, expect } from '@fixtures/base.fixture';

test.describe('@ui @smoke playground alerts and windows', () => {
  test('[ui] UI_PLAYGROUND_ALERTS_001 - validates alert controls through wrappers', async ({ playgroundPage, page }) => {
    await playgroundPage.verifyAlerts();
    await expect(page.getByRole('heading', { name: 'Alerts Testing' })).toBeVisible();
  });

  test('[ui] UI_PLAYGROUND_WINDOWS_001 - validates window and iframe controls through wrappers', async ({
    playgroundPage,
    page
  }) => {
    await playgroundPage.verifyWindows();
    await expect(page.getByRole('heading', { name: 'Windows Testing' })).toBeVisible();
  });
});

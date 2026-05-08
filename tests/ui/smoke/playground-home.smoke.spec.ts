// scenarioId: UI_PLAYGROUND_HOME_001
// sourceRef: apptesting.pl#home

import { test, expect } from '@fixtures/base.fixture';

test.describe('@ui @smoke test automation playground', () => {
  test('[ui] UI_PLAYGROUND_HOME_001 - playground home loads', async ({ playgroundPage, page }) => {
    await playgroundPage.open();
    await playgroundPage.expectLoaded();

    await expect(page.locator('body')).toContainText(/test|automation|playground/i);
  });
});

// scenarioId: UI_PLAYGROUND_FORMS_001
// sourceRef: apptesting.pl#forms
// scenarioId: UI_PLAYGROUND_INTERACTIONS_001
// sourceRef: apptesting.pl#interactions

import { test, expect } from '@fixtures/base.fixture';

test.describe('@ui @smoke playground forms and interactions', () => {
  test('[ui] UI_PLAYGROUND_FORMS_001 - validates form controls through wrappers', async ({ playgroundPage, page }) => {
    await playgroundPage.verifyForms();
    await expect(page.getByRole('heading', { name: 'Forms Testing' })).toBeVisible();
  });

  test('[ui] UI_PLAYGROUND_INTERACTIONS_001 - validates interaction controls through wrappers', async ({
    playgroundPage,
    page
  }) => {
    await playgroundPage.verifyInteractions();
    await expect(page.getByRole('heading', { name: 'Interactions Testing' })).toBeVisible();
  });
});

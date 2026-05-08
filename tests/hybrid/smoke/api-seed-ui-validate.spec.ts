import { test, expect } from '@fixtures/base.fixture';

test.describe('@hybrid @smoke api seed ui validate', () => {
  test('login by API then validate playground UI is reachable', async ({ page, runtime, authClient, playgroundPage }) => {
    const tokenSet = await authClient.login(runtime.apiUsername, runtime.apiPassword);
    expect(tokenSet.accessToken.length).toBeGreaterThan(20);

    await playgroundPage.open();
    await playgroundPage.expectLoaded();
    await expect(page).toHaveURL(new RegExp(runtime.uiBaseUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  });
});

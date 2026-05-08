import { test, expect } from '@fixtures/base.fixture';
import { expectJsonResponse } from '@utils/assertions';

test.describe('@api @smoke auth', () => {
  test('login and fetch current profile', async ({ runtime, authClient }) => {
    const tokenSet = await authClient.login(runtime.apiUsername, runtime.apiPassword);
    expect(tokenSet.accessToken.length).toBeGreaterThan(20);
    expect(tokenSet.refreshToken.length).toBeGreaterThan(20);

    const me = await authClient.me(tokenSet.accessToken);
    await expectJsonResponse(me, 200);

    const profile = await me.json();
    expect(profile.username).toBe(runtime.apiUsername);
  });
});

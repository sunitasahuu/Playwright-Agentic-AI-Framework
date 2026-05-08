import { test, expect } from '@fixtures/base.fixture';
import { buildUserPayload } from '@data/factories/user.factory';
import { expectJsonResponse } from '@utils/assertions';

test.describe('@api @regression users', () => {
  test('create, update, and delete user', async ({ usersClient }) => {
    const payload = buildUserPayload();

    const create = await usersClient.create(payload);
    await expectJsonResponse(create, 201);
    const created = await create.json();
    expect(created.username).toBe(payload.username);

    const update = await usersClient.update(created.id, { firstName: 'Updated' });
    await expectJsonResponse(update, 200);
    const updated = await update.json();
    expect(updated.firstName).toBe('Updated');

    const remove = await usersClient.delete(created.id);
    await expectJsonResponse(remove, 200);
  });
});

import { uniqueName } from '@utils/random';

export function buildUserPayload(): Record<string, unknown> {
  const username = uniqueName('pw-user');
  return {
    firstName: 'Playwright',
    lastName: 'User',
    age: 30,
    email: `${username}@example.com`,
    phone: '+91-9999999999',
    username,
    password: 'Password123!'
  };
}

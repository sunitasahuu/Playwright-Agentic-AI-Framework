import { test as base } from '@playwright/test';
import { STORAGE_STATES } from '@config/constants';

type RoleFixtures = {
  adminStatePath: string;
  userStatePath: string;
};

export const roleTest = base.extend<RoleFixtures>({
  adminStatePath: async ({}, use) => {
    await use(STORAGE_STATES.admin);
  },
  userStatePath: async ({}, use) => {
    await use(STORAGE_STATES.user);
  }
});

export const TAGS = {
  smoke: '@smoke',
  sanity: '@sanity',
  regression: '@regression',
  contract: '@contract',
  api: '@api',
  ui: '@ui',
  hybrid: '@hybrid'
} as const;

export const STORAGE_STATES = {
  admin: 'artifacts/auth/admin.storageState.json',
  user: 'artifacts/auth/user.storageState.json'
} as const;

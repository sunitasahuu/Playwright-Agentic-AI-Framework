import * as dotenv from 'dotenv';
import fs from 'fs';

export type TestEnv = 'local' | 'qa' | 'stage';

export interface RuntimeConfig {
  testEnv: TestEnv;
  uiBaseUrl: string;
  apiBaseUrl: string;
  apiUsername: string;
  apiPassword: string;
  requestTimeoutMs: number;
  defaultBrowser: string;
  adminUsername: string;
  adminPassword: string;
  userUsername: string;
  userPassword: string;
}

export function loadRuntimeConfig(): RuntimeConfig {
  const shellEnv = { ...process.env };
  dotenv.config();

  const testEnv = resolveTestEnv(shellEnv);
  loadEnvironmentFile(testEnv, shellEnv);

  const requestTimeoutMs = Number(process.env.REQUEST_TIMEOUT_MS || '30000');
  if (!Number.isFinite(requestTimeoutMs) || requestTimeoutMs <= 0) {
    throw new Error('REQUEST_TIMEOUT_MS must be a positive number');
  }

  return {
    testEnv,
    uiBaseUrl: mustGet('UI_BASE_URL'),
    apiBaseUrl: mustGet('API_BASE_URL'),
    apiUsername: mustGet('API_USERNAME'),
    apiPassword: mustGet('API_PASSWORD'),
    requestTimeoutMs,
    defaultBrowser: process.env.DEFAULT_BROWSER || 'chromium',
    adminUsername: mustGet('ADMIN_USERNAME'),
    adminPassword: mustGet('ADMIN_PASSWORD'),
    userUsername: mustGet('USER_USERNAME'),
    userPassword: mustGet('USER_PASSWORD')
  };
}

function resolveTestEnv(shellEnv: NodeJS.ProcessEnv): TestEnv {
  const value = shellEnv.TEST_ENV ?? shellEnv.test_env ?? process.env.TEST_ENV ?? process.env.test_env ?? 'local';

  if (!isTestEnv(value)) {
    throw new Error(`TEST_ENV must be one of: local, qa, stage. Received: ${value}`);
  }

  process.env.TEST_ENV = value;
  return value;
}

function loadEnvironmentFile(testEnv: TestEnv, shellEnv: NodeJS.ProcessEnv): void {
  const envFile = `.env.${testEnv}`;
  if (!fs.existsSync(envFile)) return;

  dotenv.config({ path: envFile, override: true });

  for (const [key, value] of Object.entries(shellEnv)) {
    if (value !== undefined) process.env[key] = value;
  }

  process.env.TEST_ENV = shellEnv.TEST_ENV ?? shellEnv.test_env ?? testEnv;
}

function mustGet(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function isTestEnv(value: string): value is TestEnv {
  return ['local', 'qa', 'stage'].includes(value);
}

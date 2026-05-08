import * as dotenv from 'dotenv';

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
  dotenv.config();
  const requestTimeoutMs = Number(process.env.REQUEST_TIMEOUT_MS || '30000');
  if (!Number.isFinite(requestTimeoutMs) || requestTimeoutMs <= 0) {
    throw new Error('REQUEST_TIMEOUT_MS must be a positive number');
  }

  const testEnv = process.env.TEST_ENV || 'local';
  if (!isTestEnv(testEnv)) {
    throw new Error(`TEST_ENV must be one of: local, qa, stage. Received: ${testEnv}`);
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

function mustGet(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function isTestEnv(value: string): value is TestEnv {
  return ['local', 'qa', 'stage'].includes(value);
}

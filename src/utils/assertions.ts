import { expect, APIResponse } from '@playwright/test';

export async function expectJsonResponse(response: APIResponse, expectedStatus = 200): Promise<void> {
  expect(response.status()).toBe(expectedStatus);
  expect(response.headers()['content-type']).toContain('application/json');
}

export async function expectJsonArrayProperty(
  response: APIResponse,
  propertyName: string,
  minimumLength = 1
): Promise<Record<string, unknown>> {
  await expectJsonResponse(response);
  const body = (await response.json()) as Record<string, unknown>;
  const value = body[propertyName];
  expect(Array.isArray(value)).toBe(true);
  expect((value as unknown[]).length).toBeGreaterThanOrEqual(minimumLength);
  return body;
}

export async function expectJsonProperty<T>(
  response: APIResponse,
  propertyName: string,
  expectedValue: T
): Promise<Record<string, unknown>> {
  await expectJsonResponse(response);
  const body = (await response.json()) as Record<string, unknown>;
  expect(body[propertyName]).toBe(expectedValue);
  return body;
}

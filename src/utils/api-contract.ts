import { expect } from '@playwright/test';
import Ajv, { type Schema } from 'ajv';

const ajv = new Ajv({ allErrors: true, strict: false });

export function expectToMatchSchema(payload: unknown, schema: Schema): void {
  const validate = ajv.compile(schema);
  const isValid = validate(payload);

  expect(validate.errors ?? [], JSON.stringify(validate.errors, null, 2)).toEqual([]);
  expect(isValid).toBe(true);
}

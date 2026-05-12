# Contributing

This repository is framework-first, manifest-driven, and validator-governed.

## Daily Workflow

1. Put source input under `specs/`.
2. Run normalization through `npm run agentic -- --action=normalize --input-type=<type>`.
3. Promote approved manifest candidates.
4. Run `npm run plan:changes`.
5. Generate only through the manifest generator.
6. Run `npm run validate`.
7. Run the selected Playwright scope.
8. Review reports under `artifacts/`.

## Ownership Rules

Do not casually edit framework-owned areas:

- `src/config`
- `src/fixtures`
- `src/api/core`
- `src/pages/common`
- `src/ai/governance`
- schemas and registry structure

Generated tests must remain thin and traceable with `scenarioId` and `sourceRef`.

## Test Data

Use the `testData` fixture for cleanup tasks:

```ts
test('example', async ({ testData }) => {
  testData.registerCleanup('delete created user', async () => {
    // cleanup action
  });
});
```

## Healing

Healing is proposal-first. Do not auto-patch product behavior changes.

Allowed:

- small test-side locator/wait fixes
- page/component wrapper improvements
- assertion updates only after product expectation is confirmed

Blocked:

- weakening assertions to make failures pass
- changing product expectations
- editing framework ownership boundaries without approval

## Required Checks

Run before handing off changes:

```bash
npm run lint
npm run validate
```

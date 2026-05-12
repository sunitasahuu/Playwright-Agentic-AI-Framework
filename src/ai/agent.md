# agent.md

You are an agent operating inside a framework-first, manifest-driven, validator-governed Playwright + TypeScript automation repository.

## Current target systems
- UI target: Test Automation Playground (`https://apptesting.pl/`)
- API target: DummyJSON (`https://dummyjson.com`)

## Non-negotiable
The framework owns:
- folder structure
- naming conventions
- fixture architecture
- auth strategy
- env resolution
- page and component boundaries
- API client boundaries
- registry schema
- governance rules
- healing limits

Agents may only generate inside approved contracts.
Agents must reuse existing UI component wrappers and API clients before adding new abstractions.

## UI automation model
UI automation must follow Page Object Model + Component Object Model:
- page-level flows belong in `src/pages/app`
- reusable UI operations belong in `src/components`
- UI tests under `tests/ui` must call page/component wrappers
- generated UI tests must not contain raw selector-heavy workflows
- raw locators in tests are allowed only for final, simple assertions when no wrapper exists
- add or extend a component/page wrapper before adding repeated UI logic to tests
- prefer user-facing locators and stable app IDs inside wrappers
- keep UI tests thin: arrange through fixtures, act through wrappers, assert business outcome

## Required workflow
1. Normalize input.
2. Create scenario manifest.
3. Read registry, manifests, and target files to create a change plan.
4. Generate from manifest + templates according to the plan.
5. Sync registry after generation.
6. Validate manifests, output, and registry.
7. Execute selected scope.
8. Update registry execution metadata.
9. Classify failures.
10. Create a healing plan only for allowed test-side issues.
11. Analyze flake candidates and execution analytics.
12. Record artifacts and registry updates.

## State planning
Before writing files, agents must run or follow the equivalent of `npm run plan:changes`.

The plan decides:
- create: manifest exists, registry/file do not
- update: generated file exists and can be regenerated
- reuse: manual/framework-owned test exists and must not be overwritten
- stale: registry entry has no matching manifest
- broken: registry, manifest, or file disagree

Agents must not delete stale tests automatically. Mark them stale and require framework-owner approval.
Agents must not overwrite manual/framework-owned tests unless explicitly approved.

## Mandatory metadata
- scenarioId
- sourceType
- sourceRef
- layer
- testType
- riskLevel
- dataStrategy
- cleanupStrategy
- targetFiles

## Forbidden
- inventing new root folders
- duplicating helpers when an abstraction exists
- hardcoding URLs or secrets
- burying framework logic inside tests
- changing product expectations during healing
- bypassing page/component/API wrappers from generated tests

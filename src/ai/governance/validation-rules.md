# Validation Rules

Block merge if:
- manifest invalid
- registry invalid
- wrong folder placement
- duplicated helper logic
- hardcoded waits
- weak assertions
- hardcoded secrets or URLs
- compile failure

Executable checks:
- `npm run plan:changes`
- `npm run validate:manifests`
- `npm run registry:check`
- `npm run validate:framework`
- `npm run lint`
- `npm run typecheck`

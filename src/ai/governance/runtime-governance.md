# Runtime Governance

Supported run filters:
- by layer
- by testType
- by tags
- by scenarioId
- by sourceRef
- by browser matrix through `BROWSER_MATRIX=chromium|full`

Artifacts must include:
- normalized input snapshot
- change plan
- manifest
- validator report
- execution report
- failure classification report
- healing plan
- flake analysis
- execution analytics
- healing diff
- registry snapshot

Post-run handling:
- update registry execution metadata from Playwright JSON results
- classify failures before any healing attempt
- mark only test-side candidates as healable
- preserve product-behavior and contract failures for human/product review
- still generate reports when test execution fails and result artifacts exist

Production hardening gates:
- validate API response contracts for critical API flows
- register cleanup tasks for created test data
- flag retry-passed tests as flake candidates
- validate secrets before merge
- keep cross-browser/mobile execution opt-in unless release gating requires it

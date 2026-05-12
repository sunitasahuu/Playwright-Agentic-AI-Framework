import fs from 'fs';
import path from 'path';

const classificationPath = process.argv[2] ?? 'artifacts/healing/failure-classification.json';
const outputDir = 'artifacts/healing';
const planPath = path.join(outputDir, 'healing-plan.json');
const markdownPath = path.join(outputDir, 'healing-plan.md');

if (!fs.existsSync(classificationPath)) {
  console.error(`[ERROR] Failure classification file not found: ${classificationPath}`);
  process.exit(1);
}

const classification = JSON.parse(fs.readFileSync(classificationPath, 'utf8'));
const healable = (classification.failures ?? []).filter(failure => failure.healingAllowed);
const blocked = (classification.failures ?? []).filter(failure => !failure.healingAllowed);

const plan = {
  plannedAt: new Date().toISOString(),
  sourceClassification: classificationPath,
  mode: 'proposal-only',
  summary: {
    totalFailures: (classification.failures ?? []).length,
    healable: healable.length,
    blocked: blocked.length
  },
  proposals: healable.map(toHealingProposal),
  blocked: blocked.map(failure => ({
    scenarioId: failure.scenarioId,
    title: failure.title,
    classification: failure.classification,
    reason: 'Healing is blocked by governance because this is not classified as a test-side candidate.',
    recommendedAction: failure.recommendedAction
  }))
};

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(planPath, JSON.stringify(plan, null, 2));
fs.writeFileSync(markdownPath, buildMarkdown(plan));

console.log(`[OK] Healing plan generated: ${planPath}`);

function toHealingProposal(failure) {
  return {
    scenarioId: failure.scenarioId,
    title: failure.title,
    file: failure.file,
    classification: failure.classification,
    allowedPatchScope: ['tests', 'src/pages', 'src/components'],
    blockedPatchScope: ['src/ai/governance', 'src/fixtures', 'src/api/core', 'src/config'],
    requiredValidation: ['npm run validate', `npx playwright test ${failure.file}`],
    recommendation: inferRecommendation(failure.error),
    originalError: failure.error,
    status: 'requires-human-or-agent-review-before-edit'
  };
}

function inferRecommendation(error) {
  const normalized = String(error).toLowerCase();

  if (/strict mode violation|locator/.test(normalized)) {
    return 'Inspect locator specificity and update the page/component wrapper with a stable user-facing locator.';
  }

  if (/waiting for.*visible|expect.*timeout|to be visible/.test(normalized)) {
    return 'Replace timing-sensitive behavior with a business-condition wait in the page/component wrapper.';
  }

  if (/to contain text|to have text/.test(normalized)) {
    return 'Check whether expected text changed; do not weaken assertion until product behavior is confirmed.';
  }

  return 'Review trace/screenshot and propose a minimal test-side patch without changing product expectations.';
}

function buildMarkdown(plan) {
  const lines = [
    '# Healing Plan',
    '',
    `**Planned At:** ${plan.plannedAt}`,
    `**Mode:** ${plan.mode}`,
    '',
    '## Summary',
    '',
    `- Total Failures: ${plan.summary.totalFailures}`,
    `- Healable: ${plan.summary.healable}`,
    `- Blocked: ${plan.summary.blocked}`,
    '',
    '## Proposals',
    '',
    '| Scenario | File | Recommendation |',
    '| --- | --- | --- |',
    ...plan.proposals.map(proposal =>
      [proposal.scenarioId ?? 'unknown', `\`${proposal.file}\``, escapeCell(proposal.recommendation)].join(' | ')
    ),
    '',
    '## Blocked',
    '',
    '| Scenario | Classification | Recommended Action |',
    '| --- | --- | --- |',
    ...plan.blocked.map(blocked =>
      [blocked.scenarioId ?? 'unknown', blocked.classification, escapeCell(blocked.recommendedAction)].join(' | ')
    )
  ];

  return `${lines.join('\n')}\n`;
}

function escapeCell(value) {
  return String(value).replace(/\|/g, '\\|').replace(/\n/g, '<br>');
}

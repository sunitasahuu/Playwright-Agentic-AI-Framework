import fs from 'fs';
import path from 'path';

const inputPath = process.argv[2] ?? 'artifacts/reports/results.json';
const outputDir = 'artifacts/healing';
const outputPath = path.join(outputDir, 'failure-classification.json');
const markdownPath = path.join(outputDir, 'failure-classification.md');

if (!fs.existsSync(inputPath)) {
  console.error(`[ERROR] Results file not found: ${inputPath}`);
  process.exit(1);
}

const results = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
const failures = [];

for (const suite of results.suites ?? []) {
  collectFailures(suite, failures);
}

const summary = failures.reduce(
  (accumulator, failure) => {
    accumulator[failure.classification] = (accumulator[failure.classification] ?? 0) + 1;
    return accumulator;
  },
  { total: failures.length }
);

const payload = {
  classifiedAt: new Date().toISOString(),
  sourceResults: inputPath,
  summary,
  failures
};

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(payload, null, 2));
fs.writeFileSync(markdownPath, buildMarkdown(payload));

console.log(`[OK] Classified ${failures.length} failure(s): ${outputPath}`);

function collectFailures(suite, output) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      const latestResult = test.results?.at(-1);
      const status = latestResult?.status ?? test.status ?? 'unknown';
      if (status === 'passed' || status === 'skipped') continue;

      const errorMessage = firstErrorMessage(latestResult);
      const classification = classifyFailure(errorMessage);

      output.push({
        scenarioId: scenarioIdFromTitle(spec.title),
        title: spec.title,
        project: test.projectName ?? 'unknown',
        file: spec.file,
        status,
        classification,
        healingAllowed: classification === 'test-side-candidate',
        recommendedAction: recommendedActionFor(classification),
        error: firstLine(errorMessage),
        attachments: attachmentsFrom(latestResult)
      });
    }
  }

  for (const childSuite of suite.suites ?? []) {
    collectFailures(childSuite, output);
  }
}

function classifyFailure(message) {
  const normalized = message.toLowerCase();

  if (/missing required environment variable|econnrefused|getaddrinfo|net::err|timeout.*connecting/.test(normalized)) {
    return 'environment-or-infrastructure';
  }

  if (/401|403|unauthorized|forbidden|login failed|auth/.test(normalized)) {
    return 'auth-or-permission';
  }

  if (/strict mode violation|locator|waiting for.*to be visible|waiting for.*to contain text|expect.*timeout/.test(normalized)) {
    return 'test-side-candidate';
  }

  if (/expected.*received|to have text|to contain text|to be|status.*expected/.test(normalized)) {
    return 'product-behavior-or-contract';
  }

  if (/fixture|beforeeach|aftereach|worker|browser has been closed/.test(normalized)) {
    return 'framework-or-test-environment';
  }

  return 'unknown-needs-review';
}

function recommendedActionFor(classification) {
  const actions = {
    'environment-or-infrastructure': 'Fix environment, base URL, network, browser, or secrets before retrying.',
    'auth-or-permission': 'Validate credentials, token flow, role fixture, and auth setup.',
    'test-side-candidate': 'Review locator/wait/assertion stability; healer may propose a minimal test-side patch.',
    'product-behavior-or-contract': 'Do not heal automatically; review as possible product or API contract change.',
    'framework-or-test-environment': 'Review fixture lifecycle, worker isolation, and framework setup.',
    'unknown-needs-review': 'Manual triage required before any healing attempt.'
  };

  return actions[classification];
}

function firstErrorMessage(result) {
  return result?.error?.message ?? result?.errors?.[0]?.message ?? '';
}

function firstLine(value) {
  return String(value).split('\n').find(Boolean) ?? '';
}

function scenarioIdFromTitle(title) {
  return title.match(/\b[A-Z][A-Z0-9_]+_\d{3}\b/)?.[0] ?? null;
}

function attachmentsFrom(result) {
  return (result?.attachments ?? []).map(attachment => ({
    name: attachment.name,
    contentType: attachment.contentType,
    path: attachment.path ?? null
  }));
}

function buildMarkdown(payload) {
  const lines = [
    '# Failure Classification',
    '',
    `**Classified At:** ${payload.classifiedAt}`,
    `**Total Failures:** ${payload.summary.total}`,
    '',
    '## Summary',
    '',
    ...Object.entries(payload.summary)
      .filter(([key]) => key !== 'total')
      .map(([key, value]) => `- ${key}: ${value}`),
    '',
    '## Failures',
    '',
    '| Scenario | Classification | Healing Allowed | File | Error |',
    '| --- | --- | --- | --- | --- |',
    ...payload.failures.map(failure =>
      [
        failure.scenarioId ?? 'unknown',
        failure.classification,
        failure.healingAllowed ? 'yes' : 'no',
        `\`${failure.file}\``,
        escapeCell(failure.error)
      ].join(' | ')
    )
  ];

  return `${lines.join('\n')}\n`;
}

function escapeCell(value) {
  return String(value).replace(/\|/g, '\\|').replace(/\n/g, '<br>');
}

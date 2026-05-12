import fs from 'fs';
import path from 'path';

const resultsPath = process.argv[2] ?? 'artifacts/reports/results.json';
const outputDir = 'artifacts/flakes';
const outputPath = path.join(outputDir, 'flake-analysis.json');
const markdownPath = path.join(outputDir, 'flake-analysis.md');

if (!fs.existsSync(resultsPath)) {
  console.error(`[ERROR] Results file not found: ${resultsPath}`);
  process.exit(1);
}

const results = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
const tests = [];

for (const suite of results.suites ?? []) {
  collectTests(suite, tests);
}

const candidates = tests.filter(test => test.retryCount > 0 || hasMixedRetryStatuses(test.statuses));
const payload = {
  analyzedAt: new Date().toISOString(),
  sourceResults: resultsPath,
  summary: {
    totalTests: tests.length,
    flakeCandidates: candidates.length
  },
  candidates
};

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(payload, null, 2));
fs.writeFileSync(markdownPath, buildMarkdown(payload));

console.log(`[OK] Flake analysis generated: ${outputPath}`);

function collectTests(suite, output) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      const statuses = (test.results ?? []).map(result => result.status ?? 'unknown');
      const finalStatus = statuses.at(-1) ?? test.status ?? 'unknown';
      output.push({
        scenarioId: spec.title.match(/\b[A-Z][A-Z0-9_]+_\d{3}\b/)?.[0] ?? null,
        title: spec.title,
        file: spec.file,
        project: test.projectName ?? 'unknown',
        finalStatus,
        statuses,
        retryCount: Math.max(0, statuses.length - 1),
        quarantineRecommended: statuses.length > 1 && finalStatus === 'passed'
      });
    }
  }

  for (const childSuite of suite.suites ?? []) {
    collectTests(childSuite, output);
  }
}

function hasMixedRetryStatuses(statuses) {
  return new Set(statuses).size > 1;
}

function buildMarkdown(payload) {
  const lines = [
    '# Flake Analysis',
    '',
    `**Analyzed At:** ${payload.analyzedAt}`,
    `**Total Tests:** ${payload.summary.totalTests}`,
    `**Flake Candidates:** ${payload.summary.flakeCandidates}`,
    '',
    '| Scenario | Project | Final Status | Retry Count | Quarantine Recommended | File |',
    '| --- | --- | --- | ---: | --- | --- |',
    ...payload.candidates.map(candidate =>
      [
        candidate.scenarioId ?? 'unknown',
        candidate.project,
        candidate.finalStatus,
        candidate.retryCount,
        candidate.quarantineRecommended ? 'yes' : 'no',
        `\`${candidate.file}\``
      ].join(' | ')
    )
  ];

  return `${lines.join('\n')}\n`;
}

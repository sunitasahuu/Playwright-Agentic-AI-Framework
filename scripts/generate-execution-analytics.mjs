import fs from 'fs';
import path from 'path';

const resultsPath = process.argv[2] ?? 'artifacts/reports/results.json';
const registryPath = 'src/ai/registry/test-registry.json';
const outputDir = 'artifacts/analytics';
const outputPath = path.join(outputDir, 'execution-analytics.json');
const markdownPath = path.join(outputDir, 'execution-analytics.md');

if (!fs.existsSync(resultsPath)) {
  console.error(`[ERROR] Results file not found: ${resultsPath}`);
  process.exit(1);
}

const results = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
const registry = fs.existsSync(registryPath) ? JSON.parse(fs.readFileSync(registryPath, 'utf8')) : null;
const rows = [];

for (const suite of results.suites ?? []) {
  collectRows(suite, rows);
}

const registryByScenario = new Map((registry?.generatedTests ?? []).map(entry => [entry.scenarioId, entry]));
const enrichedRows = rows.map(row => ({
  ...row,
  sourceRef: registryByScenario.get(row.scenarioId)?.sourceRef ?? null,
  layer: registryByScenario.get(row.scenarioId)?.layer ?? inferLayer(row.file)
}));

const payload = {
  generatedAt: new Date().toISOString(),
  sourceResults: resultsPath,
  summary: {
    total: enrichedRows.length,
    passed: enrichedRows.filter(row => row.status === 'passed').length,
    failed: enrichedRows.filter(row => row.status !== 'passed' && row.status !== 'skipped').length,
    skipped: enrichedRows.filter(row => row.status === 'skipped').length,
    durationMs: Math.round(results.stats?.duration ?? 0)
  },
  byLayer: groupCount(enrichedRows, row => row.layer ?? 'unknown'),
  byProject: groupCount(enrichedRows, row => row.project),
  slowest: [...enrichedRows].sort((a, b) => b.durationMs - a.durationMs).slice(0, 10),
  tests: enrichedRows
};

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(outputPath, JSON.stringify(payload, null, 2));
fs.writeFileSync(markdownPath, buildMarkdown(payload));

console.log(`[OK] Execution analytics generated: ${outputPath}`);

function collectRows(suite, output) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      const latestResult = test.results?.at(-1);
      output.push({
        scenarioId: spec.title.match(/\b[A-Z][A-Z0-9_]+_\d{3}\b/)?.[0] ?? null,
        title: spec.title,
        file: spec.file,
        project: test.projectName ?? 'unknown',
        status: latestResult?.status ?? test.status ?? 'unknown',
        durationMs: Math.round(latestResult?.duration ?? 0)
      });
    }
  }

  for (const childSuite of suite.suites ?? []) {
    collectRows(childSuite, output);
  }
}

function inferLayer(filePath) {
  if (filePath.includes('/api/')) return 'api';
  if (filePath.includes('/ui/')) return 'ui';
  if (filePath.includes('/hybrid/')) return 'hybrid';
  return 'unknown';
}

function groupCount(rows, keyFn) {
  return rows.reduce((accumulator, row) => {
    const key = keyFn(row);
    accumulator[key] = (accumulator[key] ?? 0) + 1;
    return accumulator;
  }, {});
}

function buildMarkdown(payload) {
  const lines = [
    '# Execution Analytics',
    '',
    `**Generated At:** ${payload.generatedAt}`,
    '',
    '## Summary',
    '',
    `- Total: ${payload.summary.total}`,
    `- Passed: ${payload.summary.passed}`,
    `- Failed: ${payload.summary.failed}`,
    `- Skipped: ${payload.summary.skipped}`,
    `- Duration: ${payload.summary.durationMs} ms`,
    '',
    '## By Layer',
    '',
    ...Object.entries(payload.byLayer).map(([key, value]) => `- ${key}: ${value}`),
    '',
    '## Slowest Tests',
    '',
    '| Scenario | Duration | Status | File |',
    '| --- | ---: | --- | --- |',
    ...payload.slowest.map(row =>
      [row.scenarioId ?? 'unknown', `${row.durationMs} ms`, row.status, `\`${row.file}\``].join(' | ')
    )
  ];

  return `${lines.join('\n')}\n`;
}

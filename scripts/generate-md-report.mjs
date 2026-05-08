import fs from 'fs';
import path from 'path';

const inputPath = process.argv[2] ?? 'artifacts/reports/results.json';
const outputPath = process.argv[3] ?? 'artifacts/reports/results.md';

if (!fs.existsSync(inputPath)) {
  console.error(`[ERROR] Results file not found: ${inputPath}`);
  process.exit(1);
}

const results = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
const rows = [];

for (const suite of results.suites ?? []) {
  collectSpecs(suite, rows);
}

const passed = rows.filter(row => row.status === 'passed').length;
const failed = rows.filter(row => row.status !== 'passed').length;
const durationMs = Math.round(results.stats?.duration ?? 0);
const startTime = results.stats?.startTime ?? new Date().toISOString();

const markdown = [
  '# Playwright Test Results',
  '',
  `**Started:** ${startTime}`,
  `**Duration:** ${durationMs} ms`,
  '',
  '## Summary',
  '',
  `- <span style="color: green; font-weight: 700;">Passed: ${passed}</span>`,
  `- <span style="color: red; font-weight: 700;">Failed: ${failed}</span>`,
  `- Total: ${rows.length}`,
  '',
  '## Results',
  '',
  '| Status | Project | Test | File | Duration | Error |',
  '| --- | --- | --- | --- | ---: | --- |',
  ...rows.map(row =>
    [
      statusBadge(row.status),
      escapeCell(row.project),
      escapeCell(row.title),
      `\`${row.file}\``,
      `${row.duration} ms`,
      escapeCell(row.error)
    ].join(' | ')
  )
].join('\n');

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${markdown}\n`);
console.log(`[OK] Markdown report generated: ${outputPath}`);

function collectSpecs(suite, output) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests ?? []) {
      const latestResult = test.results?.at(-1);
      const status = latestResult?.status ?? test.status ?? 'unknown';
      output.push({
        status,
        project: test.projectName ?? 'unknown',
        title: spec.title,
        file: spec.file,
        duration: Math.round(latestResult?.duration ?? 0),
        error: firstLine(latestResult?.error?.message ?? latestResult?.errors?.[0]?.message ?? '')
      });
    }
  }

  for (const childSuite of suite.suites ?? []) {
    collectSpecs(childSuite, output);
  }
}

function statusBadge(status) {
  if (status === 'passed') {
    return '<span style="color: green; font-weight: 700;">PASSED</span>';
  }
  return '<span style="color: red; font-weight: 700;">FAILED</span>';
}

function firstLine(value) {
  return value.split('\n').find(Boolean) ?? '';
}

function escapeCell(value) {
  return String(value).replace(/\|/g, '\\|').replace(/\n/g, '<br>');
}

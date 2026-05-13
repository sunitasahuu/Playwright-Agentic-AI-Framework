import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const allowedActions = new Set([
  'normalize',
  'promote',
  'plan',
  'generate',
  'validate',
  'run',
  'classify',
  'heal',
  'flakes',
  'analytics',
  'security',
  'report',
  'full'
]);
const allowedModes = new Set(['ui', 'api', 'hybrid', 'smoke', 'all']);
const allowedInputTypes = new Set(['openapi', 'story', 'jira', 'user-input', 'screenshot', 'none']);
const allowedStrategies = new Set(['auto', 'create', 'extend', 'reuse', 'plan-only', 'validate-only']);

const options = parseArgs(process.argv.slice(2));
const action = options.action ?? 'full';
const mode = options.mode ?? 'all';
const inputType = options.inputType ?? 'none';
const strategy = options.strategy ?? 'auto';
const testEnv = options.testEnv ?? options.test_env ?? options.env ?? process.env.TEST_ENV ?? process.env.test_env ?? 'local';

if (!allowedActions.has(action)) fail(`Unsupported action: ${action}`);
if (!allowedModes.has(mode)) fail(`Unsupported mode: ${mode}`);
if (!allowedInputTypes.has(inputType)) fail(`Unsupported input-type: ${inputType}`);
if (!allowedStrategies.has(strategy)) fail(`Unsupported strategy: ${strategy}`);

const env = {
  ...process.env,
  TEST_ENV: testEnv,
  test_env: testEnv,
  INPUT_TYPE: inputType,
  WRITE_STRATEGY: strategy
};

const runPlan = [];

if (['normalize', 'full'].includes(action) && inputType !== 'none') {
  runPlan.push(['node', [normalizerForInputType(inputType)]]);
}

if (['promote', 'generate', 'full'].includes(action) && inputType !== 'none') {
  runPlan.push([
    'node',
    ['scripts/promote-manifest-candidates.mjs', `--input-type=${inputType}`, `--strategy=${strategy}`]
  ]);
}

if (['plan', 'generate', 'full'].includes(action) || strategy === 'plan-only') {
  runPlan.push(['node', ['scripts/plan-changes.mjs']]);
}

if (['generate', 'full'].includes(action) && !['plan-only', 'validate-only'].includes(strategy)) {
  runPlan.push(['node', ['scripts/generate-from-manifests.mjs', `--strategy=${strategy}`]]);
  runPlan.push(['node', ['scripts/sync-registry.mjs']]);
}

if (['validate', 'full'].includes(action) || strategy === 'validate-only') {
  runPlan.push(['npm', ['run', 'validate']]);
}

if (['run', 'full'].includes(action) && !['plan-only', 'validate-only'].includes(strategy)) {
  runPlan.push(['npx', ['playwright', 'test', ...testArgsForMode(mode)], { kind: 'test' }]);
  runPlan.push(['node', ['scripts/update-registry-from-results.mjs'], { optionalResults: true }]);
  runPlan.push(['node', ['scripts/classify-failures.mjs'], { optionalResults: true }]);
  runPlan.push(['node', ['scripts/heal-failures.mjs'], { optionalFile: 'artifacts/healing/failure-classification.json' }]);
  runPlan.push(['node', ['scripts/analyze-flakes.mjs'], { optionalResults: true }]);
  runPlan.push(['node', ['scripts/generate-execution-analytics.mjs'], { optionalResults: true }]);
}

if (action === 'classify') {
  runPlan.push(['node', ['scripts/classify-failures.mjs']]);
}

if (action === 'heal') {
  runPlan.push(['node', ['scripts/heal-failures.mjs']]);
}

if (action === 'flakes') {
  runPlan.push(['node', ['scripts/analyze-flakes.mjs']]);
}

if (action === 'analytics') {
  runPlan.push(['node', ['scripts/generate-execution-analytics.mjs']]);
}

if (action === 'security') {
  runPlan.push(['node', ['scripts/validate-secrets.mjs']]);
}

if (['report', 'run', 'full'].includes(action)) {
  runPlan.push(['node', ['scripts/generate-md-report.mjs']]);
}

writeRunPlan({ action, mode, inputType, strategy, testEnv, commands: runPlan });

let finalStatus = 0;

for (const [command, args, options = {}] of runPlan) {
  if (options.optionalResults && !fs.existsSync('artifacts/reports/results.json')) {
    console.log(`[SKIP] ${command} ${args.join(' ')} (artifacts/reports/results.json not found)`);
    continue;
  }

  if (options.optionalFile && !fs.existsSync(options.optionalFile)) {
    console.log(`[SKIP] ${command} ${args.join(' ')} (${options.optionalFile} not found)`);
    continue;
  }

  console.log(`[RUN] ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, { stdio: 'inherit', env, shell: false });
  if (result.status !== 0) {
    if (options.kind === 'test') {
      finalStatus = result.status ?? 1;
      continue;
    }
    process.exit(result.status ?? 1);
  }
}

if (finalStatus !== 0) process.exit(finalStatus);

function parseArgs(args) {
  const parsed = {};
  for (const arg of args) {
    const [rawKey, ...rawValue] = arg.split('=');
    const key = rawKey.replace(/^--/, '').replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    parsed[key] = rawValue.join('=') || 'true';
  }
  return parsed;
}

function testArgsForMode(modeName) {
  if (modeName === 'ui') return ['tests/ui'];
  if (modeName === 'api') return ['tests/api'];
  if (modeName === 'hybrid') return ['tests/hybrid'];
  if (modeName === 'smoke') return ['--grep', '@smoke'];
  return [];
}

function normalizerForInputType(type) {
  const normalizers = {
    openapi: 'scripts/normalize-openapi.mjs',
    story: 'scripts/normalize-story.mjs',
    jira: 'scripts/normalize-jira.mjs',
    'user-input': 'scripts/normalize-user-input.mjs',
    screenshot: 'scripts/normalize-screenshot.mjs'
  };

  return normalizers[type];
}

function writeRunPlan(payload) {
  fs.mkdirSync('artifacts/plans', { recursive: true });
  fs.writeFileSync(path.join('artifacts/plans', 'agentic-run-plan.json'), JSON.stringify(payload, null, 2));
}

function fail(message) {
  console.error(`[ERROR] ${message}`);
  process.exit(1);
}

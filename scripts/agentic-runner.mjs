import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const allowedActions = new Set(['normalize', 'plan', 'generate', 'validate', 'run', 'report', 'full']);
const allowedModes = new Set(['ui', 'api', 'hybrid', 'smoke', 'all']);
const allowedInputTypes = new Set(['openapi', 'story', 'jira', 'user-input', 'none']);
const allowedStrategies = new Set(['auto', 'create', 'extend', 'reuse', 'plan-only', 'validate-only']);

const options = parseArgs(process.argv.slice(2));
const action = options.action ?? 'full';
const mode = options.mode ?? 'all';
const inputType = options.inputType ?? 'none';
const strategy = options.strategy ?? 'auto';
const testEnv = options.env ?? process.env.TEST_ENV ?? 'local';

if (!allowedActions.has(action)) fail(`Unsupported action: ${action}`);
if (!allowedModes.has(mode)) fail(`Unsupported mode: ${mode}`);
if (!allowedInputTypes.has(inputType)) fail(`Unsupported input-type: ${inputType}`);
if (!allowedStrategies.has(strategy)) fail(`Unsupported strategy: ${strategy}`);

const env = {
  ...process.env,
  TEST_ENV: testEnv,
  INPUT_TYPE: inputType,
  WRITE_STRATEGY: strategy
};

const runPlan = [];

if (['normalize', 'full'].includes(action) && inputType === 'openapi') {
  runPlan.push(['node', ['scripts/normalize-openapi.mjs']]);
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
  runPlan.push(['npx', ['playwright', 'test', ...testArgsForMode(mode)]]);
}

if (['report', 'run', 'full'].includes(action)) {
  runPlan.push(['node', ['scripts/generate-md-report.mjs']]);
}

writeRunPlan({ action, mode, inputType, strategy, testEnv, commands: runPlan });

for (const [command, args] of runPlan) {
  console.log(`[RUN] ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, { stdio: 'inherit', env, shell: false });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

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

function writeRunPlan(payload) {
  fs.mkdirSync('artifacts/plans', { recursive: true });
  fs.writeFileSync(path.join('artifacts/plans', 'agentic-run-plan.json'), JSON.stringify(payload, null, 2));
}

function fail(message) {
  console.error(`[ERROR] ${message}`);
  process.exit(1);
}

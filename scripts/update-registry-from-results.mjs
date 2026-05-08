import fs from 'fs';
import path from 'path';

const registryPath = 'src/ai/registry/test-registry.json';
const defaultResultsPath = 'artifacts/reports/results.json';
const resultsPath = process.argv[2] ?? defaultResultsPath;
const artifactDir = 'artifacts/execution';

if (!fs.existsSync(resultsPath)) {
  console.error(`[ERROR] Playwright JSON results file not found: ${resultsPath}`);
  process.exit(1);
}

const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
const results = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
const executedAt = new Date().toISOString();
const outcomes = collectOutcomes(results);

for (const entry of registry.generatedTests) {
  const outcome = outcomes.get(entry.scenarioId);
  if (!outcome) continue;

  entry.lastExecutedAt = executedAt;
  entry.lastStatus = outcome.status;
}

fs.mkdirSync(artifactDir, { recursive: true });
fs.writeFileSync(registryPath, JSON.stringify(registry, null, 2));
fs.writeFileSync(
  path.join(artifactDir, 'execution-registry-update.json'),
  JSON.stringify({ updatedAt: executedAt, updatedScenarioIds: [...outcomes.keys()] }, null, 2)
);

console.log(`[OK] Updated registry execution metadata for ${outcomes.size} scenario(s).`);

function collectOutcomes(playwrightResults) {
  const outcomesByScenario = new Map();
  visit(playwrightResults);
  return outcomesByScenario;

  function visit(node) {
    if (!node || typeof node !== 'object') return;

    if (typeof node.title === 'string') {
      const match = node.title.match(/\b[A-Z][A-Z0-9_]+_\d{3}\b/);
      if (match) {
        outcomesByScenario.set(match[0], { status: node.outcome ?? node.status ?? 'unknown' });
      }
    }

    for (const value of Object.values(node)) {
      if (Array.isArray(value)) {
        for (const item of value) visit(item);
      } else if (value && typeof value === 'object') {
        visit(value);
      }
    }
  }
}

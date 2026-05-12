import fs from 'fs';
import path from 'path';
import Ajv2020 from 'ajv/dist/2020.js';

const inputType = readOption('input-type') ?? process.env.INPUT_TYPE ?? 'none';
const strategy = readOption('strategy') ?? process.env.WRITE_STRATEGY ?? 'auto';
const candidateDir = path.resolve('artifacts/manifests');
const manifestDir = path.resolve('src/ai/manifests');
const summaryDir = path.resolve('artifacts/plans');
const schemaPath = path.resolve('src/ai/schemas/manifest.schema.json');
const allowedStrategies = new Set(['auto', 'create', 'extend', 'reuse', 'plan-only', 'validate-only']);

if (inputType === 'none') {
  console.log('[OK] No input type selected; manifest promotion skipped.');
  process.exit(0);
}

if (!allowedStrategies.has(strategy)) {
  fail(`Unsupported promotion strategy: ${strategy}`);
}

const candidatePath = path.join(candidateDir, `${inputType}-manifest-candidates.json`);
const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: false });
const validate = ajv.compile(schema);
const promotedAt = new Date().toISOString();
const summary = {
  promotedAt,
  inputType,
  strategy,
  candidateFile: path.relative(process.cwd(), candidatePath),
  create: [],
  update: [],
  reuse: [],
  skipped: [],
  conflicts: [],
  invalid: []
};

fs.mkdirSync(summaryDir, { recursive: true });

if (!fs.existsSync(candidatePath)) {
  writeSummary();
  console.log(`[OK] No manifest candidate file found for input-type=${inputType}; promotion skipped.`);
  process.exit(0);
}

const candidates = JSON.parse(fs.readFileSync(candidatePath, 'utf8'));
if (!Array.isArray(candidates)) {
  fail(`${path.relative(process.cwd(), candidatePath)} must contain an array of manifest candidates.`);
}

const activeManifestByScenario = readActiveManifestIndex();
const seenCandidates = new Set();

for (const candidate of candidates) {
  if (!validate(candidate)) {
    summary.invalid.push({
      scenarioId: candidate?.scenarioId ?? null,
      errors: (validate.errors ?? []).map(error => `${error.instancePath || '/'} ${error.message}`)
    });
    continue;
  }

  if (seenCandidates.has(candidate.scenarioId)) {
    summary.invalid.push({
      scenarioId: candidate.scenarioId,
      errors: ['duplicate scenarioId in candidate file']
    });
    continue;
  }
  seenCandidates.add(candidate.scenarioId);

  const existing = activeManifestByScenario.get(candidate.scenarioId);
  const existingFile = existing?.filePath;
  const targetFile = existingFile ?? path.join(manifestDir, `${candidate.scenarioId.toLowerCase().replaceAll('_', '.')}.json`);
  const relativeTarget = path.relative(process.cwd(), targetFile);

  if (existing && existing.manifest.sourceRef !== candidate.sourceRef) {
    summary.conflicts.push({
      scenarioId: candidate.scenarioId,
      targetFile: relativeTarget,
      existingSourceRef: existing.manifest.sourceRef,
      candidateSourceRef: candidate.sourceRef,
      reason: 'scenarioId already belongs to a different sourceRef'
    });
    continue;
  }

  if (strategy === 'reuse' || strategy === 'plan-only' || strategy === 'validate-only') {
    summary.reuse.push({
      scenarioId: candidate.scenarioId,
      targetFile: relativeTarget,
      action: existingFile ? 'reuse existing active manifest' : 'candidate validated; active manifest not written'
    });
    continue;
  }

  if (strategy === 'create' && existingFile) {
    summary.skipped.push({
      scenarioId: candidate.scenarioId,
      targetFile: relativeTarget,
      reason: 'active manifest already exists'
    });
    continue;
  }

  fs.mkdirSync(path.dirname(targetFile), { recursive: true });
  fs.writeFileSync(targetFile, `${JSON.stringify(candidate, null, 2)}\n`);

  summary[existingFile ? 'update' : 'create'].push({
    scenarioId: candidate.scenarioId,
    targetFile: relativeTarget
  });
}

writeSummary();

if (summary.invalid.length > 0) {
  for (const invalid of summary.invalid) {
    console.error(`[ERROR] ${invalid.scenarioId ?? 'unknown candidate'}: ${invalid.errors.join('; ')}`);
  }
  process.exit(1);
}

console.log(
  `[OK] Promoted manifest candidates: create=${summary.create.length}, update=${summary.update.length}, reuse=${summary.reuse.length}, skipped=${summary.skipped.length}, conflicts=${summary.conflicts.length}, invalid=${summary.invalid.length}`
);

function readActiveManifestIndex() {
  const index = new Map();
  if (!fs.existsSync(manifestDir)) return index;

  for (const file of fs.readdirSync(manifestDir).filter(name => name.endsWith('.json')).sort()) {
    const filePath = path.join(manifestDir, file);
    const manifest = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    index.set(manifest.scenarioId, { filePath, manifest });
  }

  return index;
}

function writeSummary() {
  fs.writeFileSync(path.join(summaryDir, 'manifest-promotion-summary.json'), JSON.stringify(summary, null, 2));
}

function readOption(name) {
  const prefix = `--${name}=`;
  return process.argv.find(arg => arg.startsWith(prefix))?.slice(prefix.length);
}

function fail(message) {
  console.error(`[ERROR] ${message}`);
  process.exit(1);
}

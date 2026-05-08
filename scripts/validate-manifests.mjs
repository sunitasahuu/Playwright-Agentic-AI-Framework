import fs from 'fs';
import path from 'path';
import Ajv2020 from 'ajv/dist/2020.js';

const manifestDir = path.resolve('src/ai/manifests');
const schemaPath = path.resolve('src/ai/schemas/manifest.schema.json');
const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: false });
const validate = ajv.compile(schema);

const files = fs
  .readdirSync(manifestDir)
  .filter(file => file.endsWith('.json'))
  .sort();

let hasError = false;
const seenScenarioIds = new Set();

function fail(message) {
  console.error(`[ERROR] ${message}`);
  hasError = true;
}

function expectedTargetPrefix(manifest) {
  return `tests/${manifest.layer}/${manifest.testType}/`;
}

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    fail(`${path.relative(process.cwd(), filePath)} is not valid JSON: ${error.message}`);
    return null;
  }
}

for (const file of files) {
  const absolutePath = path.join(manifestDir, file);
  const payload = readJson(absolutePath);
  if (!payload) continue;

  if (!validate(payload)) {
    for (const error of validate.errors ?? []) {
      fail(`${file} schema violation at ${error.instancePath || '/'}: ${error.message}`);
    }
    continue;
  }

  if (seenScenarioIds.has(payload.scenarioId)) {
    fail(`${file} duplicates scenarioId ${payload.scenarioId}`);
  }
  seenScenarioIds.add(payload.scenarioId);

  if (!/^[A-Z][A-Z0-9_]+_\d{3}$/.test(payload.scenarioId)) {
    fail(`${file} scenarioId must use deterministic uppercase format ending in _NNN`);
  }

  const expectedPrefix = expectedTargetPrefix(payload);
  for (const targetFile of payload.targetFiles) {
    if (!targetFile.startsWith(expectedPrefix)) {
      fail(`${file} target ${targetFile} must be under ${expectedPrefix}`);
    }

    if (!targetFile.endsWith(`.${payload.testType}.spec.ts`)) {
      fail(`${file} target ${targetFile} must end with .${payload.testType}.spec.ts`);
    }

    if (!fs.existsSync(targetFile)) {
      fail(`${file} target ${targetFile} does not exist`);
      continue;
    }

    const content = fs.readFileSync(targetFile, 'utf8');
    if (!content.includes(payload.scenarioId)) {
      fail(`${file} target ${targetFile} must contain scenarioId ${payload.scenarioId}`);
    }

    if (!content.includes(payload.sourceRef)) {
      fail(`${file} target ${targetFile} must contain sourceRef ${payload.sourceRef}`);
    }
  }
}

if (hasError) process.exit(1);
console.log(`[OK] Validated ${files.length} manifest file(s) against schema and framework rules.`);

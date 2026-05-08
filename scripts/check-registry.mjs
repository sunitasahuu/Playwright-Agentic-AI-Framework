import fs from 'fs';
import path from 'path';
import Ajv2020 from 'ajv/dist/2020.js';

const registryPath = 'src/ai/registry/test-registry.json';
const schemaPath = 'src/ai/schemas/test-registry.schema.json';
const manifestDir = 'src/ai/manifests';
const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: false });
const validate = ajv.compile(schema);

let hasError = false;

function fail(message) {
  console.error(`[ERROR] ${message}`);
  hasError = true;
}

if (!validate(registry)) {
  for (const error of validate.errors ?? []) {
    fail(`registry schema violation at ${error.instancePath || '/'}: ${error.message}`);
  }
}

const manifestByScenario = new Map();
for (const file of fs.readdirSync(manifestDir).filter(name => name.endsWith('.json'))) {
  const manifest = JSON.parse(fs.readFileSync(path.join(manifestDir, file), 'utf8'));
  manifestByScenario.set(manifest.scenarioId, manifest);
}

const seen = new Set();
for (const test of registry.generatedTests ?? []) {
  if (seen.has(test.scenarioId)) {
    fail(`Duplicate registry scenarioId ${test.scenarioId}`);
  }
  seen.add(test.scenarioId);

  const manifest = manifestByScenario.get(test.scenarioId);
  if (!manifest) {
    fail(`${test.scenarioId} has no matching manifest`);
    continue;
  }

  if (test.sourceRef !== manifest.sourceRef) {
    fail(`${test.scenarioId} sourceRef does not match manifest`);
  }

  if (test.layer !== manifest.layer) {
    fail(`${test.scenarioId} layer does not match manifest`);
  }

  if (!manifest.targetFiles.includes(test.filePath)) {
    fail(`${test.scenarioId} filePath ${test.filePath} is not listed in manifest targetFiles`);
  }

  if (!fs.existsSync(test.filePath)) {
    fail(`${test.scenarioId} filePath ${test.filePath} does not exist`);
    continue;
  }

  const content = fs.readFileSync(test.filePath, 'utf8');
  if (!content.includes(test.scenarioId)) {
    fail(`${test.filePath} does not contain scenarioId ${test.scenarioId}`);
  }
  if (!content.includes(test.sourceRef)) {
    fail(`${test.filePath} does not contain sourceRef ${test.sourceRef}`);
  }
}

if (hasError) process.exit(1);
console.log(`[OK] Registry contains ${registry.generatedTests.length} traceable test entries.`);

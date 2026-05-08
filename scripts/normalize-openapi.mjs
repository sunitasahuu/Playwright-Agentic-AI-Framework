import fs from 'fs';
import path from 'path';
import YAML from 'yaml';

const specDir = path.resolve('specs/openapi');
const outDir = path.resolve('artifacts/normalized-input');
const manifestOutDir = path.resolve('artifacts/manifests');
fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(manifestOutDir, { recursive: true });

const files = fs.existsSync(specDir)
  ? fs.readdirSync(specDir).filter(file => /\.(json|ya?ml)$/i.test(file)).sort()
  : [];
const operations = [];
const manifests = [];

for (const file of files) {
  const specPath = path.join(specDir, file);
  const spec = parseSpec(specPath);
  const paths = spec.paths ?? {};

  for (const [apiPath, pathItem] of Object.entries(paths)) {
    for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
      const operation = pathItem?.[method];
      if (!operation) continue;

      const normalized = normalizeOperation(file, method.toUpperCase(), apiPath, operation);
      operations.push(normalized);
      manifests.push(toManifest(normalized));
    }
  }
}

const summary = {
  normalizedAt: new Date().toISOString(),
  files,
  operationCount: operations.length,
  operations
};

fs.writeFileSync(path.join(outDir, 'openapi-normalized.json'), JSON.stringify(summary, null, 2));
fs.writeFileSync(path.join(manifestOutDir, 'openapi-manifest-candidates.json'), JSON.stringify(manifests, null, 2));
console.log(`[OK] Normalized ${operations.length} OpenAPI operation(s) from ${files.length} file(s).`);

function parseSpec(specPath) {
  const raw = fs.readFileSync(specPath, 'utf8');
  if (specPath.endsWith('.json')) return JSON.parse(raw);
  return YAML.parse(raw);
}

function normalizeOperation(file, method, apiPath, operation) {
  const resource = inferResource(apiPath);
  const testType = method === 'GET' ? 'smoke' : 'regression';
  const operationName = operation.operationId ?? `${method.toLowerCase()}${toPascalCase(apiPath)}`;

  return {
    sourceFile: file,
    sourceRef: `${file}#${operationName}`,
    method,
    path: apiPath,
    operationId: operationName,
    summary: operation.summary ?? operation.description ?? operationName,
    resource,
    clientFixture: `${resource}Client`,
    responseArrayProperty: resource,
    testType,
    riskLevel: operation['x-riskLevel'] ?? 'medium'
  };
}

function toManifest(operation) {
  const scenarioId = `API_${operation.resource.toUpperCase()}_${operation.method}_001`;
  const targetFeature = operation.resource;

  return {
    scenarioId,
    sourceType: 'openapi',
    sourceRef: operation.sourceRef,
    layer: 'api',
    testType: operation.testType,
    riskLevel: operation.riskLevel,
    dataStrategy: operation.method === 'GET' ? 'none' : 'factory',
    cleanupStrategy: operation.method === 'GET' ? 'none' : 'api-delete',
    api: {
      method: operation.method,
      path: operation.path,
      clientFixture: operation.clientFixture,
      operation: operation.method === 'GET' ? 'list' : methodToClientOperation(operation.method),
      expectedStatus: operation.method === 'POST' ? 201 : 200,
      responseArrayProperty: operation.responseArrayProperty,
      query: operation.method === 'GET' ? { limit: 10 } : undefined
    },
    targetFiles: [`tests/api/${operation.testType}/${targetFeature}.${operation.testType}.spec.ts`]
  };
}

function inferResource(apiPath) {
  const firstSegment = apiPath.split('/').filter(Boolean)[0] ?? 'users';
  if (['users', 'products', 'carts', 'posts'].includes(firstSegment)) return firstSegment;
  return 'users';
}

function methodToClientOperation(method) {
  if (method === 'POST') return 'create';
  if (method === 'PUT') return 'update';
  if (method === 'PATCH') return 'patchById';
  if (method === 'DELETE') return 'deleteById';
  return 'list';
}

function toPascalCase(value) {
  return value
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

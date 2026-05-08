import fs from 'fs';
import path from 'path';

const roots = ['src', 'tests', 'scripts'];
const artifactDir = 'artifacts/validator';
const ignoredDirs = new Set(['node_modules', 'playwright-report', 'test-results', 'artifacts', '.npm-cache']);
const findings = [];

function fail(filePath, rule, message) {
  findings.push({ filePath, rule, message });
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredDirs.has(entry.name)) files.push(...walk(fullPath));
      continue;
    }
    if (/\.(ts|mts|cts|js|mjs|json|md)$/.test(entry.name)) files.push(fullPath);
  }

  return files;
}

function assertNoForbiddenPatterns(filePath, content) {
  const rules = [
    {
      rule: 'no-hard-waits',
      pattern: /\bwaitForTimeout\s*\(/,
      message: 'Hard waits are not allowed; wait for a business condition instead.'
    },
    {
      rule: 'no-weak-assertions',
      pattern: /\.toBeTruthy\s*\(|\.toBeFalsy\s*\(/,
      message: 'Weak truthy/falsy assertions are not allowed; assert exact status, shape, value, or length.'
    },
    {
      rule: 'no-hardcoded-urls',
      pattern: /https?:\/\/(?!json-schema\.org)/,
      message: 'Hardcoded URLs must live in runtime config or source specs.'
    },
    {
      rule: 'no-hardcoded-secrets',
      pattern: /(password|token|secret|api[_-]?key)\s*[:=]\s*['"][^'"]+['"]/i,
      message: 'Secrets must come from environment variables or secret managers.'
    }
  ];

  for (const rule of rules) {
    if (filePath.endsWith('.md') && ['no-hardcoded-urls', 'no-hardcoded-secrets'].includes(rule.rule)) {
      continue;
    }
    if (rule.rule === 'no-hardcoded-secrets' && filePath.startsWith('src/data/factories/')) {
      continue;
    }
    if (rule.pattern.test(content)) {
      fail(filePath, rule.rule, rule.message);
    }
  }
}

function assertTestBoundaries(filePath, content) {
  if (!filePath.startsWith(`tests${path.sep}`)) return;

  const forbiddenInTests = [
    {
      rule: 'fixtures-own-api-context',
      pattern: /\brequest\.newContext\s*\(/,
      message: 'Tests must use the framework apiContext fixture instead of creating request contexts.'
    },
    {
      rule: 'fixtures-own-clients',
      pattern: /\bnew\s+(AuthClient|UsersClient)\s*\(/,
      message: 'Tests must use API client fixtures instead of constructing clients directly.'
    },
    {
      rule: 'config-owned-env',
      pattern: /\bprocess\.env\b|dotenv\.config\s*\(/,
      message: 'Tests must use the runtime fixture instead of direct environment access.'
    }
  ];

  for (const rule of forbiddenInTests) {
    if (rule.pattern.test(content)) {
      fail(filePath, rule.rule, rule.message);
    }
  }
}

for (const filePath of roots.flatMap(walk)) {
  const normalizedPath = filePath.split(path.sep).join('/');
  const content = fs.readFileSync(filePath, 'utf8');

  if (normalizedPath.endsWith('src/ai/schemas/manifest.schema.json')) continue;
  if (normalizedPath.endsWith('src/ai/schemas/test-registry.schema.json')) continue;

  assertNoForbiddenPatterns(normalizedPath, content);
  assertTestBoundaries(filePath, content);
}

fs.mkdirSync(artifactDir, { recursive: true });
fs.writeFileSync(
  path.join(artifactDir, 'framework-validation.json'),
  JSON.stringify({ validatedAt: new Date().toISOString(), findings }, null, 2)
);

if (findings.length > 0) {
  for (const finding of findings) {
    console.error(`[ERROR] ${finding.filePath} [${finding.rule}] ${finding.message}`);
  }
  process.exit(1);
}

console.log('[OK] Framework validation passed with no governance findings.');

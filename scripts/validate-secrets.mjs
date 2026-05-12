import fs from 'fs';
import path from 'path';

const roots = ['src', 'tests', 'scripts', 'specs'];
const ignoredDirs = new Set(['node_modules', 'artifacts', 'playwright-report', 'test-results', '.git', '.npm-cache']);
const findings = [];

for (const root of roots) {
  for (const filePath of walk(root)) {
    const content = fs.readFileSync(filePath, 'utf8');
    inspectFile(filePath.split(path.sep).join('/'), content);
  }
}

fs.mkdirSync('artifacts/security', { recursive: true });
fs.writeFileSync(
  'artifacts/security/secrets-validation.json',
  JSON.stringify({ validatedAt: new Date().toISOString(), findings }, null, 2)
);

if (findings.length > 0) {
  for (const finding of findings) {
    console.error(`[ERROR] ${finding.filePath} [${finding.rule}] ${finding.message}`);
  }
  process.exit(1);
}

console.log('[OK] Secret governance validation passed.');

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

    if (/\.(ts|mts|cts|js|mjs|json|md|yaml|yml|txt)$/.test(entry.name)) files.push(fullPath);
  }

  return files;
}

function inspectFile(filePath, content) {
  if (filePath.endsWith('scripts/validate-secrets.mjs')) return;
  if (filePath.startsWith('src/data/factories/')) return;
  if (filePath.includes('/README.md')) return;

  const rules = [
    {
      rule: 'hardcoded-secret-assignment',
      pattern: /\b(password|token|secret|api[_-]?key)\b\s*[:=]\s*['"][^'"]{8,}['"]/i,
      message: 'Potential secret assignment must come from environment variables or a secret manager.'
    },
    {
      rule: 'bearer-token-literal',
      pattern: /Bearer\s+[A-Za-z0-9._~+/-]{16,}/,
      message: 'Bearer tokens must not be committed.'
    },
    {
      rule: 'private-key-material',
      pattern: /-----BEGIN (RSA |EC |OPENSSH |)PRIVATE KEY-----/,
      message: 'Private key material must not be committed.'
    }
  ];

  for (const rule of rules) {
    if (rule.pattern.test(content)) {
      findings.push({ filePath, rule: rule.rule, message: rule.message });
    }
  }
}

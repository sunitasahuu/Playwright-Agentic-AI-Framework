import fs from 'fs';
import path from 'path';

export const normalizedInputDir = path.resolve('artifacts/normalized-input');
export const manifestCandidateDir = path.resolve('artifacts/manifests');

export function ensureNormalizerDirs() {
  fs.mkdirSync(normalizedInputDir, { recursive: true });
  fs.mkdirSync(manifestCandidateDir, { recursive: true });
}

export function readSourceFiles(sourceDir, extensions) {
  if (!fs.existsSync(sourceDir)) return [];

  const allowed = new Set(extensions.map(extension => extension.toLowerCase()));

  return fs
    .readdirSync(sourceDir)
    .filter(file => file.toLowerCase() !== 'readme.md')
    .filter(file => allowed.has(path.extname(file).toLowerCase()))
    .sort()
    .map(file => {
      const filePath = path.join(sourceDir, file);
      return {
        file,
        filePath,
        raw: fs.readFileSync(filePath, 'utf8')
      };
    });
}

export function writeJsonArtifact(directory, fileName, payload) {
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, fileName), JSON.stringify(payload, null, 2));
}

export function firstHeading(markdown, fallback) {
  const heading = markdown
    .split(/\r?\n/)
    .map(line => line.trim())
    .find(line => /^#{1,6}\s+/.test(line));

  return heading ? heading.replace(/^#{1,6}\s+/, '').trim() : fallback;
}

export function linesMatching(markdown, pattern) {
  return markdown
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => pattern.test(line))
    .map(line => line.replace(/^[-*]\s+/, '').trim());
}

export function inferPlaygroundArea(text) {
  const normalized = text.toLowerCase();
  const knownAreas = ['forms', 'interactions', 'widgets', 'tables', 'alerts', 'windows', 'files', 'dynamic', 'broken'];
  return knownAreas.find(area => normalized.includes(area)) ?? 'home';
}

export function toScenarioSlug(value) {
  return value
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toUpperCase();
}

export function toFeatureFileName(value) {
  return value
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

export function buildUiManifest({
  scenarioId,
  sourceType,
  sourceRef,
  testType = 'smoke',
  riskLevel = 'medium',
  area = 'home',
  expectedText = 'test|automation|playground',
  feature = 'playground'
}) {
  return {
    scenarioId,
    sourceType,
    sourceRef,
    layer: 'ui',
    testType,
    riskLevel,
    dataStrategy: 'none',
    cleanupStrategy: 'none',
    ui: {
      area,
      expectedText,
      openPath: area === 'home' ? '/' : `/pages/${area}.html`
    },
    targetFiles: [`tests/ui/${testType}/${feature}.${testType}.spec.ts`]
  };
}

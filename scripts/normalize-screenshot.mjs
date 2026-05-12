import fs from 'fs';
import path from 'path';
import {
  buildUiManifest,
  ensureNormalizerDirs,
  inferPlaygroundArea,
  manifestCandidateDir,
  normalizedInputDir,
  toFeatureFileName,
  toScenarioSlug,
  writeJsonArtifact
} from './normalizer-utils.mjs';

const sourceDir = path.resolve('specs/screenshots');
ensureNormalizerDirs();

const screenshots = readScreenshotFiles(sourceDir).map(normalizeScreenshot);
const manifests = screenshots.map(toManifest);

writeJsonArtifact(normalizedInputDir, 'screenshot-normalized.json', {
  normalizedAt: new Date().toISOString(),
  files: screenshots.map(screenshot => screenshot.sourceFile),
  screenshotCount: screenshots.length,
  screenshots
});
writeJsonArtifact(manifestCandidateDir, 'screenshot-manifest-candidates.json', manifests);

console.log(`[OK] Normalized ${screenshots.length} screenshot metadata file(s) from specs/screenshots.`);

function readScreenshotFiles(directory) {
  if (!fs.existsSync(directory)) return [];

  return fs
    .readdirSync(directory)
    .filter(file => file.toLowerCase() !== 'readme.md')
    .filter(file => /\.(json|md|txt|png|jpe?g|webp)$/i.test(file))
    .sort()
    .map(file => {
      const filePath = path.join(directory, file);
      const isImage = /\.(png|jpe?g|webp)$/i.test(file);
      return {
        file,
        filePath,
        isImage,
        raw: isImage ? '' : fs.readFileSync(filePath, 'utf8')
      };
    });
}

function normalizeScreenshot({ file, raw, isImage }) {
  if (file.endsWith('.json')) {
    const payload = JSON.parse(raw);
    const description = payload.description ?? payload.notes ?? payload.expectedText ?? '';

    return {
      sourceFile: file,
      sourceRef: `${file}#${toFeatureFileName(payload.name ?? 'screenshot')}`,
      name: payload.name ?? path.basename(file, path.extname(file)),
      area: inferPlaygroundArea(`${payload.area ?? ''}\n${description}`),
      expectedText: payload.expectedText ?? null,
      description,
      rawText: raw.trim()
    };
  }

  const name = path.basename(file, path.extname(file));
  const text = isImage ? name : raw;

  return {
    sourceFile: file,
    sourceRef: `${file}#${toFeatureFileName(name)}`,
    name,
    area: inferPlaygroundArea(text),
    expectedText: null,
    description: isImage ? 'Screenshot image without sidecar metadata.' : raw.trim(),
    rawText: raw.trim()
  };
}

function toManifest(screenshot, index) {
  const sequence = String(index + 1).padStart(3, '0');
  const areaSlug = toScenarioSlug(screenshot.area);

  return buildUiManifest({
    scenarioId: `UI_SCREENSHOT_${areaSlug}_${sequence}`,
    sourceType: 'screenshot',
    sourceRef: screenshot.sourceRef,
    testType: 'smoke',
    riskLevel: 'medium',
    area: screenshot.area,
    expectedText: screenshot.expectedText ?? (screenshot.area === 'home' ? 'test|automation|playground' : screenshot.area),
    feature: `screenshot-${toFeatureFileName(screenshot.area)}`
  });
}

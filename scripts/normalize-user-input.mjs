import path from 'path';
import {
  buildUiManifest,
  ensureNormalizerDirs,
  firstHeading,
  inferPlaygroundArea,
  manifestCandidateDir,
  normalizedInputDir,
  readSourceFiles,
  toFeatureFileName,
  toScenarioSlug,
  writeJsonArtifact
} from './normalizer-utils.mjs';

const sourceDir = path.resolve('specs/user-input');
ensureNormalizerDirs();

const files = readSourceFiles(sourceDir, ['.md', '.txt', '.json']);
const prompts = files.map(({ file, raw }) => normalizePrompt(file, raw));
const manifests = prompts.map(toManifest);

writeJsonArtifact(normalizedInputDir, 'user-input-normalized.json', {
  normalizedAt: new Date().toISOString(),
  files: files.map(({ file }) => file),
  promptCount: prompts.length,
  prompts
});
writeJsonArtifact(manifestCandidateDir, 'user-input-manifest-candidates.json', manifests);

console.log(`[OK] Normalized ${prompts.length} user input file(s) from specs/user-input.`);

function normalizePrompt(file, raw) {
  if (file.endsWith('.json')) {
    const payload = JSON.parse(raw);
    const text = payload.prompt ?? payload.instruction ?? payload.description ?? JSON.stringify(payload);

    return {
      sourceFile: file,
      sourceRef: `${file}#${toFeatureFileName(payload.title ?? 'user-input')}`,
      title: payload.title ?? path.basename(file, path.extname(file)),
      instruction: text,
      area: inferPlaygroundArea(text),
      riskLevel: normalizeRisk(payload.riskLevel),
      rawText: raw.trim()
    };
  }

  const title = firstHeading(raw, path.basename(file, path.extname(file)));

  return {
    sourceFile: file,
    sourceRef: `${file}#${toFeatureFileName(title)}`,
    title,
    instruction: raw.trim(),
    area: inferPlaygroundArea(raw),
    riskLevel: inferRisk(raw),
    rawText: raw.trim()
  };
}

function inferRisk(raw) {
  const match = raw.match(/risk\s*:\s*(critical|high|medium|low)/i);
  return normalizeRisk(match?.[1]);
}

function normalizeRisk(value) {
  const normalized = String(value ?? '').toLowerCase();
  return ['critical', 'high', 'medium', 'low'].includes(normalized) ? normalized : 'medium';
}

function toManifest(prompt, index) {
  const sequence = String(index + 1).padStart(3, '0');
  const areaSlug = toScenarioSlug(prompt.area);

  return buildUiManifest({
    scenarioId: `UI_USER_INPUT_${areaSlug}_${sequence}`,
    sourceType: 'user-input',
    sourceRef: prompt.sourceRef,
    testType: prompt.riskLevel === 'critical' || prompt.riskLevel === 'high' ? 'smoke' : 'regression',
    riskLevel: prompt.riskLevel,
    area: prompt.area,
    expectedText: prompt.area === 'home' ? 'test|automation|playground' : prompt.area,
    feature: `user-input-${toFeatureFileName(prompt.area)}`
  });
}

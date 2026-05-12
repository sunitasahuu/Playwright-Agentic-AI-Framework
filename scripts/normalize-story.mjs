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

const sourceDir = path.resolve('specs/stories');
ensureNormalizerDirs();

const files = readSourceFiles(sourceDir, ['.md']);
const stories = files.map(({ file, raw }) => normalizeStory(file, raw));
const manifests = stories.map(toManifest);

writeJsonArtifact(normalizedInputDir, 'story-normalized.json', {
  normalizedAt: new Date().toISOString(),
  files: files.map(({ file }) => file),
  storyCount: stories.length,
  stories
});
writeJsonArtifact(manifestCandidateDir, 'story-manifest-candidates.json', manifests);

console.log(`[OK] Normalized ${stories.length} story file(s) from specs/stories.`);

function normalizeStory(file, raw) {
  const title = firstHeading(raw, path.basename(file, path.extname(file)));
  const area = inferPlaygroundArea(`${title}\n${raw}`);

  return {
    sourceFile: file,
    sourceRef: `${file}#${toFeatureFileName(title)}`,
    title,
    area,
    narrative: parseStoryNarrative(raw),
    acceptanceCriteria: parseAcceptanceCriteria(raw),
    rawText: raw.trim()
  };
}

function parseStoryNarrative(raw) {
  const compact = raw.replace(/\s+/g, ' ').trim();
  const match = compact.match(/as an?\s+(.+?),?\s+i want\s+(.+?)\s+so that\s+(.+?)(?:\.|$)/i);
  if (!match) return null;

  return {
    actor: match[1].trim(),
    intent: match[2].trim(),
    outcome: match[3].trim()
  };
}

function parseAcceptanceCriteria(raw) {
  const lines = raw.split(/\r?\n/);
  const start = lines.findIndex(line => /acceptance criteria|ac:/i.test(line));
  if (start < 0) return [];

  return lines
    .slice(start + 1)
    .map(line => line.trim())
    .filter(line => /^[-*]\s+/.test(line))
    .map(line => line.replace(/^[-*]\s+/, '').trim());
}

function toManifest(story, index) {
  const areaSlug = toScenarioSlug(story.area);
  const sequence = String(index + 1).padStart(3, '0');

  return buildUiManifest({
    scenarioId: `UI_PLAYGROUND_${areaSlug}_${sequence}`,
    sourceType: 'story',
    sourceRef: story.sourceRef,
    testType: 'smoke',
    riskLevel: story.area === 'home' ? 'high' : 'medium',
    area: story.area,
    expectedText: story.area === 'home' ? 'test|automation|playground' : story.area,
    feature: `playground-${toFeatureFileName(story.area)}`
  });
}

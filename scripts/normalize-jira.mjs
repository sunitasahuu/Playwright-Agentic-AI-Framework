import path from 'path';
import {
  buildUiManifest,
  ensureNormalizerDirs,
  firstHeading,
  inferPlaygroundArea,
  linesMatching,
  manifestCandidateDir,
  normalizedInputDir,
  readSourceFiles,
  toFeatureFileName,
  toScenarioSlug,
  writeJsonArtifact
} from './normalizer-utils.mjs';

const sourceDir = path.resolve('specs/jira');
ensureNormalizerDirs();

const files = readSourceFiles(sourceDir, ['.md', '.json']);
const issues = files.map(({ file, raw }) => normalizeIssue(file, raw));
const manifests = issues.map(toManifest);

writeJsonArtifact(normalizedInputDir, 'jira-normalized.json', {
  normalizedAt: new Date().toISOString(),
  files: files.map(({ file }) => file),
  issueCount: issues.length,
  issues
});
writeJsonArtifact(manifestCandidateDir, 'jira-manifest-candidates.json', manifests);

console.log(`[OK] Normalized ${issues.length} Jira input file(s) from specs/jira.`);

function normalizeIssue(file, raw) {
  if (file.endsWith('.json')) return normalizeJsonIssue(file, raw);
  return normalizeMarkdownIssue(file, raw);
}

function normalizeJsonIssue(file, raw) {
  const payload = JSON.parse(raw);
  const key = payload.key ?? inferIssueKey(file, raw);
  const summary = payload.summary ?? payload.fields?.summary ?? path.basename(file, path.extname(file));
  const description = payload.description ?? payload.fields?.description ?? '';
  const combined = `${summary}\n${description}`;

  return {
    sourceFile: file,
    sourceRef: `${file}#${key}`,
    key,
    summary,
    area: inferPlaygroundArea(combined),
    priority: payload.priority ?? payload.fields?.priority?.name ?? 'medium',
    acceptanceCriteria: Array.isArray(payload.acceptanceCriteria) ? payload.acceptanceCriteria : [],
    rawText: raw.trim()
  };
}

function normalizeMarkdownIssue(file, raw) {
  const key = inferIssueKey(file, raw);
  const summary = firstHeading(raw, key);

  return {
    sourceFile: file,
    sourceRef: `${file}#${key}`,
    key,
    summary,
    area: inferPlaygroundArea(raw),
    priority: inferPriority(raw),
    acceptanceCriteria: linesMatching(raw, /^[-*]\s+/),
    rawText: raw.trim()
  };
}

function inferIssueKey(file, raw) {
  return raw.match(/[A-Z][A-Z0-9]+-\d+/)?.[0] ?? file.match(/[A-Z][A-Z0-9]+-\d+/)?.[0] ?? path.basename(file, path.extname(file)).toUpperCase();
}

function inferPriority(raw) {
  const match = raw.match(/priority\s*:\s*(critical|high|medium|low)/i);
  return match?.[1].toLowerCase() ?? 'medium';
}

function toManifest(issue, index) {
  const sequence = String(index + 1).padStart(3, '0');
  const areaSlug = toScenarioSlug(issue.area);

  return buildUiManifest({
    scenarioId: `UI_JIRA_${areaSlug}_${sequence}`,
    sourceType: 'jira',
    sourceRef: issue.sourceRef,
    testType: issue.priority === 'critical' || issue.priority === 'high' ? 'smoke' : 'regression',
    riskLevel: issue.priority,
    area: issue.area,
    expectedText: issue.area === 'home' ? 'test|automation|playground' : issue.area,
    feature: `jira-${toFeatureFileName(issue.area)}`
  });
}

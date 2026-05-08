import fs from 'fs';

const folders = [
  'artifacts/auth',
  'artifacts/generated',
  'artifacts/normalized-input',
  'artifacts/manifests',
  'artifacts/validator',
  'artifacts/execution',
  'artifacts/healing',
  'artifacts/registry-snapshots',
  'artifacts/reports'
];

for (const folder of folders) {
  fs.mkdirSync(folder, { recursive: true });
}

console.log('[OK] Artifact folders initialized.');

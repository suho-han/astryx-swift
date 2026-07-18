import fs from 'node:fs';
import path from 'node:path';
import {ensureSwiftSnapshots, snapshotFileNameForContract} from './snapshot-preflight.mjs';

const repoRoot = path.resolve(new URL('../..', import.meta.url).pathname);
const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'snapshots/manifest/examples.json'), 'utf8'));
const renderParams = JSON.parse(fs.readFileSync(path.join(repoRoot, 'snapshots/manifest/render-params.json'), 'utf8'));
const themePairs = JSON.parse(fs.readFileSync(path.join(repoRoot, 'snapshots/manifest/theme-pairs.json'), 'utf8'));
const examplesSource = fs.readFileSync(path.join(repoRoot, 'viewer/src/examples.jsx'), 'utf8');
const snapshotDir = path.join(repoRoot, 'snapshots/out');
const validPairs = new Set(themePairs.pairs.map(pair => `${pair.theme ?? pair.themeID}:${pair.renderingScheme}`));
const errors = [];

const expectedFilenameContract = '<id>__<themeVariant>__<scheme>.png';
if (renderParams.filenameContract !== expectedFilenameContract) {
  errors.push('render-params filename contract mismatch');
} else {
  const snapshotPreflight = ensureSwiftSnapshots({
    repoRoot,
    manifest,
    renderParams,
    snapshotDir,
  });
  if (!snapshotPreflight.ok && snapshotPreflight.error) {
    errors.push(snapshotPreflight.error);
  }
}
for (const example of manifest.examples) {
  if (!examplesSource.includes(`'${example.id}'`)) {
    errors.push(`missing React example registration for ${example.id}`);
  }
  for (const pair of example.supportedPairs) {
    const pairKey = `${pair.themeVariant}:${pair.scheme}`;
    if (!validPairs.has(pairKey)) {
      errors.push(`${example.id} references invalid pair ${pairKey}`);
    }
    const fileName = snapshotFileNameForContract(example, pair, renderParams.filenameContract);
    if (!fs.existsSync(path.join(snapshotDir, fileName))) {
      errors.push(`missing Swift snapshot ${fileName}`);
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Viewer validation passed for ${manifest.examples.length} examples.`);

import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { readJson, repoRoot } from './token-utils.mjs';

const baselinePath = resolve(repoRoot, 'snapshots/tokens/neutral-baseline.sha256.json');
const baseline = await readJson(baselinePath);

if (baseline?.schemaVersion !== 1 || !baseline.files || typeof baseline.files !== 'object') {
  throw new Error(`Invalid neutral baseline file: ${baselinePath}`);
}

const mismatches = [];
for (const [repoRelativePath, expected] of Object.entries(baseline.files)) {
  if (!expected || typeof expected.sha256 !== 'string') {
    mismatches.push(`${repoRelativePath}: missing expected sha256`);
    continue;
  }
  const bytes = await readFile(resolve(repoRoot, repoRelativePath));
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  if (sha256 !== expected.sha256) {
    mismatches.push(`${repoRelativePath}: expected ${expected.sha256}, got ${sha256}`);
  }
  if (Number.isFinite(expected.bytes) && bytes.length !== expected.bytes) {
    mismatches.push(`${repoRelativePath}: expected ${expected.bytes} bytes, got ${bytes.length}`);
  }
}

if (mismatches.length > 0) {
  console.error(`Neutral baseline check failed with ${mismatches.length} mismatch(es):`);
  for (const mismatch of mismatches) console.error(`- ${mismatch}`);
  process.exitCode = 1;
} else {
  console.log(`Neutral baseline check passed for ${Object.keys(baseline.files).length} artifacts.`);
}

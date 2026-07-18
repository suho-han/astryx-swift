import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

export function snapshotFileNameForContract(example, pair, filenameContract) {
  return filenameContract
    .replace('<id>', example.id)
    .replace('<themeVariant>', pair.themeVariant)
    .replace('<scheme>', pair.scheme);
}

export function expectedSnapshotFileNames(manifest, renderParams) {
  const filenameContract = renderParams.filenameContract ?? '';
  return (manifest.examples ?? []).flatMap(example =>
    (example.supportedPairs ?? []).map(pair =>
      snapshotFileNameForContract(example, pair, filenameContract)
    )
  );
}

export function missingSnapshotFileNames({manifest, renderParams, snapshotDir}) {
  return expectedSnapshotFileNames(manifest, renderParams)
    .filter(fileName => !fs.existsSync(path.join(snapshotDir, fileName)));
}

export function ensureSwiftSnapshots({
  repoRoot,
  manifest,
  renderParams,
  snapshotDir,
  runCommand = spawnSync,
  stdout = process.stdout,
  stderr = process.stderr,
}) {
  const initialMissing = missingSnapshotFileNames({manifest, renderParams, snapshotDir});
  if (initialMissing.length === 0) {
    return {ok: true, generated: false, missing: []};
  }

  stdout.write(`Generating ${initialMissing.length} missing Swift snapshots...\n`);
  const result = runCommand('swift', ['run', 'AstryftSnapshotGen'], {
    cwd: repoRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  if (result.stdout) {
    stdout.write(result.stdout);
  }
  if (result.stderr) {
    stderr.write(result.stderr);
  }
  if (result.error) {
    return {
      ok: false,
      generated: true,
      missing: initialMissing,
      error: `Swift snapshot generation failed: ${result.error.message}`,
    };
  }
  if (result.status !== 0) {
    return {
      ok: false,
      generated: true,
      missing: initialMissing,
      error: `Swift snapshot generation failed with exit code ${result.status ?? '<unknown>'}.`,
    };
  }

  const remainingMissing = missingSnapshotFileNames({manifest, renderParams, snapshotDir});
  return {
    ok: remainingMissing.length === 0,
    generated: true,
    missing: remainingMissing,
    error: remainingMissing.length === 0
      ? undefined
      : `Swift snapshot generation completed but ${remainingMissing.length} expected snapshots are still missing.`,
  };
}

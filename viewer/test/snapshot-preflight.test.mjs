import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  ensureSwiftSnapshots,
  expectedSnapshotFileNames,
  missingSnapshotFileNames,
} from '../scripts/snapshot-preflight.mjs';

const manifest = {
  examples: [
    {
      id: 'button-primary',
      supportedPairs: [
        {themeVariant: 'neutralLight', scheme: 'light'},
        {themeVariant: 'neutralDark', scheme: 'dark'},
      ],
    },
  ],
};

const renderParams = {
  filenameContract: '<id>__<themeVariant>__<scheme>.png',
};

function createTempSnapshotDir(t) {
  const snapshotDir = fs.mkdtempSync(path.join(os.tmpdir(), 'astryft-snapshot-preflight-'));
  t.after(() => {
    fs.rmSync(snapshotDir, {force: true, recursive: true});
  });
  return snapshotDir;
}

function silentStream() {
  return {write() {}};
}

test('reports expected snapshot filenames from the manifest contract', () => {
  assert.deepEqual(expectedSnapshotFileNames(manifest, renderParams), [
    'button-primary__neutralLight__light.png',
    'button-primary__neutralDark__dark.png',
  ]);
});

test('does not run Swift when expected snapshots already exist', t => {
  const snapshotDir = createTempSnapshotDir(t);
  for (const fileName of expectedSnapshotFileNames(manifest, renderParams)) {
    fs.writeFileSync(path.join(snapshotDir, fileName), '');
  }
  let commandCount = 0;

  const result = ensureSwiftSnapshots({
    repoRoot: process.cwd(),
    manifest,
    renderParams,
    snapshotDir,
    runCommand() {
      commandCount += 1;
      return {status: 0, stdout: '', stderr: ''};
    },
    stdout: silentStream(),
    stderr: silentStream(),
  });

  assert.equal(commandCount, 0);
  assert.deepEqual(result, {ok: true, generated: false, missing: []});
});

test('runs Swift generation when snapshots are missing and verifies the result', t => {
  const snapshotDir = createTempSnapshotDir(t);
  let commandCount = 0;

  const result = ensureSwiftSnapshots({
    repoRoot: process.cwd(),
    manifest,
    renderParams,
    snapshotDir,
    runCommand(command, args, options) {
      commandCount += 1;
      assert.equal(command, 'swift');
      assert.deepEqual(args, ['run', 'AstryftSnapshotGen']);
      assert.equal(options.cwd, process.cwd());
      for (const fileName of expectedSnapshotFileNames(manifest, renderParams)) {
        fs.writeFileSync(path.join(snapshotDir, fileName), '');
      }
      return {status: 0, stdout: 'rendered\n', stderr: ''};
    },
    stdout: silentStream(),
    stderr: silentStream(),
  });

  assert.equal(commandCount, 1);
  assert.deepEqual(result, {ok: true, generated: true, missing: [], error: undefined});
  assert.deepEqual(missingSnapshotFileNames({manifest, renderParams, snapshotDir}), []);
});

test('returns a validation error when Swift generation fails', t => {
  const snapshotDir = createTempSnapshotDir(t);

  const result = ensureSwiftSnapshots({
    repoRoot: process.cwd(),
    manifest,
    renderParams,
    snapshotDir,
    runCommand() {
      return {status: 1, stdout: '', stderr: 'compile failed\n'};
    },
    stdout: silentStream(),
    stderr: silentStream(),
  });

  assert.equal(result.ok, false);
  assert.equal(result.generated, true);
  assert.match(result.error, /exit code 1/);
  assert.deepEqual(result.missing, expectedSnapshotFileNames(manifest, renderParams));
});

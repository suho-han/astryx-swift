#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CANONICAL_URL = 'https://github.com/suho-han/astryx-swift.git';
const CANONICAL_BRANCH = 'main';
const REQUIRED_SCHEME = 'ConsumerSmoke-Package';
const REQUIRED_PLATFORMS = ['ios', 'macos'];
const ACCEPTED_PIXEL_RENDERERS = new Set(['imageRenderer', 'hostBackedBitmap']);

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const smokeRoot = path.join(repoRoot, 'SmokeTests/ConsumerSmoke');
const artifactsRoot = path.join(repoRoot, 'artifacts/readiness');
const consumerRoot = path.join(artifactsRoot, 'consumer-smoke');
const remoteRoot = path.join(artifactsRoot, 'public-remote');
const scratchRoot = path.join(smokeRoot, '.smoke-scratch');

function mkdirp(directory) {
  fs.mkdirSync(directory, { recursive: true });
}

function writeJson(filePath, value) {
  mkdirp(path.dirname(filePath));
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

function rmrf(target) {
  fs.rmSync(target, { recursive: true, force: true });
}

function run(command, args, options = {}) {
  try {
    const stdout = execFileSync(command, args, {
      cwd: options.cwd ?? repoRoot,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', ...(options.env ?? {}) },
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: options.timeout ?? 300_000,
    });
    return { ok: true, stdout, stderr: '', command: [command, ...args].join(' ') };
  } catch (error) {
    return {
      ok: false,
      stdout: error.stdout ? String(error.stdout) : '',
      stderr: error.stderr ? String(error.stderr) : error.message,
      status: error.status ?? null,
      signal: error.signal ?? null,
      command: [command, ...args].join(' '),
    };
  }
}

function parseJson(raw, label) {
  try {
    return { ok: true, value: JSON.parse(raw) };
  } catch (error) {
    return { ok: false, error: `${label} was not valid JSON: ${error.message}` };
  }
}

function shortCommandResult(result) {
  return {
    command: result.command,
    ok: result.ok,
    status: result.status ?? 0,
    signal: result.signal ?? null,
    stdout: result.stdout.trim().slice(0, 4000),
    stderr: result.stderr.trim().slice(0, 4000),
  };
}

function publicRemoteGate() {
  const remote = run('git', ['ls-remote', CANONICAL_URL, CANONICAL_BRANCH], { timeout: 120_000 });
  const local = run('git', ['rev-parse', 'HEAD']);
  const result = {
    schemaVersion: 1,
    repository: CANONICAL_URL,
    branch: CANONICAL_BRANCH,
    checkedAt: new Date().toISOString(),
    localHead: local.ok ? local.stdout.trim() : null,
    remoteHead: null,
    status: 'failed',
    checks: {
      unauthenticatedLsRemote: remote.ok,
      localHeadAvailable: local.ok,
      remoteMatchesLocalHead: false,
    },
    commands: {
      remote: shortCommandResult(remote),
      local: shortCommandResult(local),
    },
  };

  if (remote.ok) {
    const first = remote.stdout.trim().split(/\s+/)[0] ?? '';
    result.remoteHead = /^[0-9a-f]{40}$/i.test(first) ? first : null;
  }
  result.checks.remoteMatchesLocalHead = Boolean(result.remoteHead && result.localHead && result.remoteHead === result.localHead);
  result.status = Object.values(result.checks).every(Boolean) ? 'passed' : 'failed';
  writeJson(path.join(remoteRoot, 'report.json'), result);
  return result;
}

function xcodebuildList() {
  const result = run('xcodebuild', ['-list', '-json'], { cwd: smokeRoot });
  const report = {
    status: 'failed',
    scheme: REQUIRED_SCHEME,
    command: shortCommandResult(result),
    schemes: [],
    errors: [],
  };

  if (!result.ok) {
    report.errors.push('xcodebuild -list failed');
    return report;
  }

  const parsed = parseJson(result.stdout, 'xcodebuild -list');
  if (!parsed.ok) {
    report.errors.push(parsed.error);
    return report;
  }

  report.schemes = parsed.value?.workspace?.schemes ?? parsed.value?.project?.schemes ?? [];
  if (!report.schemes.includes(REQUIRED_SCHEME)) {
    report.errors.push(`required scheme ${REQUIRED_SCHEME} was not listed`);
    return report;
  }

  report.status = 'passed';
  return report;
}

function resolvePackages(remoteHead) {
  rmrf(path.join(scratchRoot, 'DerivedData'));
  rmrf(path.join(scratchRoot, 'SourcePackages'));
  rmrf(path.join(smokeRoot, 'Package.resolved'));
  mkdirp(scratchRoot);

  const result = run('xcodebuild', [
    '-resolvePackageDependencies',
    '-scheme', REQUIRED_SCHEME,
    '-derivedDataPath', path.join(scratchRoot, 'DerivedData'),
    '-clonedSourcePackagesDirPath', path.join(scratchRoot, 'SourcePackages'),
    '-disablePackageRepositoryCache',
  ], { cwd: smokeRoot, timeout: 600_000 });

  const report = {
    status: 'failed',
    command: shortCommandResult(result),
    resolvedFile: null,
    pin: null,
    errors: [],
  };

  if (!result.ok) {
    report.errors.push('xcodebuild package resolution failed');
    return report;
  }

  const resolvedFile = findFirstFile(smokeRoot, 'Package.resolved') ?? findFirstFile(scratchRoot, 'Package.resolved');
  if (!resolvedFile) {
    report.errors.push('Package.resolved was not produced');
    return report;
  }

  report.resolvedFile = path.relative(repoRoot, resolvedFile);
  const parsed = parseJson(fs.readFileSync(resolvedFile, 'utf8'), 'Package.resolved');
  if (!parsed.ok) {
    report.errors.push(parsed.error);
    return report;
  }

  const pin = (parsed.value.pins ?? []).find((candidate) => candidate.identity === 'astryx-swift' || candidate.location === CANONICAL_URL);
  if (!pin) {
    report.errors.push('Package.resolved did not contain the astryx-swift dependency pin');
    return report;
  }

  report.pin = {
    identity: pin.identity ?? null,
    kind: pin.kind ?? null,
    location: pin.location ?? null,
    branch: pin.state?.branch ?? null,
    revision: pin.state?.revision ?? null,
  };

  if (pin.kind && pin.kind !== 'remoteSourceControl') {
    report.errors.push(`astryx-swift pin kind must be remoteSourceControl, got ${pin.kind}`);
  }
  if (pin.location !== CANONICAL_URL) {
    report.errors.push(`astryx-swift pin location must be ${CANONICAL_URL}, got ${pin.location ?? '<missing>'}`);
  }
  if (pin.state?.branch !== CANONICAL_BRANCH) {
    report.errors.push(`astryx-swift pin branch must be ${CANONICAL_BRANCH}, got ${pin.state?.branch ?? '<missing>'}`);
  }
  if (!/^[0-9a-f]{40}$/i.test(pin.state?.revision ?? '')) {
    report.errors.push('astryx-swift pin revision must be a concrete 40-character SHA');
  }
  if (remoteHead && pin.state?.revision !== remoteHead) {
    report.errors.push(`astryx-swift pin revision ${pin.state?.revision} does not match remote ${remoteHead}`);
  }
  if (typeof pin.location === 'string' && /^(file:|\/|\.\.?\/)/.test(pin.location)) {
    report.errors.push(`astryx-swift pin must not resolve to a local path: ${pin.location}`);
  }

  report.status = report.errors.length === 0 ? 'passed' : 'failed';
  return report;
}

function findFirstFile(root, fileName) {
  if (!fs.existsSync(root)) return null;
  const entries = fs.readdirSync(root, { withFileTypes: true });
  for (const entry of entries) {
    const entryPath = path.join(root, entry.name);
    if (entry.isFile() && entry.name === fileName) return entryPath;
    if (entry.isDirectory()) {
      const found = findFirstFile(entryPath, fileName);
      if (found) return found;
    }
  }
  return null;
}

function hostMacOS14() {
  const version = run('sw_vers', ['-productVersion']);
  const productVersion = version.ok ? version.stdout.trim() : null;
  return {
    productVersion,
    versionOk: Boolean(productVersion && productVersion.split('.')[0] === '14'),
    command: shortCommandResult(version),
  };
}

function selectIOS17Simulator() {
  const result = run('xcrun', ['simctl', 'list', 'devices', 'available', '-j'], { timeout: 120_000 });
  const report = {
    status: 'unavailable',
    requiredRuntime: 'iOS 17.x simulator',
    destination: null,
    device: null,
    command: shortCommandResult(result),
    errors: [],
  };

  if (!result.ok) {
    report.errors.push('simctl device listing failed');
    return report;
  }
  const parsed = parseJson(result.stdout, 'simctl devices');
  if (!parsed.ok) {
    report.errors.push(parsed.error);
    return report;
  }

  const candidates = [];
  for (const [runtime, devices] of Object.entries(parsed.value.devices ?? {})) {
    if (!/(^|\.)iOS-17-|iOS 17/.test(runtime)) continue;
    for (const device of devices) {
      if (device.isAvailable === false || device.available === false) continue;
      candidates.push({ runtime, device });
    }
  }
  candidates.sort((a, b) => {
    const booted = Number(b.device.state === 'Booted') - Number(a.device.state === 'Booted');
    if (booted !== 0) return booted;
    return String(a.device.name).localeCompare(String(b.device.name));
  });

  const selected = candidates[0];
  if (!selected) {
    report.errors.push('no available iOS 17.x simulator was found');
    return report;
  }

  report.status = 'available';
  report.device = {
    name: selected.device.name,
    udid: selected.device.udid,
    state: selected.device.state,
    runtime: selected.runtime,
  };
  report.destination = `platform=iOS Simulator,id=${selected.device.udid}`;
  return report;
}

function runPlatformSmoke(platform, destination, extra = {}) {
  const evidenceDir = path.join(consumerRoot, 'evidence');
  const platformEvidenceDir = path.join(evidenceDir, platform);
  const resultBundle = path.join(scratchRoot, 'ResultBundles', `${platform}.xcresult`);
  rmrf(platformEvidenceDir);
  rmrf(resultBundle);
  mkdirp(platformEvidenceDir);

  const args = [
    'test',
    '-scheme', REQUIRED_SCHEME,
    '-derivedDataPath', path.join(scratchRoot, 'DerivedData'),
    '-clonedSourcePackagesDirPath', path.join(scratchRoot, 'SourcePackages'),
    '-disablePackageRepositoryCache',
    '-resultBundlePath', resultBundle,
    '-destination', destination,
  ];

  const result = run('xcodebuild', args, {
    cwd: smokeRoot,
    timeout: 1_200_000,
    env: {
      ASTRYFT_SMOKE_EVIDENCE_DIR: evidenceDir,
      ASTRYFT_SMOKE_PLATFORM: platform,
    },
  });

  const evidencePath = path.join(platformEvidenceDir, 'render-evidence.json');
  const evidence = readEvidence(evidencePath);
  const report = {
    platform,
    requiredRuntime: extra.requiredRuntime ?? null,
    destination,
    runtime: extra.runtime ?? null,
    buildSuccess: result.ok,
    testSuccess: result.ok,
    command: shortCommandResult(result),
    resultBundle: path.relative(repoRoot, resultBundle),
    evidenceFile: fs.existsSync(evidencePath) ? path.relative(repoRoot, evidencePath) : null,
    renderEvidence: evidence.value,
    evidenceReadError: evidence.error,
    status: 'failed',
    errors: [],
  };

  const validation = validatePlatformEvidence(report);
  report.errors = validation.errors;
  report.status = validation.pass ? 'passed' : 'failed';
  return report;
}

function readEvidence(evidencePath) {
  if (!fs.existsSync(evidencePath)) return { value: null, error: null };
  const parsed = parseJson(fs.readFileSync(evidencePath, 'utf8'), evidencePath);
  if (!parsed.ok) return { value: null, error: parsed.error };
  return { value: parsed.value, error: null };
}

function validatePlatformEvidence(platformReport) {
  const errors = [];
  if (!platformReport.buildSuccess) errors.push('build/test command did not succeed');
  if (!platformReport.testSuccess) errors.push('XCTest command did not succeed');
  if (platformReport.evidenceReadError) errors.push(platformReport.evidenceReadError);

  const evidence = platformReport.renderEvidence;
  if (!evidence) {
    errors.push('render evidence is absent');
    return { pass: false, errors };
  }

  if (evidence.renderer === 'layoutOnly') {
    errors.push('layout-only evidence is diagnostic and cannot pass readiness');
  } else if (!ACCEPTED_PIXEL_RENDERERS.has(evidence.renderer)) {
    errors.push(`renderer must be one of ${Array.from(ACCEPTED_PIXEL_RENDERERS).join(', ')}, got ${evidence.renderer ?? '<missing>'}`);
  }

  if (evidence.degraded !== false) errors.push('render evidence must not be degraded');
  if (!Number.isFinite(evidence.width) || evidence.width <= 0) errors.push('render evidence width must be positive');
  if (!Number.isFinite(evidence.height) || evidence.height <= 0) errors.push('render evidence height must be positive');
  if (typeof evidence.pngPath !== 'string' || evidence.pngPath.length === 0) {
    errors.push('render evidence pngPath is missing');
  } else if (!fs.existsSync(evidence.pngPath)) {
    errors.push(`render evidence PNG does not exist: ${evidence.pngPath}`);
  }

  return { pass: errors.length === 0, errors };
}

function aggregateReadiness(report) {
  const errors = [];
  if (report.remote.status !== 'passed') errors.push('public remote gate did not pass');
  if (report.xcodebuildList.status !== 'passed') errors.push('consumer package scheme was not available');
  if (report.packageResolution.status !== 'passed') errors.push('consumer package did not resolve to the canonical public remote SHA');

  for (const platform of REQUIRED_PLATFORMS) {
    const platformReport = report.platforms[platform];
    if (!platformReport || platformReport.status !== 'passed') {
      errors.push(`${platform} smoke did not pass with non-degraded pixel evidence`);
    }
  }

  const macVersion = report.environment?.macos;
  if (macVersion && !macVersion.versionOk) {
    errors.push(`macOS smoke host must be macOS 14.x for readiness, got ${macVersion.productVersion ?? '<unknown>'}`);
  }

  return { status: errors.length === 0 ? 'passed' : 'unverified', errors };
}

function selfTest() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'astryft-consumer-smoke-self-test-'));
  const pngPath = path.join(dir, 'ok.png');
  fs.writeFileSync(pngPath, Buffer.from([0x89, 0x50, 0x4e, 0x47]));

  const passing = {
    buildSuccess: true,
    testSuccess: true,
    renderEvidence: {
      renderer: 'imageRenderer',
      degraded: false,
      pngPath,
      width: 2,
      height: 2,
    },
  };

  const rejectedCases = [
    ['absent evidence', { buildSuccess: true, testSuccess: true, renderEvidence: null }],
    ['layout-only evidence', { ...passing, renderEvidence: { ...passing.renderEvidence, renderer: 'layoutOnly' } }],
    ['degraded evidence', { ...passing, renderEvidence: { ...passing.renderEvidence, degraded: true } }],
    ['missing PNG', { ...passing, renderEvidence: { ...passing.renderEvidence, pngPath: path.join(dir, 'missing.png') } }],
    ['zero dimensions', { ...passing, renderEvidence: { ...passing.renderEvidence, width: 0, height: 2 } }],
  ];

  const failures = [];
  if (!validatePlatformEvidence(passing).pass) failures.push('known-good pixel evidence was rejected');
  for (const [name, sample] of rejectedCases) {
    if (validatePlatformEvidence(sample).pass) failures.push(`${name} incorrectly passed`);
  }

  rmrf(dir);
  if (failures.length > 0) {
    console.error('Consumer smoke self-test failed:');
    for (const failure of failures) console.error(`- ${failure}`);
    process.exit(1);
  }

  console.log('Consumer smoke self-test passed: fail-closed evidence checks reject absent, layout-only, degraded, missing PNG, and zero-dimension evidence.');
}

function main() {
  if (process.argv.includes('--self-test')) {
    selfTest();
    return;
  }

  mkdirp(consumerRoot);
  mkdirp(remoteRoot);

  const remote = publicRemoteGate();
  const list = xcodebuildList();
  const packageResolution = list.status === 'passed' ? resolvePackages(remote.remoteHead) : { status: 'skipped', errors: ['xcodebuild scheme was not available'] };
  const macos = hostMacOS14();
  const iosSelection = selectIOS17Simulator();

  const platforms = {};
  if (packageResolution.status === 'passed') {
    if (iosSelection.status === 'available') {
      platforms.ios = runPlatformSmoke('ios', iosSelection.destination, {
        requiredRuntime: 'iOS 17.x simulator',
        runtime: iosSelection.device.runtime,
      });
    } else {
      platforms.ios = {
        platform: 'ios',
        requiredRuntime: 'iOS 17.x simulator',
        destination: null,
        buildSuccess: false,
        testSuccess: false,
        renderEvidence: null,
        status: 'unverified',
        errors: iosSelection.errors,
      };
    }

    platforms.macos = runPlatformSmoke('macos', 'platform=macOS', {
      requiredRuntime: 'macOS 14.x host',
      runtime: macos.productVersion,
    });
  } else {
    for (const platform of REQUIRED_PLATFORMS) {
      platforms[platform] = {
        platform,
        buildSuccess: false,
        testSuccess: false,
        renderEvidence: null,
        status: 'unverified',
        errors: ['package resolution did not pass'],
      };
    }
  }

  const report = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    canonicalRemote: CANONICAL_URL,
    branch: CANONICAL_BRANCH,
    remote,
    xcodebuildList: list,
    packageResolution,
    environment: {
      macos,
      iosSimulator: iosSelection,
    },
    platforms,
  };
  report.readiness = aggregateReadiness(report);
  writeJson(path.join(consumerRoot, 'report.json'), report);

  if (report.readiness.status !== 'passed') {
    console.error(`Consumer smoke readiness ${report.readiness.status.toUpperCase()}:`);
    for (const error of report.readiness.errors) console.error(`- ${error}`);
    console.error(`Report: ${path.relative(repoRoot, path.join(consumerRoot, 'report.json'))}`);
    process.exit(1);
  }

  console.log(`Consumer smoke readiness passed. Report: ${path.relative(repoRoot, path.join(consumerRoot, 'report.json'))}`);
}

main();

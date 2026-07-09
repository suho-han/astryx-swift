#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];

function fail(message) {
  failures.push(message);
}

function runSwiftPackageDump() {
  try {
    return execFileSync('swift', ['package', 'dump-package'], {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    const stderr = error.stderr ? String(error.stderr).trim() : '';
    const detail = stderr || error.message;
    fail(`swift package dump-package failed: ${detail}`);
    return null;
  }
}

function parseManifest(raw) {
  if (raw == null) return null;
  try {
    return JSON.parse(raw);
  } catch (error) {
    fail(`swift package dump-package did not return valid JSON: ${error.message}`);
    return null;
  }
}

function targetNameFromDependency(dependency) {
  if (typeof dependency === 'string') return dependency;
  if (!dependency || typeof dependency !== 'object') return null;

  if (Array.isArray(dependency.target)) return dependency.target[0] ?? null;
  if (typeof dependency.target === 'string') return dependency.target;

  if (Array.isArray(dependency.byName)) return dependency.byName[0] ?? null;
  if (typeof dependency.byName === 'string') return dependency.byName;

  return null;
}

function productNameFromDependency(dependency) {
  if (!dependency || typeof dependency !== 'object') return null;
  if (Array.isArray(dependency.product)) return dependency.product[0] ?? null;
  if (typeof dependency.product === 'string') return dependency.product;
  return null;
}

function describeDependency(dependency) {
  if (typeof dependency === 'string') return dependency;
  return JSON.stringify(dependency);
}

const firstPartyFrameworks = new Set([
  'Accelerate',
  'AppKit',
  'AVFoundation',
  'CoreFoundation',
  'CoreGraphics',
  'CoreImage',
  'CoreText',
  'Foundation',
  'ImageIO',
  'QuartzCore',
  'SwiftUI',
  'UIKit',
  'UniformTypeIdentifiers',
  'WebKit',
]);

function linkedFrameworkName(setting) {
  if (!setting || typeof setting !== 'object') return null;
  if (Array.isArray(setting.linkedFramework)) return setting.linkedFramework[0] ?? null;
  if (typeof setting.linkedFramework === 'string') return setting.linkedFramework;
  return null;
}

const manifest = parseManifest(runSwiftPackageDump());

if (manifest) {
  const products = Array.isArray(manifest.products) ? manifest.products : [];
  const targets = Array.isArray(manifest.targets) ? manifest.targets : [];
  const targetNames = new Set(targets.map((target) => target?.name).filter(Boolean));
  const targetsByName = new Map(targets.map((target) => [target?.name, target]).filter(([name]) => Boolean(name)));

  if (!products.some((product) => product?.name === 'Astryft')) {
    fail('Package product "Astryft" was not found.');
  }

  const astryftTarget = targetsByName.get('Astryft');
  if (!astryftTarget) {
    fail('Target "Astryft" was not found.');
  } else {
    const dependencies = astryftTarget.dependencies ?? [];
    if (dependencies.length > 0) {
      for (const dependency of dependencies) {
        fail(`Target "Astryft" must declare zero target or package dependencies, but found ${describeDependency(dependency)}.`);
      }
    }

    for (const setting of astryftTarget.linkerSettings ?? []) {
      const framework = linkedFrameworkName(setting);
      if (framework && !firstPartyFrameworks.has(framework)) {
        fail(`Target "Astryft" links non-first-party framework "${framework}".`);
      }
    }
  }

  const snapshotTarget = targetsByName.get('AstryftSnapshotGen');
  if (!snapshotTarget) {
    fail('Executable target "AstryftSnapshotGen" was not found.');
  } else {
    for (const dependency of snapshotTarget.dependencies ?? []) {
      const productName = productNameFromDependency(dependency);
      if (productName) {
        fail(`Executable target "AstryftSnapshotGen" must not depend on external package product "${productName}" (${describeDependency(dependency)}).`);
        continue;
      }

      const dependencyName = targetNameFromDependency(dependency);
      if (!dependencyName) {
        fail(`Executable target "AstryftSnapshotGen" has an unrecognized dependency shape: ${describeDependency(dependency)}.`);
        continue;
      }

      if (dependencyName === 'Astryft' || firstPartyFrameworks.has(dependencyName)) {
        continue;
      }

      if (targetNames.has(dependencyName)) {
        fail(`Executable target "AstryftSnapshotGen" may depend only on "Astryft" first-party target, but also depends on "${dependencyName}".`);
      } else {
        fail(`Executable target "AstryftSnapshotGen" has non-first-party dependency "${dependencyName}" (${describeDependency(dependency)}).`);
      }
    }

    for (const setting of snapshotTarget.linkerSettings ?? []) {
      const framework = linkedFrameworkName(setting);
      if (framework && !firstPartyFrameworks.has(framework)) {
        fail(`Executable target "AstryftSnapshotGen" links non-first-party framework "${framework}".`);
      }
    }
  }
}

if (failures.length > 0) {
  console.error('Zero-dependency verification failed:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log('Zero-dependency verification passed.');

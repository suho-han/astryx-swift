import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(new URL('../..', import.meta.url).pathname);
const manifestPath = path.join(root, 'snapshots/manifest/examples.json');
const schemaPath = path.join(root, 'snapshots/manifest/examples.schema.json');
const renderParamsPath = path.join(root, 'snapshots/manifest/render-params.json');
const themePairsPath = path.join(root, 'snapshots/manifest/theme-pairs.json');
const themesPath = path.join(root, 'snapshots/tokens/themes.json');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function fail(message) {
  throw new Error(`Manifest validation failed: ${message}`);
}

const manifest = readJson(manifestPath);
const schema = readJson(schemaPath);
const renderParams = readJson(renderParamsPath);
const themePairs = readJson(themePairsPath);
const themesRegistry = readJson(themesPath);

if (schema.title !== 'Astryft snapshot examples') {
  fail('examples.schema.json is not the expected Astryft schema');
}
const schemaThemeVariant = schema.properties?.examples?.items?.properties?.supportedPairs?.items?.properties?.themeVariant;
if (Array.isArray(schemaThemeVariant?.enum)) {
  fail('examples.schema.json supportedPairs.themeVariant must be registry-driven, not a fixed enum');
}
if (manifest.schemaVersion !== 1) {
  fail('schemaVersion must be 1');
}
if (!Array.isArray(manifest.examples) || manifest.examples.length === 0) {
  fail('examples must be a non-empty array');
}
if (renderParams.filenameContract !== '<id>__<themeVariant>__<scheme>.png') {
  fail('render-params filenameContract must match the approved contract');
}
if (themePairs.schemaVersion !== 1) {
  fail('theme-pairs schemaVersion must be 1');
}
if (themesRegistry.schemaVersion !== 1 || !Array.isArray(themesRegistry.themes) || themesRegistry.themes.length === 0) {
  fail('themes registry must define schemaVersion 1 and a non-empty themes array');
}

const registryPairs = new Set();
for (const theme of themesRegistry.themes) {
  for (const key of ['id', 'lightVariant', 'darkVariant', 'activationSelector', 'activationScope', 'snapshotSuffix']) {
    if (theme[key] == null || theme[key] === '') {
      fail(`theme registry entry ${theme.id ?? '<missing id>'} is missing ${key}`);
    }
  }
  if (theme.activationScope !== ':scope') {
    fail(`${theme.id} activationScope must be :scope`);
  }
  if (!/^data-[a-z0-9-]+="[^"]+"$/.test(theme.activationSelector)) {
    fail(`${theme.id} activationSelector must be a data attribute assignment`);
  }
  if (theme.snapshotSuffix.light !== theme.lightVariant || theme.snapshotSuffix.dark !== theme.darkVariant) {
    fail(`${theme.id} snapshotSuffix must match lightVariant and darkVariant`);
  }
  registryPairs.add(`${theme.lightVariant}:light`);
  registryPairs.add(`${theme.darkVariant}:dark`);
}


const validPairs = new Set(themePairs.pairs.map(pair => `${pair.theme ?? pair.themeID}:${pair.renderingScheme}`));
if (validPairs.size !== registryPairs.size) {
  fail(`theme-pairs must contain exactly ${registryPairs.size} registry pairs`);
}
for (const key of validPairs) {
  if (!registryPairs.has(key)) {
    fail(`theme-pairs references non-registry pair ${key}`);
  }
}
const ids = new Set();
for (const example of manifest.examples) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(example.id)) {
    fail(`invalid example id ${example.id}`);
  }
  if (ids.has(example.id)) {
    fail(`duplicate example id ${example.id}`);
  }
  ids.add(example.id);
  for (const key of ['component', 'category', 'expectedSnapshot']) {
    if (typeof example[key] !== 'string' || example[key].length === 0) {
      fail(`${example.id}.${key} must be a non-empty string`);
    }
  }
  if (example.expectedSnapshot !== renderParams.filenameContract) {
    fail(`${example.id}.expectedSnapshot must match render-params filenameContract`);
  }
  for (const key of ['variantTags', 'stateTags', 'supportedPairs']) {
    if (!Array.isArray(example[key])) {
      fail(`${example.id}.${key} must be an array`);
    }
  }
  if (example.supportedPairs.length === 0) {
    fail(`${example.id}.supportedPairs must not be empty`);
  }
  for (const pair of example.supportedPairs) {
    const key = `${pair.themeVariant}:${pair.scheme}`;
    if (!validPairs.has(key)) {
      fail(`${example.id} references invalid pair ${key}`);
    }
  }
}

console.log(`Manifest validation passed for ${manifest.examples.length} examples.`);

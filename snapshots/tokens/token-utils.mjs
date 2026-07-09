import { createRequire } from 'node:module';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
export const repoRoot = resolve(here, '../..');
export const tokenSnapshotDir = resolve(repoRoot, 'snapshots/tokens');

export const modes = ['light', 'dark'];
export const categories = ['colors', 'spacing', 'radius', 'typography', 'other'];

const expectedCorePackageVersion = '0.1.3';
const themeRegistryPath = resolve(tokenSnapshotDir, 'themes.json');
const requiredThemeFields = [
  'id',
  'displayName',
  'packageName',
  'version',
  'swiftEnumPrefix',
  'lightVariant',
  'darkVariant',
  'cssPackage',
  'cssImportPath',
  'activationSelector',
  'activationScope',
];

export function repoRelative(path) {
  return relative(repoRoot, path).replaceAll('\\', '/');
}

export async function writeJson(path, value) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${stableJson(value)}\n`);
}

export async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

export function stableJson(value) {
  return JSON.stringify(sortDeep(value), null, 2);
}

export function sortObject(object) {
  return Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));
}

export function sortDeep(value) {
  if (Array.isArray(value)) return value.map(sortDeep);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, child]) => [key, sortDeep(child)]),
    );
  }
  return value;
}

export function packageJsonPath(packageName) {
  try {
    return require.resolve(`${packageName}/package.json`);
  } catch {
    const entry = require.resolve(packageName);
    const marker = `/node_modules/${packageName}/`;
    const index = entry.lastIndexOf(marker);
    if (index === -1) throw new Error(`Unable to locate package root for ${packageName} from ${entry}`);
    return resolve(entry.slice(0, index + marker.length), 'package.json');
  }
}

export async function packageInfo(packageName) {
  const path = packageJsonPath(packageName);
  const json = await readJson(path);
  return { name: json.name, version: json.version, path, root: dirname(path) };
}

export function resolvePackageFile(specifier) {
  return require.resolve(specifier);
}

export async function readThemeRegistry() {
  const registry = await readJson(themeRegistryPath);
  if (registry?.schemaVersion !== 1) {
    throw new Error(`Expected snapshots/tokens/themes.json schemaVersion 1`);
  }
  if (!Array.isArray(registry.themes) || registry.themes.length === 0) {
    throw new Error('Expected snapshots/tokens/themes.json to define at least one theme');
  }

  const seen = new Set();
  const themes = registry.themes.map((theme, index) => {
    for (const field of requiredThemeFields) {
      if (typeof theme?.[field] !== 'string' || theme[field].length === 0) {
        throw new Error(`Theme registry entry ${index} is missing string field ${field}`);
      }
    }
    if (!/^[a-z0-9-]+$/.test(theme.id)) {
      throw new Error(`Theme registry entry ${index} has invalid id ${theme.id}`);
    }
    if (seen.has(theme.id)) {
      throw new Error(`Theme registry contains duplicate theme id ${theme.id}`);
    }
    seen.add(theme.id);
    if (theme.version !== expectedCorePackageVersion) {
      throw new Error(`Theme ${theme.id} expects ${theme.packageName}@${expectedCorePackageVersion}, found ${theme.version}`);
    }
    if (theme.cssPackage !== theme.packageName) {
      throw new Error(`Theme ${theme.id} cssPackage ${theme.cssPackage} does not match packageName ${theme.packageName}`);
    }
    if (!theme.snapshotSuffix || typeof theme.snapshotSuffix !== 'object' || Array.isArray(theme.snapshotSuffix)) {
      throw new Error(`Theme ${theme.id} is missing snapshotSuffix object`);
    }
    for (const mode of modes) {
      if (typeof theme.snapshotSuffix[mode] !== 'string' || theme.snapshotSuffix[mode].length === 0) {
        throw new Error(`Theme ${theme.id} snapshotSuffix.${mode} must be a non-empty string`);
      }
    }
    return { ...theme };
  });

  return { schemaVersion: registry.schemaVersion, themes };
}

export async function selectedRegistryThemes() {
  const registry = await readThemeRegistry();
  const filter = process.env.THEME?.trim();
  if (!filter) return registry.themes;

  const requested = filter.split(',').map((id) => id.trim()).filter(Boolean);
  if (requested.length === 0) {
    throw new Error('THEME filter is empty');
  }

  const byId = new Map(registry.themes.map((theme) => [theme.id, theme]));
  const unknown = requested.filter((id) => !byId.has(id));
  if (unknown.length > 0) {
    throw new Error(`Unknown THEME id(s): ${unknown.join(', ')}. Known themes: ${registry.themes.map((theme) => theme.id).join(', ')}`);
  }

  return requested.map((id) => byId.get(id));
}

export async function neutralTheme() {
  const registry = await readThemeRegistry();
  const theme = registry.themes.find((entry) => entry.id === 'neutral');
  if (!theme) throw new Error('Theme registry is missing required neutral theme');
  return theme;
}

export function tokenSnapshotPath(theme) {
  return resolve(tokenSnapshotDir, `tokens.${theme.id}.json`);
}

export function generatedValuesPath(theme) {
  return resolve(tokenSnapshotDir, `generated-values.${theme.id}.json`);
}

export function rawThemePath(theme) {
  return resolve(tokenSnapshotDir, `raw/theme-${theme.id}.raw.json`);
}

export function swiftTokensPath(theme) {
  return resolve(repoRoot, `Sources/Astryft/Theme/Generated/${theme.swiftEnumPrefix}Tokens.swift`);
}

export async function readThemeCss(theme) {
  const resolvedTheme = theme ?? await neutralTheme();
  const cssPath = resolvePackageFile(resolvedTheme.cssImportPath);
  return { cssPath, css: await readFile(cssPath, 'utf8') };
}

export async function readPackageVersions(theme) {
  const resolvedTheme = theme ?? await neutralTheme();
  const core = await packageInfo('@astryxdesign/core');
  const themePackage = await packageInfo(resolvedTheme.packageName);
  const versions = {
    '@astryxdesign/core': core.version,
    [resolvedTheme.packageName]: themePackage.version,
  };
  if (core.version !== expectedCorePackageVersion) {
    throw new Error(`Theme ${resolvedTheme.id}: expected @astryxdesign/core@${expectedCorePackageVersion}, found ${core.version}`);
  }
  if (themePackage.version !== resolvedTheme.version) {
    throw new Error(`Theme ${resolvedTheme.id}: expected ${resolvedTheme.packageName}@${resolvedTheme.version}, found ${themePackage.version}`);
  }
  return versions;
}

export async function importCoreDefaults() {
  const modulePath = resolvePackageFile('@astryxdesign/core/theme/tokens.stylex');
  const module = await import(pathToFileURL(modulePath).href);
  const defaults = {};
  for (const [exportName, exportValue] of Object.entries(module)) {
    if (!exportName.endsWith('Defaults')) continue;
    if (!exportValue || typeof exportValue !== 'object' || Array.isArray(exportValue)) {
      throw new Error(`Core export ${exportName} is not an object of token defaults`);
    }
    for (const [key, value] of Object.entries(exportValue)) {
      if (!isTokenName(key)) continue;
      defaults[key] = normalizeValue(value);
    }
  }
  if (Object.keys(defaults).length === 0) {
    throw new Error('No core token defaults found in @astryxdesign/core/theme/tokens.stylex');
  }
  return sortObject(defaults);
}

export function extractScopeVariables(css, themeId = 'neutral') {
  const variables = {};
  let searchFrom = 0;
  while (searchFrom < css.length) {
    const selectorIndex = css.indexOf(':scope', searchFrom);
    if (selectorIndex === -1) break;
    const open = css.indexOf('{', selectorIndex);
    if (open === -1) break;
    const between = css.slice(selectorIndex + ':scope'.length, open).trim();
    if (between.length > 0) {
      searchFrom = open + 1;
      continue;
    }
    const close = matchingBrace(css, open);
    Object.assign(variables, parseTopLevelCustomProperties(css.slice(open + 1, close)));
    searchFrom = close + 1;
  }
  if (Object.keys(variables).length === 0) {
    throw new Error(`No top-level :scope CSS custom properties found in ${themeId} theme CSS`);
  }
  return sortObject(variables);
}

function parseTopLevelCustomProperties(block) {
  const declarations = {};
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let index = 0; index <= block.length; index += 1) {
    const char = block[index] ?? ';';
    const prev = block[index - 1];
    if (quote) {
      if (char === quote && prev !== '\\') quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if ((char === ';' && depth === 0) || index === block.length) {
      const declaration = block.slice(start, index).trim();
      start = index + 1;
      if (!declaration.startsWith('--')) continue;
      const colon = declaration.indexOf(':');
      if (colon === -1) throw new Error(`Malformed CSS custom property declaration: ${declaration}`);
      const key = declaration.slice(0, colon).trim();
      const value = declaration.slice(colon + 1).trim();
      if (!isTokenName(key) || value.length === 0) continue;
      declarations[key] = normalizeValue(value);
    }
  }
  return declarations;
}

function matchingBrace(text, open) {
  let depth = 0;
  let quote = null;
  for (let index = open; index < text.length; index += 1) {
    const char = text[index];
    const prev = text[index - 1];
    if (quote) {
      if (char === quote && prev !== '\\') quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === '{') depth += 1;
    if (char === '}') {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  throw new Error('Unclosed CSS block while reading theme CSS');
}

export async function buildTokenSnapshot(theme) {
  const [{ cssPath, css }, packageVersions, coreDefaults] = await Promise.all([
    readThemeCss(theme),
    readPackageVersions(theme),
    importCoreDefaults(),
  ]);
  const cssScopeVariables = extractScopeVariables(css, theme.id);
  const merged = sortObject({ ...coreDefaults, ...cssScopeVariables });
  const resolved = resolveModes(merged);
  const categorized = categorizeModes(resolved);
  return sortDeep({
    metadata: {
      packageVersions,
      cssPath: repoRelative(cssPath),
      cssVariableCount: Object.keys(cssScopeVariables).length,
      resolvedTokenCount: Object.keys(resolved.light).length,
      categories: categoryCounts(categorized),
    },
    cssScopeVariables,
    tokens: categorized,
  });
}

export async function buildNeutralTokenSnapshot() {
  return buildTokenSnapshot(await neutralTheme());
}

export function resolveModes(tokens) {
  return {
    light: resolveTokenMap(tokens, 'light'),
    dark: resolveTokenMap(tokens, 'dark'),
  };
}

function resolveTokenMap(tokens, mode) {
  const resolved = {};
  const resolving = new Set();
  const resolveKey = (key) => {
    if (resolved[key] !== undefined) return resolved[key];
    if (!(key in tokens)) throw new Error(`Missing token referenced by var(${key})`);
    if (resolving.has(key)) throw new Error(`Circular token reference involving ${key}`);
    resolving.add(key);
    let value = selectLightDark(tokens[key], mode);
    value = replaceVars(value, resolveKey);
    resolving.delete(key);
    resolved[key] = normalizeValue(value);
    return resolved[key];
  };
  for (const key of Object.keys(tokens).sort()) resolveKey(key);
  return sortObject(resolved);
}

function replaceVars(value, resolveKey) {
  let next = value;
  for (let guard = 0; guard < 1000; guard += 1) {
    const replaced = next.replace(/var\(\s*(--[-_a-zA-Z0-9]+)\s*\)/g, (_match, key) => resolveKey(key));
    if (replaced === next) return replaced;
    next = replaced;
  }
  throw new Error(`Exceeded var() resolution limit for ${value}`);
}

function selectLightDark(value, mode) {
  let output = value;
  for (;;) {
    const start = output.indexOf('light-dark(');
    if (start === -1) return output;
    const argsStart = start + 'light-dark('.length;
    const end = matchingParen(output, argsStart - 1);
    const args = splitTopLevelComma(output.slice(argsStart, end));
    if (args.length !== 2) throw new Error(`Expected two light-dark() arguments in ${value}`);
    const selected = mode === 'light' ? args[0].trim() : args[1].trim();
    output = `${output.slice(0, start)}${selected}${output.slice(end + 1)}`;
  }
}

function matchingParen(text, open) {
  let depth = 0;
  let quote = null;
  for (let index = open; index < text.length; index += 1) {
    const char = text[index];
    const prev = text[index - 1];
    if (quote) {
      if (char === quote && prev !== '\\') quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === '(') depth += 1;
    if (char === ')') {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  throw new Error(`Unclosed function call in ${text}`);
}

function splitTopLevelComma(text) {
  const parts = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const prev = text[index - 1];
    if (quote) {
      if (char === quote && prev !== '\\') quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (char === ',' && depth === 0) {
      parts.push(text.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}

export function categorizeModes(resolvedModes) {
  return Object.fromEntries(modes.map((mode) => [mode, categorizeTokens(resolvedModes[mode])]));
}

export function categorizeTokens(allTokens) {
  const result = { all: sortObject(allTokens), colors: {}, spacing: {}, radius: {}, typography: {}, other: {} };
  for (const [key, value] of Object.entries(result.all)) {
    result[classifyToken(key)][key] = value;
  }
  for (const category of categories) result[category] = sortObject(result[category]);
  return result;
}

export function classifyToken(key) {
  if (key.startsWith('--color-')) return 'colors';
  if (key.startsWith('--spacing-') || key.startsWith('--size-')) return 'spacing';
  if (key.startsWith('--radius-')) return 'radius';
  if (key.startsWith('--font-') || key.startsWith('--text-') || key.startsWith('--line-height-')) return 'typography';
  return 'other';
}

function categoryCounts(categorized) {
  return Object.fromEntries(
    modes.map((mode) => [
      mode,
      Object.fromEntries(['all', ...categories].map((category) => [category, Object.keys(categorized[mode][category]).length])),
    ]),
  );
}

function isTokenName(key) {
  return /^--[-_a-zA-Z0-9]+$/.test(key);
}

function normalizeValue(value) {
  if (typeof value !== 'string') throw new Error(`Token value must be a string, got ${typeof value}`);
  return value.trim().replace(/\s+/g, ' ');
}

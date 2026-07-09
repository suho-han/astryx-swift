import {
  categories,
  categorizeTokens,
  generatedValuesPath,
  modes,
  rawThemePath,
  readJson,
  selectedRegistryThemes,
} from './token-utils.mjs';

const mismatches = [];

for (const theme of await selectedRegistryThemes()) {
  const generatedPath = generatedValuesPath(theme);
  const rawPath = rawThemePath(theme);
  const [generated, raw] = await Promise.all([readJson(generatedPath), readJson(rawPath)]);
  compareTheme(theme, generated, raw);
}

function compareTheme(theme, generated, raw) {
  const themeLabel = theme.id;
  for (const mode of modes) {
    const generatedSet = generated?.[mode];
    const freshResolved = raw?.resolved?.[mode];
    if (!generatedSet || !freshResolved) {
      mismatches.push(`${themeLabel}.${mode}: missing generated or fresh raw token set`);
      continue;
    }

    compareMap(`${themeLabel}.${mode}.all`, generatedSet.all, freshResolved);
    const freshCategorized = categorizeTokens(freshResolved);
    for (const category of categories) {
      compareMap(`${themeLabel}.${mode}.${category}`, generatedSet[category], freshCategorized[category]);
    }

    const cssScopeResolved = raw?.cssScopeResolved?.[mode];
    if (!cssScopeResolved) {
      mismatches.push(`${themeLabel}.${mode}: missing fresh CSS-scope resolved tokens`);
    } else {
      compareMap(`${themeLabel}.${mode}.cssScopeResolved`, pick(generatedSet.all, Object.keys(cssScopeResolved)), cssScopeResolved);
    }

    assertNoUnresolvedCssFunctions(`${themeLabel}.${mode}.all`, generatedSet.all);
    assertNoUnresolvedCssFunctions(`${themeLabel}.${mode}.freshResolved`, freshResolved);
  }

  const expectedResolvedTokenCount = raw?.metadata?.resolvedTokenCount;
  if (!Number.isFinite(expectedResolvedTokenCount) || expectedResolvedTokenCount <= 0) {
    mismatches.push(`${themeLabel}.raw.metadata.resolvedTokenCount: missing positive token count`);
  } else {
    for (const mode of modes) {
      const actualCount = Object.keys(generated?.[mode]?.all ?? {}).length;
      if (actualCount !== expectedResolvedTokenCount) {
        mismatches.push(`${themeLabel}.${mode}.all: expected ${expectedResolvedTokenCount} generated tokens, got ${actualCount}`);
      }
    }
  }

  const expectedCssVariableCount = raw?.metadata?.cssVariableCount;
  if (!Number.isFinite(expectedCssVariableCount) || expectedCssVariableCount <= 0) {
    mismatches.push(`${themeLabel}.raw.metadata.cssVariableCount: missing positive CSS variable count`);
  }
  const freshCssVariables = raw?.cssScopeVariables;
  if (!freshCssVariables || typeof freshCssVariables !== 'object' || Array.isArray(freshCssVariables)) {
    mismatches.push(`${themeLabel}.raw.cssScopeVariables: missing fresh CSS-scope variables`);
  }
  if (Number.isFinite(expectedCssVariableCount) && Object.keys(freshCssVariables ?? {}).length !== expectedCssVariableCount) {
    mismatches.push(`${themeLabel}.raw.cssScopeVariables: expected ${expectedCssVariableCount} keys, got ${Object.keys(freshCssVariables ?? {}).length}`);
  }
}


if (mismatches.length > 0) {
  console.error(`Token comparison failed with ${mismatches.length} mismatch(es):`);
  for (const mismatch of mismatches.slice(0, 25)) console.error(`- ${mismatch}`);
  if (mismatches.length > 25) console.error(`- ... ${mismatches.length - 25} more`);
  process.exitCode = 1;
} else {
  console.log('Token comparison passed against fresh original-package extraction.');
}

function compareMap(label, actual, expected) {
  if (!actual || typeof actual !== 'object' || Array.isArray(actual)) {
    mismatches.push(`${label}: actual map missing`);
    return;
  }
  if (!expected || typeof expected !== 'object' || Array.isArray(expected)) {
    mismatches.push(`${label}: expected map missing`);
    return;
  }
  const actualKeys = Object.keys(actual).sort();
  const expectedKeys = Object.keys(expected).sort();
  for (const key of expectedKeys) {
    if (!(key in actual)) {
      mismatches.push(`${label}: missing ${key}`);
    } else if (actual[key] !== expected[key]) {
      mismatches.push(`${label}: ${key} expected ${json(expected[key])} got ${json(actual[key])}`);
    }
  }
  for (const key of actualKeys) {
    if (!(key in expected)) mismatches.push(`${label}: unexpected ${key}`);
  }
}

function assertNoUnresolvedCssFunctions(label, map) {
  if (!map || typeof map !== 'object' || Array.isArray(map)) return;
  for (const [key, value] of Object.entries(map)) {
    if (String(value).includes('var(') || String(value).includes('light-dark(')) {
      mismatches.push(`${label}: ${key} still contains unresolved CSS function ${json(value)}`);
    }
  }
}

function pick(map, keys) {
  const result = {};
  for (const key of keys.sort()) {
    if (map && key in map) result[key] = map[key];
  }
  return result;
}

function json(value) {
  return JSON.stringify(value);
}

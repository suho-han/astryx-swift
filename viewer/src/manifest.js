import examplesManifest from '../../snapshots/manifest/examples.json';
import examplesSchema from '../../snapshots/manifest/examples.schema.json';
import renderParams from '../../snapshots/manifest/render-params.json';
import themePairs from '../../snapshots/manifest/theme-pairs.json';
import themesRegistry from '../../snapshots/tokens/themes.json';

export const FILENAME_CONTRACT = '<id>__<themeVariant>__<scheme>.png';

export function validateViewerManifest(manifest = examplesManifest, schema = examplesSchema, params = renderParams, pairs = themePairs) {
  const errors = [];
  if (schema.title !== 'Astryft snapshot examples') {
    errors.push('Unexpected examples schema title.');
  }
  const schemaThemeVariant = schema.properties?.examples?.items?.properties?.supportedPairs?.items?.properties?.themeVariant;
  if (Array.isArray(schemaThemeVariant?.enum)) {
    errors.push('examples schema supportedPairs.themeVariant must be registry-driven, not a fixed enum.');
  }
  if (manifest.schemaVersion !== 1) {
    errors.push('examples.json schemaVersion must be 1.');
  }
  if (params.filenameContract !== FILENAME_CONTRACT) {
    errors.push('render-params filenameContract does not match the snapshot filename contract.');
  }
  if (pairs.schemaVersion !== 1) {
    errors.push('theme-pairs.json schemaVersion must be 1.');
  }
  if (themesRegistry.schemaVersion !== 1) {
    errors.push('themes.json schemaVersion must be 1.');
  }
  if (!Array.isArray(themesRegistry.themes) || themesRegistry.themes.length === 0) {
    errors.push('themes.json must contain at least one theme.');
  }
  if (!Array.isArray(pairs.pairs) || pairs.pairs.length === 0) {
    errors.push('theme-pairs.json must contain at least one pair.');
  }
  if (!Array.isArray(manifest.examples) || manifest.examples.length === 0) {
    errors.push('examples.json must contain at least one example.');
  }

  const themeByPair = new Map();
  const themeIDs = new Set();
  for (const theme of themesRegistry.themes ?? []) {
    const requiredFields = ['id', 'swiftEnumPrefix', 'lightVariant', 'darkVariant', 'cssImportPath', 'activationSelector', 'activationScope', 'snapshotSuffix'];
    for (const field of requiredFields) {
      if (theme[field] == null || theme[field] === '') {
        errors.push(`Theme registry entry ${theme.id ?? '<missing id>'} is missing ${field}.`);
      }
    }
    if (themeIDs.has(theme.id)) {
      errors.push(`Duplicate theme id: ${theme.id}`);
    }
    themeIDs.add(theme.id);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(theme.id ?? '')) {
      errors.push(`Invalid theme id: ${theme.id}`);
    }
    if (!/^@astryxdesign\/theme-[a-z0-9-]+\/theme\.css$/.test(theme.cssImportPath ?? '')) {
      errors.push(`${theme.id} cssImportPath must reference an astryx theme CSS package.`);
    }
    if (theme.activationScope !== ':scope') {
      errors.push(`${theme.id} activationScope must be :scope.`);
    }
    if (!/^data-[a-z0-9-]+="[^"]+"$/.test(theme.activationSelector ?? '')) {
      errors.push(`${theme.id} activationSelector must be a data attribute assignment.`);
    }
    if (theme.snapshotSuffix?.light !== theme.lightVariant || theme.snapshotSuffix?.dark !== theme.darkVariant) {
      errors.push(`${theme.id} snapshotSuffix must match lightVariant and darkVariant.`);
    }
    for (const key of [`${theme.lightVariant}:light`, `${theme.darkVariant}:dark`]) {
      if (themeByPair.has(key)) {
        errors.push(`Duplicate registry theme pair ${key}.`);
      }
      themeByPair.set(key, theme);
    }
  }

  const validPairs = new Set();
  for (const pair of pairs.pairs ?? []) {
    const variant = pair.theme ?? pair.themeID;
    const key = `${variant}:${pair.renderingScheme}`;
    if (!themeByPair.has(key)) {
      errors.push(`theme-pairs references invalid registry pair ${key}.`);
    }
    validPairs.add(key);
  }
  const ids = new Set();
  for (const example of manifest.examples ?? []) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(example.id ?? '')) {
      errors.push(`Invalid example id: ${example.id}`);
    }
    if (ids.has(example.id)) {
      errors.push(`Duplicate example id: ${example.id}`);
    }
    ids.add(example.id);
    if (example.expectedSnapshot !== params.filenameContract) {
      errors.push(`${example.id} expectedSnapshot does not match render params.`);
    }
    if (!Array.isArray(example.supportedPairs) || example.supportedPairs.length === 0) {
      errors.push(`${example.id} must declare supportedPairs.`);
    }
    for (const pair of example.supportedPairs ?? []) {
      const key = `${pair.themeVariant}:${pair.scheme}`;
      if (!validPairs.has(key)) {
        errors.push(`${example.id} references invalid pair ${key}.`);
      }
    }
  }

  return {ok: errors.length === 0, errors};
}

export function snapshotFileName(example, pair) {
  return renderParams.filenameContract
    .replace('<id>', example.id)
    .replace('<themeVariant>', pair.themeVariant)
    .replace('<scheme>', pair.scheme);
}

export function themeForPair(pair) {
  return (themesRegistry.themes ?? []).find(theme =>
    (theme.lightVariant === pair.themeVariant && pair.scheme === 'light') ||
    (theme.darkVariant === pair.themeVariant && pair.scheme === 'dark')
  ) ?? null;
}

export function activationAttributesForPair(pair) {
  const theme = themeForPair(pair);
  if (!theme) {
    throw new Error(`No theme registry entry for pair ${pair?.themeVariant ?? '<missing>'}:${pair?.scheme ?? '<missing>'}.`);
  }
  const match = /^(data-[a-z0-9-]+)="([^"]+)"$/.exec(theme.activationSelector);
  if (!match) {
    throw new Error(`${theme.id} activationSelector must be a data attribute assignment.`);
  }
  return {
    [match[1]]: match[2],
    'data-astryx-media': pair.scheme,
  };
}

export function getDefaultPair(example) {
  return example.supportedPairs[0];
}

export {examplesManifest, renderParams, themePairs, themesRegistry};

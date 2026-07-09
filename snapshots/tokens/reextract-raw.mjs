import {
  extractScopeVariables,
  importCoreDefaults,
  rawThemePath,
  readPackageVersions,
  readThemeCss,
  repoRelative,
  resolveModes,
  selectedRegistryThemes,
  sortDeep,
  sortObject,
  writeJson,
} from './token-utils.mjs';

for (const theme of await selectedRegistryThemes()) {
  const outputPath = rawThemePath(theme);

  // Deliberately re-read the installed original packages instead of reading tokens.<theme>.json.
  const [{ cssPath, css }, packageVersions, coreDefaults] = await Promise.all([
    readThemeCss(theme),
    readPackageVersions(theme),
    importCoreDefaults(),
  ]);
  const cssScopeVariables = extractScopeVariables(css, theme.id);
  const resolvedAll = resolveModes(sortObject({ ...coreDefaults, ...cssScopeVariables }));
  const cssScopeResolved = {
    light: pickKeys(resolvedAll.light, Object.keys(cssScopeVariables)),
    dark: pickKeys(resolvedAll.dark, Object.keys(cssScopeVariables)),
  };

  await writeJson(outputPath, sortDeep({
    metadata: {
      packageVersions,
      cssPath: repoRelative(cssPath),
      cssVariableCount: Object.keys(cssScopeVariables).length,
      resolvedTokenCount: Object.keys(resolvedAll.light).length,
    },
    cssScopeVariables,
    cssScopeResolved,
    resolved: resolvedAll,
  }));

  console.log(`Wrote ${outputPath}`);
}

function pickKeys(map, keys) {
  return Object.fromEntries(keys.sort().map((key) => [key, map[key]]));
}

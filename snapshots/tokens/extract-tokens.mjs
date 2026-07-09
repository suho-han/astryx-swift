import { buildTokenSnapshot, selectedRegistryThemes, tokenSnapshotPath, writeJson } from './token-utils.mjs';

for (const theme of await selectedRegistryThemes()) {
  const outputPath = tokenSnapshotPath(theme);
  await writeJson(outputPath, await buildTokenSnapshot(theme));
  console.log(`Wrote ${outputPath}`);
}

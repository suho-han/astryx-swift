# Phase 3 Neutral Baseline Checklist

The neutral baseline is captured from the local package only: `node_modules/@astryxdesign/core@0.1.3` resolves to installed `@astryxdesign/core` version `0.1.3`.

The accepted baseline command is:

```sh
node .omo/scripts/phase3-core-normalization.mjs --package node_modules/@astryxdesign/core@0.1.3 --theme neutral --out .omo/evidence/g001-core-normalization.json && shasum -a 256 .omo/evidence/g001-neutral-baseline.json > .omo/evidence/g001-neutral-baseline.sha256
```

The baseline records the neutral theme, deterministic candidate decisions, all fourteen valid pair names from `snapshots/manifest/theme-pairs.json`, the current snapshot manifest example count, and SHA input metadata.

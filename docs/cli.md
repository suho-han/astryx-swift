# CLI

Route/source: https://astryx.atmeta.com/docs/cli

Status: Swift-specific tooling mirror. The public Astryx route documents the React/Node `npx astryx` CLI, JSON API, manifests, doctor checks, templates, swizzling, upgrades, and theme builds. This repository does not ship that public CLI. Astryft exposes repository-local npm scripts plus SwiftPM commands for token generation, manifest validation, snapshot generation, viewer QA, and package checks.

## Available repository commands

Run from the repository root unless noted.

| Command | Purpose |
| --- | --- |
| `npm run tokens:extract` | Extract pinned Astryx theme CSS custom properties into snapshot token artifacts. |
| `npm run tokens:generate` | Generate Swift token files under `Sources/Astryft/Theme/Generated/`. |
| `npm run tokens:generate-theme-model` | Generate the Swift theme model and registered theme variants. |
| `npm run tokens:compare` | Re-extract raw token values and compare them against generated output. |
| `npm run tokens:verify` | Run extraction, Swift generation, theme-model generation, and token comparison as one token pipeline. |
| `npm run tokens:neutral-baseline` | Check the Neutral theme baseline evidence. |
| `npm run manifest:validate` | Validate snapshot examples and manifest contracts. |
| `npm run site-inventory:validate` | Validate the locked public-site inventory contract. |
| `swift run AstryftSnapshotGen` | Render Swift snapshots from `snapshots/manifest/examples.json` into `snapshots/out/`. |
| `npm run visual:qa` | Capture React fixtures and produce side-by-side Swift/React visual QA artifacts. |
| `node scripts/verify-zero-dep.mjs` | Check that the shipped `Astryft` library target has no external package dependencies. |
| `swift build` / `swift test` | Build or test the Swift package when a verification pass requires it. |
| `cd viewer && npm run validate` / `npm run build` | Validate or build the comparison viewer. |

## Common focused flows

Token/model refresh:

```sh
npm run tokens:verify
```

Snapshot refresh after Swift UI or token changes:

```sh
npm run manifest:validate
swift run AstryftSnapshotGen
```

Focused visual QA after snapshots exist:

```sh
npm run visual:qa -- --example button-primary --themeVariant neutralLight --scheme light
```

## APIs/files

- `package.json`: root npm script registry.
- `scripts/verify-zero-dep.mjs`: zero-runtime-dependency check.
- `snapshots/tokens/*.mjs`: token extraction, generation, and comparison scripts.
- `snapshots/manifest/validate-manifest.mjs`: snapshot manifest validator.
- `snapshots/manifest/validate-site-inventory.mjs`: public-site inventory validator.
- `Sources/AstryftSnapshotGen/main.swift`: SwiftPM snapshot executable.
- `viewer/package.json` and `viewer/scripts/capture-react-fixtures.mjs`: viewer validation/build and visual QA tooling.

## Verification

Command availability was checked from `package.json`, `Package.swift`, `Sources/AstryftSnapshotGen/main.swift`, and the referenced script paths. Per this docs assignment, no project-wide build, test, lint, formatter, inventory, validator, token, snapshot, viewer, or visual QA gate was run.

## Boundaries

Do not treat this repo as the React `@astryxdesign/cli` package. There is no shipped `astryx` binary, typed CLI JSON envelope, `astryx search`, `astryx component`, `astryx docs`, `astryx template`, `astryx hook`, `astryx swizzle`, `astryx upgrade`, `astryx theme build`, or `astryx doctor` implementation here. Those public-route capabilities remain React/Astryx CLI concepts unless a future Swift-specific tool is explicitly added.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

# Tokens

Route/source: `/docs/tokens` — https://astryx.atmeta.com/docs/tokens

## Swift scope

Astryft consumes Astryx design tokens as generated Swift data. Token extraction starts from the pinned package registry in `snapshots/tokens/themes.json`, writes per-theme token snapshots under `snapshots/tokens/`, and generates Swift token sets used by components at runtime.

## APIs and files

- Registry of pinned theme packages: `snapshots/tokens/themes.json`.
- Generated token evidence: `snapshots/tokens/generated-values.<theme-id>.json` and `snapshots/tokens/tokens.<theme-id>.json`.
- Swift token model: `AstryftTokenSet` in `Sources/Astryft/Theme/Token.swift`.
- Generated Swift token families: `Sources/Astryft/Theme/Generated/*Tokens.swift`.
- Runtime token helpers: `Sources/Astryft/Support/ComponentTokens.swift`.

`AstryftTokenSet` groups raw token strings into `all`, `colors`, `spacing`, `radius`, `typography`, and `other`. Components normally access typed helpers rather than raw dictionaries.

```swift
@Environment(\.astryftTheme) private var theme

let gap = theme.spacing(.four, fallback: 16)
let color = theme.astryftColor("--color-text-primary", fallback: .primary)
let size = theme.astryftSize("--text-body-size", fallback: 16)
```

## Verification

Token parity is scoped to the seven pinned built-in theme packages. `snapshots/manifest/theme-parity-contract.json` records the expected generated/token snapshot files and hashes, while Swift tests and visual QA exercise the generated values through current component examples.

## Boundaries

- Token names mirror extracted Astryx CSS custom properties, but Astryft does not expose a public CSS variable system.
- Runtime apps should use `Theme` and component APIs, not edit generated token files.
- This route does not claim full public token-docs parity, custom-token authoring parity, or complete component/template parity.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

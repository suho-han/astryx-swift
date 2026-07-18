# Theme

Route/source: `/docs/theme` — https://astryx.atmeta.com/docs/theme

## Swift scope

Astryft themes are concrete Swift token sets generated from the built-in Astryx theme packages. `Theme` owns token selection; `RenderingScheme` and SwiftUI `ColorScheme` describe the light/dark rendering context only.

Phase 1/2 theme parity is limited to the built-in package contract in `snapshots/manifest/theme-parity-contract.json`.

## APIs and files

- `ThemeVariant`, `RenderingScheme`, `Theme`, and `ThemeRenderingPair`: `Sources/Astryft/Theme/Token.swift`.
- Generated built-in values and pair validation: `Sources/Astryft/Theme/NeutralTheme.swift`.
- SwiftUI environment modifier: `Sources/Astryft/Theme/Environment.swift`.
- Registry source: `snapshots/tokens/themes.json`.
- Pair contract: `snapshots/manifest/theme-pairs.json` and `snapshots/manifest/theme-parity-contract.json`.

Built-in themes:

- `.neutralLight` / `.neutralDark`
- `.stoneLight` / `.stoneDark`
- `.gothicLight` / `.gothicDark`
- `.matchaLight` / `.matchaDark`
- `.y2kLight` / `.y2kDark`
- `.butterLight` / `.butterDark`
- `.chocolateLight` / `.chocolateDark`

```swift
Card {
    Heading("Theme-aware content", level: 2)
}
.astryftTheme(.matchaDark)
.preferredColorScheme(.dark)
```

## Verification

`Theme.validRenderingPairs` exposes exactly 14 valid pairs: each `Light` variant renders with `.light`, and each `Dark` variant renders with `.dark`. The theme parity contract cross-checks the registry, generated token JSON, Swift `Theme` identities, and snapshot suffixes.

## Boundaries

- The current contract covers built-in theme packages only: Neutral, Stone, Gothic, Matcha, Y2K, Butter, and Chocolate at version `0.1.3`.
- Cross-product pairs such as `.stoneLight` rendered as dark mode are invalid for parity evidence.
- Custom theme provider, public theme gallery, web provider documentation, component, template, and full docs parity are future work, not claimed here.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

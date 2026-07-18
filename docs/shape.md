# Shape

- Route: `/docs/shape`
- Source URL: https://astryx.atmeta.com/docs/shape

Shape tokens define border radius for controls, containers, page-level surfaces, chat bubbles, and pill shapes. In Astryft, shape maps to SwiftUI through generated radius tokens and rounded SwiftUI shapes used by components.

## Swift/Astryft scope

Generated token keys include:

- `--radius-none`
- `--radius-inner`
- `--radius-element`
- `--radius-container`
- `--radius-page`
- `--radius-chat`
- `--radius-full`

Use the active `Theme` to resolve a radius value into SwiftUI points:

```swift
let controlRadius = theme.astryftRadius("--radius-element", fallback: 10)
let cardRadius = theme.astryftRadius("--radius-container", fallback: 12)
```

Components then apply the value with SwiftUI shapes such as `RoundedRectangle`, `UnevenRoundedRectangle`, `Capsule`, and `Circle`.

## Current implementation status

Implemented for current SwiftUI components:

- Generated radius token dictionaries exist for all registered theme variants.
- `Theme.astryftRadius(_:fallback:)` and `Theme.radiusPoint(forKey:fallback:)` convert `px`, `rem`, and numeric token values to SwiftUI points.
- Buttons, text inputs, checkbox markers, cards, dialogs, fields, skeletons, keycaps, and overlays use token-driven or theme-aware corner radii.
- Some theme-specific choices are implemented in components, such as Matcha card/page radius behavior and Y2K sharper page radius tokens.

Not implemented as full public-site parity:

- There is no public `AstryftShape` enum or global radius multiplier API.
- The public docs' concentric-radius CSS formula is not exposed as a reusable Swift API; components handle their own geometry where needed.
- SwiftUI curvature is platform-native and may not be pixel-identical to CSS border-radius in every case.

## Key APIs/files

- `Sources/Astryft/Theme/Token.swift` — `AstryftTokenSet.radius`.
- `Sources/Astryft/Support/ComponentTokens.swift` — radius lookup and point conversion.
- `Sources/Astryft/Theme/Generated/*Tokens.swift` — generated `--radius-*` values.
- `Sources/Astryft/Card/Card.swift`, `Sources/Astryft/Dialog/Dialog.swift`, `Sources/Astryft/Forms/`, `Sources/Astryft/Buttons/` — representative radius consumers.
- `snapshots/tokens/generated-values.*.json` — source evidence for generated radius tokens.
- `artifacts/visual-qa/latest/` — current rounded-corner visual baseline.

## Verification guidance

- Compare radius token values in `snapshots/tokens/generated-values.<theme>.json` against `Sources/Astryft/Theme/Generated/<Theme>Tokens.swift`.
- Inspect focused visual QA rows for buttons, cards, dialogs, popovers, fields, badges, and Y2K/Matcha themes when changing radius behavior.
- Use component-level snapshot or unit coverage for any new reusable radius helper.

## Boundaries

Document and use generated shape tokens, but do not promise CSS radius multiplier or concentric-radius parity until those APIs exist. Avoid hardcoded corner radii in new components unless they are an explicit, verified compatibility override.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

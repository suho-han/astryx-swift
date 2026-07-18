# Color

- Route: `/docs/color`
- Source URL: https://astryx.atmeta.com/docs/color

Semantic color tokens define surfaces, text, icons, borders, overlays, and status colors. In Astryft, the public Astryx color-doc intent maps to SwiftUI through the active `Theme` and generated token dictionaries, not through raw hex values in app code.

## Swift/Astryft scope

Astryft supports the seven pinned Astryx theme families in light and dark variants: Neutral, Stone, Gothic, Matcha, Y2K, Butter, and Chocolate. Apply one explicit token variant with `.astryftTheme(...)`; SwiftUI `ColorScheme` is only the rendering companion.

```swift
Astryft.VStack(gap: .three) {
    Heading("Billing", level: 2)
    Badge(label: "Paid", variant: .success)
}
.astryftTheme(.neutralLight)
```

Inside components, colors resolve from semantic token keys:

```swift
theme.astryftColor("--color-background-surface", fallback: .clear)
theme.astryftColor("--color-text-primary", fallback: .primary)
theme.astryftColor("--color-border", fallback: .secondary.opacity(0.25))
```

## Current implementation status

Implemented for the current SwiftUI surface:

- Generated color token dictionaries exist for all seven theme families and both light/dark variants.
- `Theme` exposes `AstryftTokenSet.colors` plus `Theme.astryftColor(_:fallback:)` / `Theme.color(forKey:fallback:)`.
- Core and Phase 3 SwiftUI components consume semantic colors for backgrounds, text, icons, borders, overlays, tracks, and status states.
- The approved visual QA baseline at `artifacts/visual-qa/latest/report.json` covers 350 representative React-versus-Swift rows across 14 valid theme/rendering pairs.

Not implemented as full public-site parity:

- Public Astryx data/brand color token families such as `--color-data-*` and `--color-brand` are not present in the current generated Swift token files.
- Astryft does not expose StyleX token variables; Swift code reads tokens through `Theme`.

## Key APIs/files

- `Sources/Astryft/Theme/Token.swift` — `ThemeVariant`, `RenderingScheme`, `AstryftTokenSet`, `Theme`.
- `Sources/Astryft/Theme/Environment.swift` — `.astryftTheme(_:)` and `EnvironmentValues.astryftTheme`.
- `Sources/Astryft/Support/ComponentTokens.swift` — color lookup and hex parsing helpers.
- `Sources/Astryft/Theme/Generated/*Tokens.swift` — generated Swift token dictionaries.
- `snapshots/tokens/themes.json` — pinned theme package registry.
- `snapshots/tokens/generated-values.*.json` and `snapshots/tokens/tokens.*.json` — token evidence for generated output.

## Verification guidance

Use focused checks rather than claiming broad parity:

- Compare a color key in `snapshots/tokens/generated-values.<theme>.json` with the matching `Sources/Astryft/Theme/Generated/<Theme>Tokens.swift` entry.
- Exercise representative components that use surface, text, border, overlay, and status colors.
- Inspect `artifacts/visual-qa/latest/index.html` and `report.json` for current baseline coverage; treat it as representative evidence, not full docs/components/templates parity.

## Boundaries

Prefer semantic tokens over hardcoded colors. Add new Swift token consumers through `Theme` helpers. Do not document ungenerated public Astryx tokens as supported until they exist in `snapshots/tokens/` and generated Swift token files.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

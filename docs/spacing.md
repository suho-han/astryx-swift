# Spacing

- Route: `/docs/spacing`
- Source URL: https://astryx.atmeta.com/docs/spacing

Spacing tokens provide the rhythm for gaps, padding, and component sizing. Astryft mirrors the Astryx 4-point scale through generated token values and a Swift enum for the most-used steps.

## Swift/Astryft scope

The generated scale includes `--spacing-0`, `--spacing-0-5`, `--spacing-1`, `--spacing-1-5`, and integer steps through `--spacing-12`. Neutral's generated values follow the expected 0, 2, 4, 6, 8, 12, 16 ... 48 point progression.

Use typed spacing where available:

```swift
Astryft.VStack(gap: .four, padding: .three) {
    Heading("Profile", level: 2)
    TextInput(label: "Email", value: $email)
}
```

Resolve spacing manually when building custom components:

```swift
let gap = theme.spacing(.two, fallback: 8)
let custom = theme.astryftSpacing("--spacing-7", fallback: 28)
```

## Current implementation status

Implemented for current SwiftUI layouts and components:

- `AstryftSpacing` covers `.zero`, `.half`, `.one`, `.oneAndHalf`, `.two`, `.three`, `.four`, `.five`, `.six`, `.eight`, and `.ten`.
- `Theme.spacing(_:)`, `Theme.spacingPoint(forKey:)`, and `Theme.astryftSpacing(_:)` resolve generated spacing tokens to SwiftUI points.
- Layout components (`Astryft.HStack`, `Astryft.VStack`, `Grid`, `Section`, `Divider`) and controls/forms/content components use token-driven spacing.
- `AstryftControlSize` maps control size to generated element-size and padding tokens.

Not implemented as full public-site parity:

- `AstryftSpacing` does not currently expose typed enum cases for every generated integer step (`7`, `9`, `11`, `12`); those can still be resolved by raw token key.
- CSS margin/gap/style prop APIs and StyleX token variables are not modeled in Swift.
- Responsive CSS spacing compensation is represented only where specific SwiftUI components implement equivalent behavior.

## Key APIs/files

- `Sources/Astryft/Support/ComponentTokens.swift` — `AstryftSpacing`, `AstryftControlSize`, spacing lookup, and point conversion.
- `Sources/Astryft/Theme/Token.swift` — `AstryftTokenSet.spacing`.
- `Sources/Astryft/Theme/Generated/*Tokens.swift` — generated spacing and element-size tokens.
- `Sources/Astryft/Layout/HStack.swift`, `VStack.swift`, `Grid.swift`, `Section.swift`, `Divider.swift` — layout consumers.
- `snapshots/tokens/generated-values.*.json` — token evidence.
- `artifacts/visual-qa/latest/report.json` — representative layout/rendering baseline.

## Verification guidance

- Confirm generated spacing values in `snapshots/tokens/generated-values.<theme>.json` and matching Swift generated token files.
- Use focused component checks for layout consumers when changing spacing semantics.
- Inspect visual QA rows for grids, forms, dialogs, tables, and cards; the current 350-row baseline is representative, not a full public-site parity claim.

## Boundaries

Prefer `AstryftSpacing` for public SwiftUI APIs and raw token lookup only when a generated step lacks a typed case. Do not document arbitrary pixel spacing as supported design-system spacing.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

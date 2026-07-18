# Motion

- Route: `/docs/motion`
- Source URL: https://astryx.atmeta.com/docs/motion

Motion tokens define animation duration and easing. The public Astryx docs emphasize purposeful motion, fast feedback for frequent interactions, spatial orientation for panels/dialogs, and respect for reduced-motion preferences. Astryft currently preserves the motion tokens but does not yet expose a Swift animation API.

## Swift/Astryft scope

Duration and easing values are generated into every theme token set. Current token keys include:

- `--duration-fast-min`, `--duration-fast`, `--duration-fast-max`
- `--duration-medium-min`, `--duration-medium`, `--duration-medium-max`
- `--duration-slow-min`, `--duration-slow`, `--duration-slow-max`
- `--ease-standard`
- `--transition-fast`, `--transition-normal`

They can be inspected through the active theme as raw token strings:

```swift
let fast = theme.tokenValue("--duration-fast")
let easing = theme.tokenValue("--ease-standard")
```

## Current implementation status

Implemented for token availability:

- Generated token files under `Sources/Astryft/Theme/Generated/` retain duration, transition, and easing tokens.
- `snapshots/tokens/generated-values.*.json` records the generated values per theme.
- Theme variants can carry different motion values; for example, Y2K and Gothic generated tokens differ from Neutral/Stone/Matcha/Butter/Chocolate durations.

Not implemented as full public-site parity:

- Astryft does not provide typed duration/easing enums, cubic-bezier parsing, or a `Theme` animation helper.
- Components do not currently implement a shared motion system or a package-level reduced-motion policy.
- SwiftUI transitions are not documented as matching public Astryx web transitions.

## Key APIs/files

- `Sources/Astryft/Theme/Token.swift` — `AstryftTokenSet.all` and `.other` include motion tokens.
- `Sources/Astryft/Support/ComponentTokens.swift` — `Theme.tokenValue(_:)` for raw token lookup.
- `Sources/Astryft/Theme/Generated/*Tokens.swift` — generated motion token values.
- `snapshots/tokens/themes.json` — registered theme families and versions.
- `snapshots/tokens/generated-values.*.json` — generated token evidence.
- `artifacts/visual-qa/latest/report.json` — representative visual baseline; not a motion-behavior test suite.

## Verification guidance

- Confirm token presence in generated Swift files and `snapshots/tokens/generated-values.*.json` for each registered theme.
- For any future animated component, add focused behavior checks for normal and reduced-motion paths.
- Use visual QA only as supplemental rendering evidence; static PNG comparison cannot prove animation timing, easing, or interaction blocking.

## Boundaries

Do not claim that Astryft matches public Astryx motion behavior until there are typed Swift APIs and focused behavior tests. Until then, this route documents token availability and the intended design guidance for future SwiftUI motion work.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

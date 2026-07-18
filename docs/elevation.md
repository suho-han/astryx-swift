# Elevation

- Route: `/docs/elevation`
- Source URL: https://astryx.atmeta.com/docs/elevation

Elevation tokens describe visual depth through shadow levels and inset state rings. In Astryft today, those tokens are preserved in the generated theme data, while SwiftUI components use a small amount of hand-authored Swift shadow behavior where needed.

## Swift/Astryft scope

Generated token sets include Astryx shadow keys such as:

- `--shadow-low`
- `--shadow-med`
- `--shadow-high`
- `--shadow-inset-hover`
- `--shadow-inset-selected`
- `--shadow-inset-success`
- `--shadow-inset-warning`
- `--shadow-inset-error`

They are available as raw token strings through the active theme:

```swift
let rawShadow = theme.tokenValue("--shadow-med")
```

SwiftUI does not accept CSS `box-shadow` strings directly, so reusable shadow parsing is not a public Astryft API yet.

## Current implementation status

Implemented for token preservation and limited component rendering:

- Generated Swift tokens retain shadow keys in `AstryftTokenSet.all` and `AstryftTokenSet.other` for every registered theme variant.
- `Dialog` applies a SwiftUI shadow for non-fullscreen dialogs.
- Phase 3 overlay fixtures include tuned SwiftUI shadow values used for representative visual QA.
- The approved visual QA baseline at `artifacts/visual-qa/latest/report.json` includes dialog, popover, tooltip, toast, and other examples where elevation-like rendering can be inspected.

Not implemented as full public-site parity:

- There is no typed `Elevation` enum or `Theme.astryftShadow(...)` parser for CSS shadow token strings.
- CSS inset shadow rings are not globally translated into a reusable SwiftUI modifier.
- Visual QA confirms the current representative baseline only; it is not a complete proof of every elevation state from the public docs.

## Key APIs/files

- `Sources/Astryft/Theme/Token.swift` — `AstryftTokenSet.other` stores non-color/non-spacing token buckets.
- `Sources/Astryft/Theme/Generated/*Tokens.swift` — generated `--shadow-*` token values.
- `Sources/Astryft/Dialog/Dialog.swift` — current dialog SwiftUI shadow use.
- `Sources/Astryft/Overlay/Phase3OverlayFixtures.swift` — fixture-specific shadow tuning.
- `snapshots/tokens/generated-values.*.json` — source evidence for generated shadow tokens.
- `artifacts/visual-qa/latest/` — current React/Swift side-by-side baseline.

## Verification guidance

For docs parity, verify the documented support level instead of running broad gates:

- Check that each generated theme token file contains `--shadow-low`, `--shadow-med`, `--shadow-high`, and inset shadow tokens.
- Inspect focused visual QA rows for dialog/popover/tooltip/toast examples in `artifacts/visual-qa/latest/index.html`.
- If adding typed elevation later, test CSS-like token parsing separately from component rendering.

## Boundaries

Use elevation documentation as a token/status mirror, not a promise of public CSS `box-shadow` parity. New Swift component shadows should either use existing tuned behavior or introduce a real token-to-Swift mapping with tests; do not silently parse CSS shadow strings with partial or lossy behavior.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

# Browser support

Source route: https://astryx.atmeta.com/docs/browser-support

## Swift/Astryft scope

The public Astryx route explains browser tiers for the React/web package. Astryft is the SwiftUI port, so this mirror translates that intent to Apple platform and snapshot support rather than browser support.

Astryft currently targets iOS 17+ and macOS 14+ through a zero external runtime-dependency SwiftPM `Astryft` library product. The SwiftUI layer does not use CSS anchor positioning, the Popover API, CSS `light-dark()`, DOM feature detection, or browser cascade layers.

## Current implementation status

- Phase 0 inventory locked the public site scope: 20 docs routes, 196 component/use/provider/utility routes, 42 sitemap template routes, and `/themes`.
- Full public-site parity is not complete. Existing visual QA covers a representative 25-example SwiftUI matrix across 14 valid theme/rendering pairs, not every public route.
- Phase 1 parity covers only the built-in theme registry, generated tokens, and valid rendering pairs for Neutral, Stone, Gothic, Matcha, Y2K, Butter, and Chocolate.
- This document is a Swift docs mirror for the browser-support route; it does not change the inventory coverage state or add new platform guarantees.

## Key APIs and files

- `Package.swift` — supported Swift package products and platform floor.
- `Sources/Astryft/Theme/Environment.swift` — `.astryftTheme(_:)` and `EnvironmentValues.astryftTheme`.
- `Sources/Astryft/Theme/Token.swift` and `Sources/Astryft/Theme/NeutralTheme.swift` — `Theme`, `ThemeVariant`, `RenderingScheme`, and `Theme.validRenderingPairs`.
- `snapshots/tokens/themes.json` — Phase 1 theme registry source of truth.
- `snapshots/manifest/theme-pairs.json` — valid light/dark Swift rendering pairs.
- `viewer/scripts/capture-react-fixtures.mjs` — browser-based React comparison tooling; tooling only, not a Swift runtime dependency.

## Verification guidance

For a platform support change, verify the exact surface rather than running broad gates by default:

- Confirm `Package.swift` still declares the intended iOS/macOS deployment targets.
- Run focused Swift tests for the changed platform-sensitive API.
- For visual changes, regenerate the affected Swift snapshot and run `npm run visual:qa -- --example <id> --themeVariant <variant> --scheme <scheme>` after snapshots exist.
- For release closeout, the parent integration flow owns full Swift tests, snapshot generation, manifest validation, and visual QA.

## Boundaries versus the web docs

- Browser tiers, `CSS.supports`, polyfills, cascade layers, and user-agent/version guidance do not map 1:1 to SwiftUI.
- Web-only layered-surface concerns such as CSS anchor positioning are replaced by SwiftUI layout and presentation behavior.
- The React viewer and Chrome capture path are QA tooling for parity evidence, not an Astryft runtime support target.
- Do not claim public browser support parity from this Swift package; claim only the Apple platform support that is encoded and verified in this repository.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

# Core

Route/source: https://astryx.atmeta.com/docs/core

Status: Swift-specific core package mirror. The public Astryx route describes `@astryxdesign/core`, a React component library with component docs, page templates, and CLI integration. Astryft is the SwiftUI package in this repository; it mirrors selected Astryx names and token intent without claiming full React package parity.

## Package surface

`Package.swift` defines:

- Library product: `Astryft`, target `Sources/Astryft/`.
- Executable product: `AstryftSnapshotGen`, target `Sources/AstryftSnapshotGen/`.
- Test target: `Tests/AstryftTests/`.
- Platforms: iOS 17+ and macOS 14+.
- Swift tools: 5.9.

Consumer import:

```swift
import SwiftUI
import Astryft
```

Apply theme context with:

```swift
ContentView()
    .astryftTheme(.neutralLight)
```

`AstryftMetadata` currently exposes the module name and package version string.

## Implemented SwiftUI areas

Core Swift files are organized by shipped surface:

| Area | Files/examples |
| --- | --- |
| Theme/tokens | `Sources/Astryft/Theme/Token.swift`, `NeutralTheme.swift`, `Environment.swift`, `Theme/Generated/*.swift` |
| Layout | `Center`, `Grid`, `HStack`, `VStack`, `Divider`, `Section` under `Sources/Astryft/Layout/` |
| Buttons | `Button`, `IconButton`, `ToggleButton`, `ButtonGroup` under `Sources/Astryft/Buttons/` |
| Content | `Avatar`, `Badge`, `Banner`, `Heading`, `Icon`, `Link`, plus Phase 3 content helpers under `Sources/Astryft/Content/` |
| Forms | `Field`, `TextInput`, `CheckboxInput`, and related controls under `Sources/Astryft/Forms/` |
| Card/dialog/overlay/navigation/data display | `Sources/Astryft/Card/`, `Dialog/`, `Overlay/`, `Navigation/`, `DataDisplay/` |
| Templates | `Sources/Astryft/Templates/Templates.swift` |
| Support | Component variants and token helpers under `Sources/Astryft/Support/` |

Component checklists in `docs/checklists/` record per-component implementation and deferred scope. They are the closest local substitute for the public React package's generated component docs.

## Theme contract

Astryft currently registers seven pinned Astryx theme families, each with light and dark variants: Neutral, Stone, Gothic, Matcha, Y2K, Butter, and Chocolate. `Theme.validRenderingPairs` records the supported light/dark rendering pairs. SwiftUI `ColorScheme` is a rendering hint; the active token set is selected by `Theme`.

## Validation and generation

Related repository tooling:

- `npm run tokens:verify`: token extraction/generation/comparison pipeline.
- `npm run manifest:validate`: snapshot manifest validation.
- `swift run AstryftSnapshotGen`: Swift snapshot rendering.
- `npm run visual:qa`: React fixture capture and side-by-side visual QA.
- `node scripts/verify-zero-dep.mjs`: shipped-library dependency boundary check.
- `swift build` and `swift test`: Swift package verification when appropriate.

## Verification

Source facts were checked against `Package.swift`, `Sources/Astryft/Astryft.swift`, `Sources/Astryft/Theme/Environment.swift`, `Sources/Astryft/Theme/Token.swift`, `Sources/Astryft/Theme/NeutralTheme.swift`, the `Sources/Astryft/` directory layout, and root `package.json`. Per this docs assignment, no build, test, lint, formatter, inventory, validator, token, snapshot, viewer, or visual QA gate was run.

## Boundaries

Astryft is not `@astryxdesign/core` and does not expose React props, StyleX styling, DOM behavior, generated `.doc.mjs` component docs, swizzling, hooks, providers, or the public Astryx CLI/template system. Current docs/components/templates coverage is incremental and checklist-backed; this page documents the Swift package surface, not full public-site parity.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

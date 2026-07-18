# Styling libraries

Route/source: `/docs/styling-libraries` — https://astryx.atmeta.com/docs/styling-libraries

## Swift scope

The public Astryx route describes styling-library choices for the web package. In Astryft, styling-library setup maps to SwiftUI composition instead: no CSS-in-JS package, CSS framework, Tailwind setup, or web bundler integration is required by the shipped `Astryft` library product.

## APIs and files

- `Package.swift` exposes the zero external runtime-dependency `Astryft` library product.
- `Sources/Astryft/Theme/Environment.swift` provides `.astryftTheme(_:)` for SwiftUI environment styling.
- `Sources/Astryft/Support/ComponentTokens.swift` converts Astryx token strings into SwiftUI values for component internals.
- `snapshots/tokens/themes.json` records the seven pinned web theme packages used by tooling to generate Swift token assets; those packages are not runtime Swift styling dependencies.

```swift
import SwiftUI
import Astryft

struct Example: View {
    var body: some View {
        Card {
            Heading("No styling library setup", level: 3)
        }
        .astryftTheme(.neutralLight)
    }
}
```

## Verification

The dependency boundary is guarded by the package layout and zero-dependency verification outside this docs-only change. Visual behavior is checked through the representative React-versus-Swift QA matrix, not by installing web styling libraries in Swift.

## Boundaries

- Do not import Astryx web CSS or theme packages into app runtime code.
- Do not expect web class names, CSS variables, style props, or provider APIs to exist in Swift.
- This page does not claim parity with every public styling-library recipe; it documents the current SwiftUI replacement boundary.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

# Getting started with Astryft
Source route: https://astryx.atmeta.com/docs/getting-started


Astryft is a SwiftUI package. Phase 2 targets iOS 17+ and macOS 14+ with a zero external runtime-dependency `Astryft` library product and seven registry-backed themes: Neutral, Stone, Gothic, Matcha, Y2K, Butter, and Chocolate.

## Add the package

In Xcode, add the canonical public repository URL as a Swift Package dependency, then add the `Astryft` product to your app target. Astryft is still pre-release for this readiness milestone: `0.0.0` remains acceptable project metadata, but consumers should pin the public `main` branch until a semver tag exists.

```swift
.package(url: "https://github.com/suho-han/astryx-swift.git", branch: "main")
```

Then depend on the product:

```swift
.product(name: "Astryft", package: "astryx-swift")
```

## Import the module

```swift
import SwiftUI
import Astryft
```

## Apply a theme

`Theme` owns the token variant. SwiftUI `ColorScheme` is only a rendering hint, so choose the token variant explicitly:

```swift
struct ContentView: View {
    var body: some View {
        Astryft.VStack(gap: .four) {
            Heading("Welcome", level: 2)
            Astryft.Button(label: "Continue", action: {})
        }
        .astryftTheme(.neutralLight)
    }
}
```

For dark rendering, use the matching dark theme variant and render in a dark color scheme, for example `.astryftTheme(.stoneDark)`. Valid snapshot/viewer pairs are enumerated in `snapshots/manifest/theme-pairs.json`; Phase 2 has 14 pairs: each registered theme's `Light` variant with `light`, and each `Dark` variant with `dark`.

Available theme variants are:

- `.neutralLight` / `.neutralDark`
- `.stoneLight` / `.stoneDark`
- `.gothicLight` / `.gothicDark`
- `.matchaLight` / `.matchaDark`
- `.y2kLight` / `.y2kDark`
- `.butterLight` / `.butterDark`
- `.chocolateLight` / `.chocolateDark`


## Render a form

```swift
struct SettingsExample: View {
    @State private var email = "user@example.com"

    var body: some View {
        Card(maxWidth: 420) {
            Astryft.VStack(gap: .three) {
                TextInput(type: .email, label: "Email", value: $email)
                CheckboxInput(label: "Enable notifications", value: .checked)
            }
        }
        .astryftTheme(.neutralLight)
    }
}
```

Theme packages and activation metadata are registry-driven from `snapshots/tokens/themes.json`. The React comparison viewer uses that registry to load theme CSS and set the matching `data-astryx-theme` activation attribute.

## Compare against the React original

Generate Swift snapshots and run the viewer:

```sh
npm install
npm run manifest:validate
swift run AstryftSnapshotGen
cd viewer
npm install
npm run validate
npm run build
```

The viewer uses `snapshots/manifest/examples.json` as the shared contract for live React examples and Swift PNG lookup. Phase 2 is themes-only: it expands the existing Phase-1 examples across the 14 valid theme pairs; new components, templates, and static-state fixtures are deferred to Phase 3.

## Boundary

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

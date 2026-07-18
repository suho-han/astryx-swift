# Getting started with Astryft

Source route: https://astryx.atmeta.com/docs/getting-started
Astryft is a SwiftUI package for building apps with the astryx design system. It works on iOS 17+ and macOS 14+, and the `Astryft` library itself has no external runtime dependencies.

## Quick Start with AI

Use this prompt when you want an AI coding assistant to install Astryft and render a first screen:

```text
Add Astryft from https://github.com/suho-han/astryx-swift.git on the main branch.
Import SwiftUI and Astryft, then create a ContentView with a Heading and primary Button.
Apply the neutral light theme with .astryftTheme(.neutralLight).
Keep the Astryft package dependency branch-pinned until a semver tag exists.
```

A good AI-generated first pass should include these pieces:

- `import SwiftUI`
- `import Astryft`
- `.package(url: "https://github.com/suho-han/astryx-swift.git", branch: "main")`
- `.product(name: "Astryft", package: "astryx-swift")`
- `.astryftTheme(.neutralLight)`

Then ask the assistant to run `swift build` and keep any viewer or snapshot tooling outside the shipped app target.

## 1. Add the package

In Xcode:

1. Open **File → Add Package Dependencies…**
2. Paste this URL:

```text
https://github.com/suho-han/astryx-swift.git
```

3. Choose the `main` branch.
4. Add the `Astryft` product to your app target.

If you manage dependencies in `Package.swift`, add the package like this:

```swift
.package(url: "https://github.com/suho-han/astryx-swift.git", branch: "main")
```

Then add the product to your target:

```swift
.product(name: "Astryft", package: "astryx-swift")
```

Astryft is still pre-release, so branch pinning is expected until a semver tag is available.

## 2. Import Astryft

Use Astryft from a SwiftUI file:

```swift
import SwiftUI
import Astryft
```

## 3. Render your first Astryft view

Astryft components are normal SwiftUI views. Build your view, then apply a theme:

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

The theme controls the design tokens. For dark mode, use a matching dark theme such as `.stoneDark`.

## 4. Pick a theme

Available themes:

- `.neutralLight` / `.neutralDark`
- `.stoneLight` / `.stoneDark`
- `.gothicLight` / `.gothicDark`
- `.matchaLight` / `.matchaDark`
- `.y2kLight` / `.y2kDark`
- `.butterLight` / `.butterDark`
- `.chocolateLight` / `.chocolateDark`

## 5. Build a small form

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

## 6. Compare with the React reference

To regenerate snapshots and open the comparison viewer:

```sh
npm install
npm run manifest:validate
swift run AstryftSnapshotGen
cd viewer
npm install
npm run validate
npm run build
```

The viewer uses `snapshots/manifest/examples.json` to pair live React examples with Swift snapshot images.

## Boundaries versus the web docs

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

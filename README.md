# Astryft

Astryft is a SwiftUI package that brings Meta's astryx design system to native Apple apps.

```swift
import Astryft
```

## Website

Open the deployed GitHub Pages site and comparison viewer:

- https://suho-han.github.io/astryx-swift/
- https://suho-han.github.io/astryx-swift/compare/

## Attribution

Astryft is an independent SwiftUI reinterpretation of Meta's [astryx](https://astryx.atmeta.com/) design vocabulary. Meta and astryx are referenced for source attribution only; this project is not affiliated with or endorsed by Meta.

## What is included

Astryft currently provides:

- A zero-runtime-dependency `Astryft` Swift library product.
- SwiftUI components that follow astryx naming and design vocabulary.
- Theme variants for Neutral, Stone, Gothic, Matcha, Y2K, Butter, and Chocolate.
- Snapshot tooling and a web comparison viewer for checking Swift output against the React reference.
- Getting-started documentation for package consumers.

Tooling and viewer code live outside the shipped Swift library boundary.

## Install

Add the package from the public repository:

```swift
.package(url: "https://github.com/suho-han/astryx-swift.git", branch: "main")
```

Then depend on the product:

```swift
.product(name: "Astryft", package: "astryx-swift")
```

Astryft is still pre-release, so use the `main` branch until a semver tag is available.

## First use

```swift
import SwiftUI
import Astryft

struct ContentView: View {
    var body: some View {
        Astryft.Button(label: "Continue", action: {})
            .astryftTheme(.neutralLight)
    }
}
```

For more setup details, read `docs/getting-started.md` or open the docs page in the viewer.

## Verify locally

```sh
npm install
npm run tokens:verify
npm run manifest:validate
swift run AstryftSnapshotGen
swift build
swift test
node scripts/verify-zero-dep.mjs
cd viewer
npm install
npm run validate
npm run build
```

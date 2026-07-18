# Project Overview

Astryft is the SwiftUI port of Meta's astryx design system for iOS 17+ and macOS 14+. The approved Phase 1 plan covers the token/theme system, Neutral light and dark themes, roughly 25 core components, three composed templates, a snapshot pipeline, a web comparison viewer, and getting-started documentation.

Approved plan artifact: `.gjc/_session-019f31a3-156e-7000-a740-348970c69d0f/plans/ralplan/019f31a3-156e-7000-a740-348970c69d0f/pending-approval.md`.

## Core constraints

- Swift tools 5.9+.
- Platforms: iOS 17+ and macOS 14+.
- The shipped `Astryft` library product has zero external dependencies.
- `AstryftSnapshotGen` is a separate executable target and may depend on `Astryft` plus first-party Apple frameworks.
- Original astryx React packages and Neutral theme CSS are the source of truth for tokens and comparison.
- Theme variant selection is owned by `Theme`; SwiftUI `ColorScheme` is only a rendering hint.

## Module naming

The Swift package and public module are named `Astryft`. Consumers import the library with `import Astryft`. Public component type names mirror astryx names; SwiftUI naming collisions are resolved by qualification, such as `Astryft.Button` externally and `SwiftUI.Button` internally.

# Astryft

Astryft is a SwiftUI port of Meta's astryx design system. The package name and public module are `Astryft`, imported by consumers with:

```swift
import Astryft
```

## Phase 1 scope

Phase 1 establishes the first SwiftUI foundation for astryx parity:

- Neutral light and dark token/theme system.
- Approximately 25 core components using the original astryx type names.
- Three templates composed from core components.
- Snapshot generation with a web comparison viewer for React-original vs Swift-rendered output.
- Getting-started documentation after the scaffold is in place.

The shipped `Astryft` library target is constrained to zero external runtime dependencies. Tooling and comparison surfaces live outside the library product boundary.

## Basic verification commands

These commands cover the current Phase 1 token, component, snapshot, and viewer surfaces:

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

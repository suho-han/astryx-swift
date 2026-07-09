# Architecture

Astryft is a SwiftPM monorepo centered on the zero-dependency `Astryft` library product. The planned scaffold separates shipped library code, snapshot tooling, token assets, viewer assets, and documentation so development tooling cannot leak into the runtime dependency graph.

## Layout

- `Sources/Astryft/`: shipped SwiftUI library target.
- `Sources/AstryftSnapshotGen/`: macOS snapshot executable target that imports `Astryft`.
- `Tests/AstryftTests/`: library tests.
- `snapshots/`: token extraction, raw token evidence, manifests, render parameters, and generated PNG output.
- `viewer/`: Vite + React comparison viewer for the live astryx original beside Swift snapshots.
- `docs/`: project architecture, checklists, approvals, and user documentation.

## Theme ownership

Theme variants are owned by `Theme`. Phase 2 has seven registry-backed themes, each with a light and dark token variant: Neutral, Stone, Gothic, Matcha, Y2K, Butter, and Chocolate. These values select the active token set. SwiftUI `ColorScheme` is a rendering hint for previews and snapshots, not the token selector. Valid pairs are recorded once in `snapshots/manifest/theme-pairs.json`: each `<theme>Light` variant renders with `.light`, and each `<theme>Dark` variant renders with `.dark`; cross-products are invalid.

## Dependency boundary

The `Astryft` library target must not declare external package dependencies. Token extraction, code generation, snapshot generation, viewer code, and validation scripts are tooling surfaces outside the shipped library product.

## Snapshot and viewer flow

The flow extracts pinned CSS custom properties for every theme in `snapshots/tokens/themes.json`, generates Swift token definitions plus the Swift theme model, and verifies generated values non-circularly by comparing each theme's Swift output to a fresh raw dump from that theme's pinned original package rather than to generation-time JSON. Snapshot generation and viewer pairing consume the shared registry/theme-pair sources so only the valid Theme-owned variant/rendering pairs are rendered.

## Theme registry

`snapshots/tokens/themes.json` is the Phase 2 source of truth for theme package name, exact version, Swift enum prefix, light/dark variant names, CSS import path, activation selector, activation scope, and snapshot suffixes. Tooling uses this registry to generate per-theme token artifacts, `ThemeVariant`, `Theme.ID`, `Theme.<name>Light/.<name>Dark`, `Theme.validRenderingPairs`, and `snapshots/manifest/theme-pairs.json`.

## Phase boundaries

Phase 2 is themes-only. It expands the existing Phase-1 examples across the 14 valid theme pairs and keeps Component Batch B, new templates, and additional static-state fixtures deferred to Phase 3.

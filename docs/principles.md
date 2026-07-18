# Principles

Source route: https://astryx.atmeta.com/docs/principles

## Swift/Astryft scope

The public Astryx principles route describes how consumers should build with the design system: prefer components, use semantic tokens, keep code theme-agnostic, and avoid invented props or hardcoded styling. Astryft applies the same intent to SwiftUI.

Use shipped SwiftUI components when they cover the job, then compose regular SwiftUI around them only where the port does not yet expose a matching Astryx surface. Apply `Theme` through `.astryftTheme(_:)` and read token-backed behavior through existing components instead of hardcoding colors, spacing, radii, or typography.

## Current implementation status

- Phase 0 inventory locks the public site surfaces before each parity update.
- Phase 1 implements the built-in theme registry/token/rendering-pair contract for seven pinned theme families.
- Current route-scoped parity evidence covers 198 public component routes and 42 template routes, but remains bounded to the pinned sitemap contract, Swift API mappings, visual QA rows, and non-visual behavior/API attestations.
- Public-site parity is evidence-scoped; arbitrary live-site JavaScript internals and future Astryx route additions require a new inventory refresh.

## Working rules for SwiftUI

- Prefer `Astryft.Button`, `TextInput`, `CheckboxInput`, `Card`, `Banner`, `Dialog`, `Heading`, `Badge`, `Link`, layout wrappers, and existing template views before raw SwiftUI primitives.
- Keep app state in SwiftUI bindings or app-owned models; Astryft views should receive values and actions instead of owning product workflow state.
- Use semantic theme APIs and component props; avoid literal hex colors, one-off `CGFloat` spacing, and custom shadows unless a missing route explicitly requires new implementation.
- Treat `Card` as a grouped surface, not a universal row wrapper. Dense data should use row/list/table-style surfaces where available.
- Do not invent Swift props by analogy with React docs. Inspect the Swift source and tests first.

## Key APIs and files

- `Sources/Astryft/Theme/Environment.swift` — theme environment and `.astryftTheme(_:)`.
- `Sources/Astryft/Theme/Token.swift` — token containers, theme IDs, variants, and rendering schemes.
- `Sources/Astryft/Support/ComponentTokens.swift` and `Sources/Astryft/Support/ComponentVariants.swift` — shared component styling support.
- `Sources/Astryft/Buttons/`, `Sources/Astryft/Forms/`, `Sources/Astryft/Content/`, `Sources/Astryft/Layout/`, `Sources/Astryft/Dialog/` — current SwiftUI component groups.
- `Tests/AstryftTests/` — executable examples of expected Swift APIs and invariants.
- `snapshots/manifest/examples.json` — visual QA example contract.

## Verification guidance

- Before documenting or using an API, inspect the Swift declaration and its focused tests.
- For token/theme behavior, check all 14 valid `Theme.validRenderingPairs` rather than a single Neutral example.
- For component behavior, add or run focused tests in `Tests/AstryftTests/` and use a narrow visual QA capture when the change affects appearance.
- Parent integration owns full project gates; route mirror docs do not update inventory or status.

## Boundaries versus the web docs

- `xstyle`, StyleX, Tailwind classes, CSS custom properties in app code, `useLinkComponent()`, `LinkProvider`, and raw HTML anti-patterns are web-specific.
- SwiftUI composition replaces DOM wrapper guidance; use SwiftUI containers intentionally, but keep Astryft components as the source of design-system behavior.
- Public docs that mention `npx astryx` component references are route intent, not proof that an equivalent Swift command or component exists here.
- These principles guide the Swift port; they do not imply full public Astryx docs/components/templates parity is complete.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

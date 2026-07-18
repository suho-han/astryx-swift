# Layout

Source route: https://astryx.atmeta.com/docs/layout

## Swift/Astryft scope

The public Astryx layout route teaches frame-first layout: choose the shell, budget regions, decide cards versus rows, and write responsive behavior before filling content. Astryft mirrors that guidance for SwiftUI, but the current Swift port does not yet expose the full React app-shell/layout-panel system.

In SwiftUI, use the available Astryft layout wrappers for token-backed gaps, padding, sections, dividers, centering, and grids. For product shells, navigation, resizable inspectors, and platform-specific adaptivity, compose native SwiftUI containers around Astryft components until dedicated Swift APIs are added.

## Current implementation status

- Phase 0 locked the public site inventory and preserves the current 350-row visual QA baseline as foundation evidence, not full public-site parity.
- Phase 1 covers built-in themes only: registry, generated tokens, and 14 valid light/dark rendering pairs.
- Current Swift layout primitives include `Astryft.VStack`, `Astryft.HStack`, `Grid`, `Center`, `Section`, and `Divider`.
- Some data display and template surfaces exist, but React `AppShell`, `Layout`, `LayoutContent`, `LayoutPanel`, `SideNav`, `TopNav`, mobile shell behavior, and resizable inspector parity are not complete SwiftUI public-site parity.

## Swift layout guidance

- Start with the app frame: persistent navigation, content area, optional detail/inspector area, and collapse/overlay behavior.
- Budget fixed regions explicitly with SwiftUI frames instead of letting every page become a padded scroll column.
- Use `Section` and `Divider` for grouped regions and boundaries.
- Use `Grid` for simple token-spaced two-or-more-column content; use native SwiftUI `Grid`, `LazyVGrid`, `NavigationSplitView`, or custom containers when the current Astryft API is too small.
- Use `Card` for widgets, galleries, and settings groups. Prefer list/table/row surfaces for dense scannable data.
- Keep breakpoints/adaptivity documented at the frame root in code comments or tests because SwiftUI behavior varies by size class and platform.

## Key APIs and files

- `Sources/Astryft/Layout/VStack.swift` — token-backed vertical stack and `AstryftHorizontalAlignment`.
- `Sources/Astryft/Layout/HStack.swift` — token-backed horizontal stack and `AstryftVerticalAlignment`.
- `Sources/Astryft/Layout/Grid.swift` — simple flexible-column grid.
- `Sources/Astryft/Layout/Center.swift` — center-frame helper.
- `Sources/Astryft/Layout/Section.swift` and `Sources/Astryft/Layout/Divider.swift` — grouped regions and divider lines.
- `Sources/Astryft/Card/Card.swift` — card surface behavior.
- `Sources/Astryft/DataDisplay/Phase3DataDisplay.swift` — current list/table-style Swift surfaces.
- `Sources/Astryft/Templates/Templates.swift` — current Swift template examples.
- `snapshots/manifest/examples.json` — examples that can be compared visually against React.

## Verification guidance

- For a layout component change, run focused tests that assert sizing, token use, and valid theme behavior for light and dark pairs.
- For visual layout regressions, render the affected Swift snapshot and run a narrow visual QA capture for the matching example/theme/scheme.
- Manually inspect platform-specific adaptive behavior for shell-like layouts because current visual QA uses fixed render parameters and does not prove all size classes.
- Do not treat passing the 25-example baseline as proof that all public layout route guidance is implemented.

## Boundaries versus the web docs

- React `AppShell`, `LayoutPanel`, `useResizable`, CSS breakpoints, `MobileNav`, and web router-driven navigation do not map 1:1 to SwiftUI today.
- SwiftUI `NavigationStack`, `NavigationSplitView`, sheets, popovers, and size classes are the platform-native equivalents where Astryft has no dedicated component.
- Public template commands such as `npx astryx template --skeleton` are web CLI guidance, not current Swift package functionality.
- This route mirror documents how to apply the layout intent in Astryft SwiftUI; it does not claim shell, template, or responsive-layout parity with the public site.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

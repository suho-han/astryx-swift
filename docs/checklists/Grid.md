# Grid checklist

Source facts from Astryx Grid docs (https://astryx.atmeta.com/components/Grid):
- Grid is a CSS grid layout container for arranging children in rows and columns.
- Astryx recommends Grid for card galleries, dashboards, and multi-column layouts.
- It supports fixed column counts and responsive columns that reflow based on available width.
- Docs recommend responsive columns such as `columns={{minWidth: 280}}`, optional `max`, and `repeat: 'fill'` / `'fit'` behavior.
- Docs warn not to use HStack with wrapping for grids.

Implemented in Astryft SwiftUI:
- [x] Public `Grid` view type, intended to be used as `Astryft.Grid` from the module.
- [x] `@ViewBuilder` content.
- [x] Fixed column count, clamped to at least one column.
- [x] Token-driven row and column gap using `AstryftSpacing` and the current `Theme` environment.
- [x] Horizontal grid/item alignment via `AstryftHorizontalAlignment`.
- [x] Pragmatic SwiftUI implementation using `SwiftUI.LazyVGrid` and `SwiftUI.GridItem`.

SwiftUI-specific omissions / differences:
- [ ] No responsive `minWidth` / `max` column object API in this batch.
- [ ] No `repeat: 'fill'` / `'fit'` mode selection.
- [ ] No GridSpan item spanning API in this batch.
- [ ] No CSS variable, media query, style, or xstyle escape hatch.

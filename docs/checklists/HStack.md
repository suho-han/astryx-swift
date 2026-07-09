# HStack checklist

Source facts from Astryx H Stack docs (https://astryx.atmeta.com/components/HStack):
- Stack arranges items in a row or column with consistent spacing.
- `gap` controls the space between items; consumers should not add manual margins.
- HStack is for siblings that sit side-by-side.
- The docs show horizontal alignment examples including `start`, `center`, and `between`.
- Astryx also documents `StackItem size="fill"` and wrapping guidance.

Implemented in Astryft SwiftUI:
- [x] Public `HStack` view type, intended to be used as `Astryft.HStack` from the module.
- [x] `@ViewBuilder` content.
- [x] Token-driven `gap` using `AstryftSpacing` and the current `Theme` environment.
- [x] Optional token-driven padding.
- [x] Horizontal frame alignment via `AstryftHorizontalAlignment`.
- [x] Vertical stack alignment via `AstryftVerticalAlignment`.
- [x] Internally qualifies SwiftUI collisions as `SwiftUI.HStack`.

SwiftUI-specific omissions / differences:
- [ ] No direct `hAlign="between"` prop; SwiftUI spacing-between requires explicit `Spacer` placement by the caller.
- [ ] No `StackItem size="fill"` companion in this batch.
- [ ] No wrapping API; use Grid for multi-row layouts.
- [ ] No CSS style/xstyle escape hatch.

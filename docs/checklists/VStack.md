# VStack checklist

Source facts from Astryx V Stack docs (https://astryx.atmeta.com/components/VStack):
- Stack arranges items in a row or column with consistent spacing.
- `gap` controls the space between items; consumers should not add manual margins.
- VStack is for siblings that flow top-to-bottom with an even gap.
- Astryx also documents `StackItem size="fill"` and wrapping guidance.

Implemented in Astryft SwiftUI:
- [x] Public `VStack` view type, intended to be used as `Astryft.VStack` from the module.
- [x] `@ViewBuilder` content.
- [x] Token-driven `gap` using `AstryftSpacing` and the current `Theme` environment.
- [x] Optional token-driven padding.
- [x] Horizontal alignment via `AstryftHorizontalAlignment`.
- [x] Internally qualifies SwiftUI collisions as `SwiftUI.VStack`.

SwiftUI-specific omissions / differences:
- [ ] No `StackItem size="fill"` companion in this batch.
- [ ] No wrapping API; SwiftUI vertical stacks do not wrap like CSS flex containers.
- [ ] No CSS style/xstyle escape hatch.

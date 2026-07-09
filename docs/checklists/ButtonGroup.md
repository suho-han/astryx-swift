# ButtonGroup checklist

Source: astryx ButtonGroup component contract.

## Implemented

- [x] Public `Astryft.ButtonGroup` SwiftUI view.
- [x] Horizontal orientation by default.
- [x] Vertical orientation option.
- [x] Accessible group label.
- [x] Size option wired through `AstryftControlSize`.
- [x] Disabled state propagated to descendants with SwiftUI `.disabled`.
- [x] Connected container styling around arbitrary `ViewBuilder` children.
- [x] Styling consumes `Theme` token values from the `astryftTheme` environment.
- [x] Internally qualifies SwiftUI symbols where names can collide.

## Deferred / gaps

- [ ] Per-child first/middle/last segment corner shaping is not applied to arbitrary children; the implemented subset provides a connected outer container.
- [ ] ToggleButtonGroup-specific behavior remains deferred; use `ButtonGroup` with `ToggleButton` children for the current subset.

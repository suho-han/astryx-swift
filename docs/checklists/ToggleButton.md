# ToggleButton checklist

Source: astryx ToggleButton component contract.

## Implemented

- [x] Public `Astryft.ToggleButton` SwiftUI view.
- [x] Persistent pressed/selected visual state.
- [x] `Binding<Bool>` initializer for externally controlled pressed state.
- [x] `Bool` initializer with local state for standalone pressed state.
- [x] Optional `pressedChangeAction` callback on state changes.
- [x] Label text support.
- [x] Variant support: neutral, accent, ghost.
- [x] Size support through `AstryftControlSize`.
- [x] Disabled state.
- [x] Loading state.
- [x] Optional SwiftUI image icon.
- [x] Pressed styling consumes `Theme` token values from the `astryftTheme` environment.
- [x] Internally qualifies SwiftUI symbols where names can collide.

## Deferred / gaps

- [ ] Async `pressedChangeAction` is not implemented; callback is synchronous.
- [ ] ToggleButtonGroup orchestration is not implemented in this batch.
- [ ] Full astryx web parity for advanced icon placement and loading affordances remains deferred.

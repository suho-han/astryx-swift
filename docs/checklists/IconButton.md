# IconButton checklist

Source parity target: astryx icon-only button control, adapted to SwiftUI.

## Implemented

- [x] Public component name is `IconButton` for `Astryft.IconButton` parity.
- [x] Internally uses `SwiftUI.Button` with qualified SwiftUI type references.
- [x] Required accessible `label: String`.
- [x] Required icon content through either SF Symbol `systemImage` or a SwiftUI icon content slot.
- [x] `variant` supports `primary`, `secondary`, `ghost`, and `destructive` using the same primitive as `Button`.
- [x] `size` supports `sm`, `md`, and `lg` through `AstryftControlSize`.
- [x] `isDisabled` disables interaction and applies muted token-driven styling.
- [x] `isLoading` disables interaction and renders a `SwiftUI.ProgressView` indicator.
- [x] Styling is driven by `Theme.astryftTheme` tokens for colors, radius, border width, and square control sizing.
- [x] Focused unit coverage for defaults, variants, sizes, disabled/loading contracts, and body instantiation.

## Deferred / non-goals for this SwiftUI milestone

- [ ] `href` / navigation mode is not implemented; SwiftUI navigation will be handled by a later navigation/link milestone rather than overloading action buttons.
- [ ] Async `clickAction` / pending task management is not implemented; callers can drive `isLoading` explicitly.
- [ ] Tooltip behavior is not implemented; accessible labels are implemented, but visible/help tooltip parity is deferred.
- [ ] Hover, pressed, and focus visual states are not modeled as live interaction states in this static component batch.

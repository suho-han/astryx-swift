# Button checklist

Source parity target: astryx `Button` action control, adapted to SwiftUI.

## Implemented

- [x] Public component name is `Button` for `Astryft.Button` parity.
- [x] Internally uses `SwiftUI.Button` with qualified SwiftUI type references.
- [x] `label: String` text content.
- [x] `variant` supports `primary`, `secondary`, `ghost`, and `destructive`.
- [x] `size` supports `sm`, `md`, and `lg` through `AstryftControlSize`.
- [x] `isDisabled` disables interaction and applies muted token-driven styling.
- [x] `isLoading` disables interaction and renders a `SwiftUI.ProgressView` indicator.
- [x] Optional SF Symbol `systemImage` leading icon slot.
- [x] Optional SwiftUI icon content slot.
- [x] Styling is driven by `Theme.astryftTheme` tokens for colors, spacing, radius, border width, typography size, and control height.
- [x] Focused unit coverage for defaults, variants, sizes, disabled/loading contracts, icon slot, and body instantiation.

## Deferred / non-goals for this SwiftUI milestone

- [ ] `href` / navigation mode is not implemented; SwiftUI navigation will be handled by a later navigation/link milestone rather than overloading action buttons.
- [ ] Async `clickAction` / pending task management is not implemented; callers can drive `isLoading` explicitly.
- [ ] Tooltip behavior is not implemented; SwiftUI tooltip/help parity is deferred.
- [ ] Hover, pressed, and focus visual states are not modeled as live interaction states in this static component batch.

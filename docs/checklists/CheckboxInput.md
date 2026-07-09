# CheckboxInput checklist

Source parity target: astryx `CheckboxInput` component, adapted to SwiftUI.

## Implemented

- [x] Public `CheckboxInput` supports checked, unchecked, and indeterminate values.
- [x] Supports label visibility, description, loading, disabled, read-only, optional, required, size, label icon, status, and change callback contracts.
- [x] Marker visuals use theme tokens for colors, radius, and border width.

## Deferred / non-goals for this SwiftUI milestone

- [ ] Focus/blur callbacks and disabled tooltip parity are deferred beyond stored disabled message/help text.
- [ ] Async `changeAction` pending management is not implemented; callers can drive `isLoading`.

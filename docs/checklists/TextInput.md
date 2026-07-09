# TextInput checklist

Source parity target: astryx `TextInput` component, adapted to SwiftUI.

## Implemented

- [x] Public `TextInput` supports text, password, and email modes.
- [x] Supports binding and constant values, size, hidden label, description, optional/required, disabled, loading, placeholder, label tooltip, start icon, status, clear button, autofocus metadata, htmlName, and change callback contracts.
- [x] Input shell styling uses theme tokens for colors, spacing, radius, border width, and control height.

## Deferred / non-goals for this SwiftUI milestone

- [ ] Async `changeAction` pending management is not implemented; callers can drive `isLoading`.
- [ ] Browser-only HTML attributes are mapped to Swift metadata where practical.

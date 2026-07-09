# Dialog checklist

Source parity target: astryx `Dialog` component, adapted to SwiftUI.

## Implemented

- [x] Public `Dialog` supports open state, width, maxHeight, position, variant, purpose, inline rendering, and onOpenChange.
- [x] Subparts `DialogHeader`, `DialogContent`, and `DialogActions` are available.
- [x] Dialog styling uses theme tokens for overlay, popover background, border, radius, and spacing.

## Deferred / non-goals for this SwiftUI milestone

- [ ] Native HTML `<dialog>` semantics and browser focus trap are approximated with SwiftUI conditional rendering.
- [ ] Nested/imperative hook APIs are not implemented in this component batch.

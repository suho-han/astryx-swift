# Card checklist

Source parity target: astryx `Card` component, adapted to SwiftUI.

## Implemented

- [x] Public component name is `Card` for `Astryft.Card` parity.
- [x] `variant` supports default, muted, and named color backgrounds.
- [x] `padding`, `width`, `height`, `maxWidth`, and `minHeight` are stored and applied.
- [x] Styling uses theme tokens for background, border, radius, border width, and spacing.
- [x] Header/body/footer subparts are available for structured card composition.

## Deferred / non-goals for this SwiftUI milestone

- [ ] String CSS sizes are represented as `CGFloat?` constraints in this SwiftUI milestone.
- [ ] Custom CSS class/style/xstyle hooks are not modeled.

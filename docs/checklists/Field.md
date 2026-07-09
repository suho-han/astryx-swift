# Field checklist

Source parity target: astryx `Field` component, adapted to SwiftUI.

## Implemented

- [x] Public `Field` wrapper renders label, optional description, control slot, and status.
- [x] `isLabelHidden`, disabled, optional, required, label icon, label tooltip, and width contracts are stored.
- [x] `FieldStatusValue` and `FieldStatus` support error, warning, success, and info messages.
- [x] Styling uses theme tokens for spacing, colors, radius, and border width.

## Deferred / non-goals for this SwiftUI milestone

- [ ] DOM `inputID`/`descriptionID` are retained as Swift metadata/accessibility identifiers, not HTML attributes.
- [ ] StyleX/className/style escape hatches are not modeled.

# Link checklist

Source parity target: astryx `Link` component, adapted to SwiftUI.

## Implemented

- [x] Public `Link` supports href, label, underline, disabled, external indicator, new-tab label, target/rel metadata, tooltip, standalone sizing, and click callback.
- [x] Internal navigation uses `SwiftUI.Link` with qualified SwiftUI references.
- [x] Styling uses theme accent/disabled text tokens.

## Deferred / non-goals for this SwiftUI milestone

- [ ] Router provider polymorphism is not represented; consumers can compose native SwiftUI navigation around this component.

# Avatar checklist

Source parity target: astryx `Avatar` component, adapted to SwiftUI.

## Implemented

- [x] Public `Avatar` supports src, fallbackSrc, name, alt, named/custom sizes, initials fallback, and status slot.
- [x] `AvatarStatusDot` supports online, away, busy, and offline variants.
- [x] Styling uses theme background, text, border, and status tokens.

## Deferred / non-goals for this SwiftUI milestone

- [ ] Image failure fallback beyond AsyncImage placeholder is platform-limited in this batch.

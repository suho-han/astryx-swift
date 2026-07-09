# Center checklist

Source facts from Astryx Center docs (https://astryx.atmeta.com/components/Center):
- Center aligns content to the middle of its container.
- Use it for empty states, loading screens, login forms, or content that should sit in the center of available space.
- `axis="horizontal"` and `axis="vertical"` are supported when only one direction is needed; both axes are the default.
- Vertical centering needs a defined height so Center knows what space to center within.
- `isInline` is documented for centering small elements like icons or badges without breaking text flow.
- Docs recommend Stack with centered alignment for horizontal lists and Layout/AppShell for page-level structure.

Implemented in Astryft SwiftUI:
- [x] Public `Center` view type, intended to be used as `Astryft.Center` from the module.
- [x] `@ViewBuilder` content.
- [x] `CenterAxis` cases for `.both`, `.horizontal`, and `.vertical`.
- [x] Optional `width`, `height`, `maxWidth`, and `minHeight` support.
- [x] Additional optional `minWidth` and `maxHeight` frame bounds for SwiftUI parity.
- [x] `isInline` flag that avoids infinity expansion and applies `fixedSize()` as a pragmatic inline-like SwiftUI behavior.

SwiftUI-specific omissions / differences:
- [ ] SwiftUI has no CSS inline formatting context, so `isInline` is an approximation rather than a browser-equivalent inline layout mode.
- [ ] No CSS style/xstyle escape hatch.

# Divider checklist

Source: `@astryxdesign/core@0.1.3`, `node_modules/@astryxdesign/core/src/Divider/Divider.tsx`.

## Source facts

- Component provides visual separation with optional label content.
- Orientations: `horizontal`, `vertical`.
- Default orientation: `horizontal`.
- Variants: `subtle`, `strong`.
- Default variant: `subtle`.
- `subtle` uses `--color-border`; `strong` uses `--color-border-emphasized`.
- Label uses small secondary text styling and `--color-text-secondary`.
- Horizontal labels use inline spacing from `--spacing-3`; vertical labels use block spacing from `--spacing-3`.
- `isFullBleed` defaults to false and uses negative margins against container padding CSS variables on web.
- Web root has separator semantics and an orientation attribute.

## Implemented in SwiftUI

- [x] Public `Astryft.Divider` View.
- [x] Public `DividerOrientation` cases: `.horizontal`, `.vertical`.
- [x] Public `DividerVariant` cases: `.subtle`, `.strong`.
- [x] Default orientation `.horizontal`.
- [x] Default variant `.subtle`.
- [x] Optional `@ViewBuilder` label content.
- [x] Horizontal and vertical line layouts.
- [x] Line colors read from active `Theme` border tokens.
- [x] Label color reads `--color-text-secondary` from the active `Theme`.
- [x] Label spacing reads `.three` / `--spacing-3` from the active `Theme`.
- [x] `isFullBleed` flag applies practical negative SwiftUI padding on the divider axis.

## SwiftUI-specific omissions / differences

- [ ] TypeScript module augmentation for custom variants is not represented; Swift uses closed public enums.
- [ ] CSS class names, inline style props, and StyleX override hooks are not modeled.
- [ ] CSS container-padding variable math is approximated with token-based negative padding because SwiftUI has no CSS custom properties.
- [ ] Web `role="separator"` / `aria-orientation` attributes are not directly available as identical SwiftUI API surface.

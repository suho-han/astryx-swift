# Section checklist

Source: `@astryxdesign/core@0.1.3`, `node_modules/@astryxdesign/core/src/Section/Section.tsx`.

## Source facts

- Component is a section container with background variants.
- Variants: `section`, `transparent`, `muted`.
- Default variant: `section`.
- `section` uses `--color-background-surface`; `muted` uses `--color-background-muted`; `transparent` is transparent.
- Divider sides: `top`, `bottom`, `start`, `end`, using `--color-border`.
- Size props in the source include `width`, `height`, `maxWidth`, and `minHeight`.
- Padding uses the spacing scale; default padding is step `4` / `--spacing-4` / 16px.
- Source also has a `paddingBlock` override.
- Web implementation escapes parent container padding and propagates container CSS variables for nested layouts.

## Implemented in SwiftUI

- [x] Public `Astryft.Section` View with `@ViewBuilder` content.
- [x] Public `SectionVariant` cases: `.section`, `.transparent`, `.muted`.
- [x] Public `SectionDivider` cases: `.top`, `.bottom`, `.start`, `.end`.
- [x] Default variant `.section`.
- [x] Default padding `.four` via `Theme.spacing`.
- [x] Optional `paddingBlock` via `Theme.spacing`.
- [x] Optional `width`, `height`, `maxWidth`, and `minHeight` constraints.
- [x] Background colors read from the active `Theme` tokens.
- [x] Divider borders read from the active `Theme` border token.
- [x] Radius reads `--radius-container` from the active `Theme`.

## SwiftUI-specific omissions / differences

- [ ] TypeScript module augmentation for custom variants is not represented; Swift uses closed public enums.
- [ ] CSS container-variable propagation and nested padding escape are not directly modeled in SwiftUI.
- [ ] RTL-specific `start`/`end` CSS border behavior is approximated with SwiftUI leading/trailing alignment.
- [ ] Arbitrary CSS size strings are not supported; Swift constraints use `CGFloat?`.

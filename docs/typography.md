# Typography

Route/source: `/docs/typography` — https://astryx.atmeta.com/docs/typography

## Swift scope

Astryft typography is token-driven. Current Swift coverage focuses on the `Heading` component plus shared text helpers used by implemented components. It mirrors the public typography route intent by documenting how Swift text resolves Astryx theme tokens, but it is not a full clone of the public web typography docs.

## APIs and files

- `Heading`, `HeadingType`, `TextColor`, and `TextJustify`: `Sources/Astryft/Content/Heading.swift`.
- Typography token storage: `AstryftTokenSet.typography` in `Sources/Astryft/Theme/Token.swift` and generated `*Tokens.swift` files.
- Token conversion: `astryftSize(_:)`, `astryftFontWeight(_:)`, `astryftHeadingFont`, and `astryftBodyFont` in `Sources/Astryft/Content/Heading.swift` and `Sources/Astryft/Support/ComponentTokens.swift`.

```swift
Astryft.VStack(gap: .three) {
    Heading("Display heading", level: 1, type: .display1)
    Heading("Section heading", level: 2, color: .secondary, justify: .start)
}
.astryftTheme(.gothicLight)
```

Supported `HeadingType` values are `.display1`, `.display2`, and `.display3`. Numeric heading levels are clamped from 1 through 6 and also drive accessibility heading levels unless `accessibilityLevel` is supplied.

## Verification

Typography is currently verified through the representative visual QA matrix and component tests that exercise token-driven rendering in implemented examples. The matrix is evidence for the current SwiftUI implementation, not exhaustive proof that every public typography specimen or web text primitive has been ported.

## Boundaries

- There is no separate Swift typography provider or public web-font loading API.
- Matcha and Chocolate currently use theme-family heading font choices in Swift; body text uses system fonts unless a component applies another explicit SwiftUI font.
- Full public typography docs, every specimen, and every web text component remain outside this route mirror until separately implemented and verified.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

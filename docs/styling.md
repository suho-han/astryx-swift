# Styling

Route/source: `/docs/styling` — https://astryx.atmeta.com/docs/styling

## Swift scope

Astryft styling is SwiftUI-first. Components read the active `Theme` from the SwiftUI environment and resolve Astryx token names into SwiftUI `Color`, spacing, radius, size, and typography values. App-specific layout and one-off presentation should be layered with normal SwiftUI modifiers around Astryft views.

This mirror covers the current Swift implementation boundary, not the full public Astryx web styling guide.

## APIs and files

- Apply a token set with `View.astryftTheme(_:)` from `Sources/Astryft/Theme/Environment.swift`.
- Use built-in theme values such as `.neutralLight`, `.stoneDark`, or `.chocolateLight` from generated `Theme` APIs in `Sources/Astryft/Theme/NeutralTheme.swift`.
- Components resolve token values through helpers in `Sources/Astryft/Support/ComponentTokens.swift`: `tokenValue(_:)`, `astryftColor`, `astryftSpacing`, `astryftSize`, and `astryftRadius`.
- Public component styling is exposed through Swift enums and parameters such as `variant`, `size`, `gap`, `padding`, `status`, and `color`; unsupported CSS selector/class overrides are not part of Astryft.

```swift
Astryft.VStack(gap: .four) {
    Heading("Settings", level: 2)
    Button(label: "Save", variant: .primary) {}
}
.astryftTheme(.stoneLight)
```

## Verification

Styling parity is verified through the current representative visual QA matrix: Swift snapshots are generated for the supported examples and compared with React fixtures across the valid theme/rendering pairs. Theme token identity is also covered by the generated token files and theme-pair contract.

## Boundaries

- Built-in theme parity is limited to the seven pinned Astryx theme packages and the 14 valid `Theme`/rendering pairs.
- SwiftUI `ColorScheme` is a rendering hint; it does not select tokens by itself.
- Astryft does not claim public-site CSS override, web class-name, provider, component, or template parity from this route.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

# Illustrations

Route/source: https://astryx.atmeta.com/docs/illustrations

Status: Swift-specific guidance, not an implemented illustration system. The public Astryx route describes when to use illustrations, placement patterns, and size guidance. Astryft currently has no bundled illustration assets and no dedicated `Illustration` component.

## Current Swift support

Use platform image primitives inside Astryft layout/content components:

```swift
Center {
    Astryft.VStack(gap: .three, horizontalAlignment: .center) {
        Image("empty-search")
            .resizable()
            .scaledToFit()
            .frame(width: 200, height: 200)
            .accessibilityLabel("No results")

        Heading("No results found", level: 3)

        Text("Try adjusting your search or filters.")
            .multilineTextAlignment(.center)
    }
}
.astryftTheme(.neutralLight)
```

Use `SwiftUI.Image` for app-bundled assets and `SwiftUI.AsyncImage` for remote imagery. Astryft supplies the surrounding layout, token-aware text, and theme context; the app owns the illustration artwork, asset catalog, licensing, and accessibility text.

## Usage intent

Mirror the public Astryx guidance in SwiftUI:

| Context | Swift usage |
| --- | --- |
| Empty states | Pair an app-owned illustration with `Heading`, explanatory text, and an optional action. |
| Onboarding | Use a consistent app illustration style and size it to the available container. |
| Feature highlights | Keep the image purposeful and pair it with copy that explains the feature. |
| Error states | Prefer clear recovery text; use illustrations only when they improve comprehension. |

Typical sizing remains 120-240 points depending on density and container size. Center the illustration with supporting text below, and ensure the asset works in light and dark appearances or provide separate assets.

## Related APIs/files

- `Sources/Astryft/Layout/Center.swift`: centers empty-state/onboarding content.
- `Sources/Astryft/Layout/VStack.swift`: stacks illustration, heading, and body copy with token gaps.
- `Sources/Astryft/Content/Heading.swift`: token-aware headings.
- `Sources/Astryft/Content/Phase3Content.swift`: `EmptyState` exists, but it currently supports a semantic `Icon`, not an illustration image slot.
- `Sources/Astryft/Content/Avatar.swift`: demonstrates `AsyncImage` usage for image loading, but it is an avatar component, not a general illustration primitive.

## Verification

Source facts were checked against the Swift layout/content files above and by searching the shipped sources for illustration-specific APIs. No build, test, lint, formatter, inventory, or validator gate was run for this docs-only update.

## Boundaries

Astryft does not currently provide an illustration asset library, illustration registry, SVG pipeline, automatic dark-mode art swapping, or a first-class `Illustration` view. Public Astryx examples using web `<img>` tags map to app-owned SwiftUI image assets, not to a shipped Astryft implementation.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

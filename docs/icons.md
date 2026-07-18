# Icons

Route/source: https://astryx.atmeta.com/docs/icons

Status: Swift-specific mirror, partially implemented. Astryx documents semantic icon names, custom SVG components, theme icon overrides, and adding new icon names. Astryft currently supports the semantic-name part with SwiftUI/SF Symbols, plus SwiftUI view injection at some component call sites; it does not implement a global icon registry or SVG override system.

## Swift API

Primary file: `Sources/Astryft/Content/Icon.swift`.

```swift
Icon(icon: "search")
Icon(icon: "warning", size: .lg, color: .warning)
Icon(icon: "chevronRight", size: .sm, color: .secondary)
```

`Icon` accepts:

- `icon: String`: an Astryx semantic name or an SF Symbols name.
- `size: IconSize`: `.xsm`, `.sm`, `.md`, `.lg`.
- `color: IconColor`: `.primary`, `.secondary`, `.tertiary`, `.disabled`, `.accent`, `.success`, `.error`, `.warning`, `.inherit`.

Color rendering is token-backed through the active `.astryftTheme(...)`. The current `.inherit` path resolves to the theme primary icon color rather than inheriting arbitrary parent foreground style.

## Semantic names

Astryft maps the public Astryx semantic icon names to SF Symbols where practical:

| Astryx name | Swift symbol mapping |
| --- | --- |
| `close` | `xmark` |
| `chevronDown` | `chevron.down` |
| `chevronLeft` | `chevron.left` |
| `chevronRight` | `chevron.right` |
| `check`, `success` | `checkmark` |
| `error` | `xmark.circle.fill` |
| `warning` | `exclamationmark.triangle.fill` |
| `info` | `info.circle.fill` |
| `calendar` | `calendar` |
| `clock` | `clock` |
| `externalLink` | `arrow.up.right` |
| `menu` | `line.3.horizontal` |
| `moreHorizontal` | `ellipsis` |
| `search` | `magnifyingglass` |
| `arrowUp` | `arrow.up` |
| `arrowDown` | `arrow.down` |
| `arrowsUpDown` | `arrow.up.arrow.down` |
| `funnel` | `line.3.horizontal.decrease.circle` |
| `eyeSlash` | `eye.slash` |
| `viewColumns` | `rectangle.split.3x1` |
| `copy` | `doc.on.doc` |
| `checkDouble` | `checkmark.seal` |
| `wrench` | `wrench` |
| `stop` | `stop.circle` |
| `microphone` | `mic` |

Unknown names pass through to `Image(systemName:)`, so callers may use any available SF Symbols name directly.

## Component integration

Related files/checklists:

- `docs/checklists/Icon.md`: implemented semantic names, size variants, color variants, and token styling; arbitrary SVG injection is deferred for this SwiftUI milestone.
- `Sources/Astryft/Buttons/Button.swift` and `Sources/Astryft/Buttons/IconButton.swift`: accept either `systemImage: String` or a SwiftUI icon view builder.
- `Sources/Astryft/Content/Banner.swift` and `Sources/Astryft/Content/Phase3Content.swift`: use semantic/status icons internally.

For custom icons, prefer a SwiftUI view builder where the component exposes one:

```swift
Astryft.Button(label: "Favorite") {
    Image(systemName: "heart")
} action: {
    // Handle action.
}
```

## Verification

Source facts were checked against `Sources/Astryft/Content/Icon.swift`, `Sources/Astryft/Buttons/Button.swift`, `Sources/Astryft/Buttons/IconButton.swift`, and `docs/checklists/Icon.md`. No build, test, lint, formatter, inventory, or validator gate was run for this docs-only update.

## Boundaries

Astryft does not currently ship the React `IconType` union, direct SVG component API, `registerIcons()` theme override registry, or CLI-driven icon doc generation. Adding new reusable semantic names requires editing `Icon.swift` and adding focused Swift tests/checklist evidence rather than following the React package paths from the public Astryx docs.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

# Internationalization

Source route: https://astryx.atmeta.com/docs/internationalization

## Swift/Astryft scope

The public Astryx internationalization route documents React APIs such as `InternationalizationProvider`, `useTranslator`, locale catalogs, runtime language switching, pseudo-localization, and hardcoded-string linting. Astryft does not expose those React providers or hooks. The Swift mirror maps the route intent to native SwiftUI localization boundaries: app-owned string catalogs, explicit locale selection, and token/component surfaces that avoid embedding web-only translation runtime assumptions.

Astryft components currently accept caller-provided strings through their Swift initializers. That means localization belongs at the app boundary: resolve `LocalizedStringResource`, `String.LocalizationValue`, `String(localized:)`, or an app i18n layer before passing labels, placeholders, accessibility text, and status copy into Astryft views.

## Recommended Swift localization pattern

1. Keep product strings in the consumer app's `.xcstrings`, `.stringsdict`, or existing localization infrastructure.
2. Resolve localized values in the screen, view model, or composition layer that owns the current locale.
3. Pass the resolved strings into Astryft APIs such as `Astryft.Button(label:action:)`, `TextInput`, `CheckboxInput`, `Selector`, table helpers, dialogs, and templates.
4. Keep locale persistence, runtime language switching, and region-specific formatting in app-owned SwiftUI/Foundation code.
5. Verify long localized strings under the same Astryft theme variants used by the screen.

Example:

```swift
import SwiftUI
import Astryft

struct LocalizedSettingsView: View {
    var body: some View {
        Astryft.Button(
            label: String(localized: "settings.save"),
            action: save
        )
        .astryftTheme(.neutralLight)
    }

    private func save() {
        // App-owned action.
    }
}
```

## Pseudo-localization and layout checks

SwiftUI projects can use Xcode localization previews, pseudo-language schemes, or generated test catalogs to catch truncation and hardcoded copy. For Astryft surfaces, the important parity check is visual resilience: longer labels must preserve token-backed spacing, typography, focus states, and accessible labels without depending on Astryx's web pseudo locale.

## Boundaries versus the web docs

- Astryft does not ship `InternationalizationProvider`, `useTranslator`, React context, StyleX lint rules, or `@astryxdesign/core/locales/*.json`.
- Astryft does not own app translation catalogs or locale switching policy.
- Consumer apps should localize strings before passing them to Astryft instead of expecting a package-level translator hook.
- Web-only roadmap items such as translator adapters and first-party React catalogs are not Swift API commitments.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

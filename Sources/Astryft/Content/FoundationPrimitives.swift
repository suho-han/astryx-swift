import SwiftUI

public enum AstryftTextVariant: String, CaseIterable, Equatable, Hashable, Sendable {
    case body
    case supporting
    case caption
    case heading
    case display
}

public struct Text: SwiftUI.View {
    public let value: String
    public let variant: AstryftTextVariant
    public let weight: SwiftUI.Font.Weight
    public let colorToken: String?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        _ value: String,
        variant: AstryftTextVariant = .body,
        weight: SwiftUI.Font.Weight = .regular,
        colorToken: String? = nil
    ) {
        self.value = value
        self.variant = variant
        self.weight = weight
        self.colorToken = colorToken
    }

    public var body: some SwiftUI.View {
        SwiftUI.Text(value)
            .font(font)
            .foregroundStyle(theme.astryftColor(colorToken ?? "--color-text-primary", fallback: .primary))
    }

    private var font: SwiftUI.Font {
        switch variant {
        case .body:
            return theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: weight)
        case .supporting:
            return theme.astryftBodyFont(size: theme.astryftSize("--text-supporting-size", fallback: 13), weight: weight)
        case .caption:
            return theme.astryftBodyFont(size: theme.astryftSize("--text-caption-size", fallback: 12), weight: weight)
        case .heading:
            return theme.astryftHeadingFont(size: theme.astryftSize("--text-title-size", fallback: 28), weight: weight)
        case .display:
            return theme.astryftHeadingFont(size: theme.astryftSize("--text-display-size", fallback: 42), weight: weight)
        }
    }
}

public struct AspectRatio<Content: SwiftUI.View>: SwiftUI.View {
    public let ratio: CGFloat?
    public let contentMode: SwiftUI.ContentMode
    public let content: Content

    public init(
        _ ratio: CGFloat? = nil,
        contentMode: SwiftUI.ContentMode = .fit,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.ratio = ratio
        self.contentMode = contentMode
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content.aspectRatio(ratio, contentMode: contentMode)
    }
}

public struct Blockquote: SwiftUI.View {
    public let text: String
    public let citation: String?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(_ text: String, citation: String? = nil) {
        self.text = text
        self.citation = citation
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(alignment: .top, spacing: theme.spacing(.three, fallback: 12)) {
            SwiftUI.RoundedRectangle(cornerRadius: 1, style: .circular)
                .fill(theme.astryftColor("--color-border-emphasized", fallback: .secondary.opacity(0.45)))
                .frame(width: max(theme.astryftSize("--border-width-strong", fallback: 3), 2))
            SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.two, fallback: 8)) {
                SwiftUI.Text(text)
                    .font(theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: .regular))
                    .foregroundStyle(theme.astryftColor("--color-text-primary", fallback: .primary))
                if let citation {
                    SwiftUI.Text("— \(citation)")
                        .font(theme.astryftBodyFont(size: theme.astryftSize("--text-supporting-size", fallback: 13), weight: .medium))
                        .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                }
            }
        }
        .accessibilityElement(children: .combine)
    }
}

public struct Citation: SwiftUI.View {
    public let title: String
    public let source: String?
    public let detail: String?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(title: String, source: String? = nil, detail: String? = nil) {
        self.title = title
        self.source = source
        self.detail = detail
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
            SwiftUI.Text(title)
                .font(theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: .medium))
                .foregroundStyle(theme.astryftColor("--color-text-primary", fallback: .primary))
            if let source {
                SwiftUI.Text(source)
                    .font(theme.astryftBodyFont(size: theme.astryftSize("--text-supporting-size", fallback: 13), weight: .regular))
                    .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
            }
            if let detail {
                SwiftUI.Text(detail)
                    .font(theme.astryftBodyFont(size: theme.astryftSize("--text-caption-size", fallback: 12), weight: .regular))
                    .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
            }
        }
        .accessibilityElement(children: .combine)
    }
}

public struct Code: SwiftUI.View {
    public let text: String

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(_ text: String) {
        self.text = text
    }

    public var body: some SwiftUI.View {
        SwiftUI.Text(text)
            .font(.system(size: theme.astryftSize("--text-supporting-size", fallback: 13), weight: .medium, design: .monospaced))
            .foregroundStyle(theme.astryftColor("--color-text-primary", fallback: .primary))
            .padding(.horizontal, theme.spacing(.one, fallback: 6))
            .padding(.vertical, 2)
            .background(theme.astryftColor("--color-background-muted", fallback: .secondary.opacity(0.12)))
            .clipShape(SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-inner", fallback: 6), style: .circular))
    }
}

public struct CodeBlock: SwiftUI.View {
    public let code: String
    public let language: String?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(_ code: String, language: String? = nil) {
        self.code = code
        self.language = language
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.two, fallback: 8)) {
            if let language {
                SwiftUI.Text(language.uppercased())
                    .font(.system(size: theme.astryftSize("--text-caption-size", fallback: 12), weight: .bold, design: .monospaced))
                    .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
            }
            SwiftUI.Text(code)
                .font(.system(size: theme.astryftSize("--text-supporting-size", fallback: 13), weight: .regular, design: .monospaced))
                .foregroundStyle(theme.astryftColor("--color-text-primary", fallback: .primary))
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(theme.spacing(.three, fallback: 12))
        .background(theme.astryftColor("--color-background-muted", fallback: .secondary.opacity(0.12)))
        .clipShape(SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-container", fallback: 12), style: .circular))
    }
}

public struct StatusDot: SwiftUI.View {
    public let label: String?
    public let variant: BadgeVariant
    public let size: CGFloat

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(label: String? = nil, variant: BadgeVariant = .neutral, size: CGFloat = 8) {
        self.label = label
        self.variant = variant
        self.size = max(size, 4)
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 6)) {
            SwiftUI.Circle()
                .fill(dotColor)
                .frame(width: size, height: size)
            if let label {
                SwiftUI.Text(label)
                    .font(theme.astryftBodyFont(size: theme.astryftSize("--text-supporting-size", fallback: 13), weight: .medium))
                    .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
            }
        }
        .accessibilityLabel(label ?? variant.rawValue)
    }

    private var dotColor: SwiftUI.Color {
        switch variant {
        case .neutral:
            return theme.astryftColor("--color-text-secondary", fallback: .secondary)
        case .info, .blue:
            return theme.astryftColor("--color-accent", fallback: .blue)
        case .success, .green:
            return theme.astryftColor("--color-success", fallback: .green)
        case .warning, .yellow, .orange:
            return theme.astryftColor("--color-warning", fallback: .orange)
        case .error, .red:
            return theme.astryftColor("--color-error", fallback: .red)
        case .cyan, .pink, .purple, .teal:
            return theme.astryftColor("--color-text-\(variant.rawValue)", fallback: .accentColor)
        }
    }
}

public struct VisuallyHidden<Content: SwiftUI.View>: SwiftUI.View {
    public let content: Content

    public init(@SwiftUI.ViewBuilder content: () -> Content) {
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content
            .opacity(0.01)
            .frame(width: 1, height: 1)
            .clipped()
            .accessibilityHidden(false)
    }
}

import SwiftUI

public enum CardVariant: String, CaseIterable, Equatable, Hashable, Sendable {
    case `default`
    case muted
    case blue
    case cyan
    case gray
    case green
    case orange
    case pink
    case purple
    case red
    case teal
    case yellow
}

public struct Card<Content: SwiftUI.View>: SwiftUI.View {
    public let variant: CardVariant
    public let padding: AstryftSpacing
    public let width: CGFloat?
    public let height: CGFloat?
    public let maxWidth: CGFloat?
    public let minHeight: CGFloat?

    private let content: Content

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        variant: CardVariant = .default,
        padding: AstryftSpacing = .four,
        width: CGFloat? = nil,
        height: CGFloat? = nil,
        maxWidth: CGFloat? = nil,
        minHeight: CGFloat? = nil,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.variant = variant
        self.padding = padding
        self.width = width
        self.height = height
        self.maxWidth = maxWidth
        self.minHeight = minHeight
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content
            .foregroundStyle(theme.astryftColor("--color-text-primary", fallback: .primary))
            .padding(theme.spacing(padding, fallback: 16))
            .frame(width: width, height: height)
            .frame(maxWidth: maxWidth, minHeight: minHeight)
            .background(backgroundColor)
            .overlay(
                SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-container", fallback: 12), style: .continuous)
                    .stroke(borderColor, lineWidth: theme.astryftBorderWidth())
            )
            .clipShape(SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-container", fallback: 12), style: .continuous))
    }

    private var backgroundColor: SwiftUI.Color {
        switch variant {
        case .default:
            theme.astryftColor("--color-background-card", fallback: .clear)
        case .muted:
            theme.astryftColor("--color-background-muted", fallback: .clear)
        case .blue, .cyan, .gray, .green, .orange, .pink, .purple, .red, .teal, .yellow:
            theme.astryftColor("--color-background-\(variant.rawValue)", fallback: theme.astryftColor("--color-background-card", fallback: .clear))
        }
    }

    private var borderColor: SwiftUI.Color {
        switch variant {
        case .default, .muted:
            theme.astryftColor("--color-border", fallback: .secondary.opacity(0.25))
        case .blue, .cyan, .gray, .green, .orange, .pink, .purple, .red, .teal, .yellow:
            theme.astryftColor("--color-border-\(variant.rawValue)", fallback: .secondary.opacity(0.25))
        }
    }
}

public struct CardHeader<Content: SwiftUI.View>: SwiftUI.View {
    public let padding: AstryftSpacing
    private let content: Content

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(padding: AstryftSpacing = .four, @SwiftUI.ViewBuilder content: () -> Content) {
        self.padding = padding
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content
            .padding(theme.spacing(padding, fallback: 16))
            .frame(maxWidth: .infinity, alignment: .leading)
    }
}

public struct CardBody<Content: SwiftUI.View>: SwiftUI.View {
    public let padding: AstryftSpacing
    private let content: Content

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(padding: AstryftSpacing = .four, @SwiftUI.ViewBuilder content: () -> Content) {
        self.padding = padding
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content
            .padding(theme.spacing(padding, fallback: 16))
            .frame(maxWidth: .infinity, alignment: .leading)
    }
}

public struct CardFooter<Content: SwiftUI.View>: SwiftUI.View {
    public let padding: AstryftSpacing
    private let content: Content

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(padding: AstryftSpacing = .four, @SwiftUI.ViewBuilder content: () -> Content) {
        self.padding = padding
        self.content = content()
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack {
            SwiftUI.Spacer(minLength: 0)
            content
        }
        .padding(theme.spacing(padding, fallback: 16))
        .frame(maxWidth: .infinity)
    }
}

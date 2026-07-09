import SwiftUI

public enum BadgeVariant: String, CaseIterable, Equatable, Hashable, Sendable {
    case neutral
    case info
    case success
    case warning
    case error
    case blue
    case cyan
    case green
    case orange
    case pink
    case purple
    case red
    case teal
    case yellow
}

public struct Badge: SwiftUI.View {
    public let label: String
    public let variant: BadgeVariant
    public let icon: String?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(label: String, variant: BadgeVariant = .neutral, icon: String? = nil) {
        self.label = label
        self.variant = variant
        self.icon = icon
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 4)) {
            if let icon {
                Icon(icon: icon, size: .xsm, color: .inherit)
            }
            SwiftUI.Text(label)
                .font(.system(size: theme.astryftSize("--text-supporting-size", fallback: 12), weight: .medium))
                .lineLimit(1)
        }
        .foregroundStyle(foregroundColor)
        .padding(.horizontal, theme.spacing(.two, fallback: 8))
        .padding(.vertical, 0)
        .frame(height: theme.spacing(.five, fallback: 20))
        .background(backgroundColor)
        .clipShape(SwiftUI.Capsule(style: .continuous))
        .accessibilityLabel(label)
    }

    private var backgroundColor: SwiftUI.Color {
        switch variant {
        case .neutral:
            theme.astryftColor("--color-neutral", fallback: .secondary.opacity(0.14))
        case .info:
            theme.astryftColor("--color-background-blue", fallback: .blue.opacity(0.16))
        case .success:
            theme.astryftColor("--color-success", fallback: .green)
        case .warning:
            SwiftUI.Color(red: 1, green: 206.0 / 255.0, blue: 47.0 / 255.0)
        case .error:
            theme.astryftColor("--color-error", fallback: .red)
        case .blue, .cyan, .green, .orange, .pink, .purple, .red, .teal, .yellow:
            theme.astryftColor("--color-background-\(variant.rawValue)", fallback: .secondary.opacity(0.14))
        }
    }

    private var foregroundColor: SwiftUI.Color {
        switch variant {
        case .neutral:
            theme.astryftColor("--color-text-primary", fallback: .primary)
        case .info:
            theme.astryftColor("--color-text-blue", fallback: .blue)
        case .success:
            theme.astryftColor("--color-on-success", fallback: .white)
        case .warning:
            theme.astryftColor("--color-on-warning", fallback: .primary)
        case .error:
            theme.astryftColor("--color-on-error", fallback: .white)
        case .blue, .cyan, .green, .orange, .pink, .purple, .red, .teal, .yellow:
            theme.astryftColor("--color-text-\(variant.rawValue)", fallback: .primary)
        }
    }
}

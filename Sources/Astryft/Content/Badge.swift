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
            semanticBackgroundColor(hue: "blue", solidToken: "--color-accent")
        case .success:
            semanticBackgroundColor(hue: "green", solidToken: "--color-success")
        case .warning:
            semanticBackgroundColor(hue: "yellow", solidToken: "--color-warning")
        case .error:
            semanticBackgroundColor(hue: "red", solidToken: "--color-error")
        case .blue, .cyan, .green, .orange, .pink, .purple, .red, .teal, .yellow:
            theme.astryftColor("--color-background-\(variant.rawValue)", fallback: .secondary.opacity(0.14))
        }
    }

    private var foregroundColor: SwiftUI.Color {
        switch variant {
        case .neutral:
            theme.astryftColor("--color-text-primary", fallback: .primary)
        case .info:
            semanticForegroundColor(hue: "blue", solidToken: "--color-on-accent")
        case .success:
            semanticForegroundColor(hue: "green", solidToken: "--color-on-success")
        case .warning:
            semanticForegroundColor(hue: "yellow", solidToken: "--color-on-warning")
        case .error:
            semanticForegroundColor(hue: "red", solidToken: "--color-on-error")
        case .blue, .cyan, .green, .orange, .pink, .purple, .red, .teal, .yellow:
            theme.astryftColor("--color-text-\(variant.rawValue)", fallback: .primary)
        }
    }

    private func semanticBackgroundColor(hue: String, solidToken: String) -> SwiftUI.Color {
        switch theme.astryftThemeFamily {
        case .neutral:
            return neutralSemanticBackground(hue: hue, solidToken: solidToken)
        case .stone, .gothic, .y2k:
            return theme.astryftColor("--color-background-\(hue)", fallback: theme.astryftColor(solidToken, fallback: .secondary.opacity(0.14)))
        case .butter:
            return butterSemanticBackground(hue: hue, solidToken: solidToken)
        default:
            return theme.astryftColor(solidToken, fallback: .secondary.opacity(0.14))
        }
    }

    private func semanticForegroundColor(hue: String, solidToken: String) -> SwiftUI.Color {
        switch theme.astryftThemeFamily {
        case .neutral:
            return neutralSemanticForeground(hue: hue, solidToken: solidToken)
        case .stone, .gothic, .y2k:
            return theme.astryftColor("--color-text-\(hue)", fallback: theme.astryftColor(solidToken, fallback: .primary))
        case .butter:
            return butterSemanticForeground(hue: hue, solidToken: solidToken)
        default:
            return theme.astryftColor(solidToken, fallback: .primary)
        }
    }

    private func neutralSemanticBackground(hue: String, solidToken: String) -> SwiftUI.Color {
        switch hue {
        case "blue":
            return theme.astryftColor("--color-accent", fallback: .blue)
        case "green":
            return theme.astryftColor("--color-success", fallback: .green)
        case "yellow":
            return SwiftUI.Color(red: 1, green: 206.0 / 255.0, blue: 47.0 / 255.0)
        case "red":
            return theme.astryftColor("--color-error", fallback: .red)
        default:
            return theme.astryftColor(solidToken, fallback: .secondary.opacity(0.14))
        }
    }

    private func neutralSemanticForeground(hue: String, solidToken: String) -> SwiftUI.Color {
        switch hue {
        case "yellow":
            return SwiftUI.Color(red: 23.0 / 255.0, green: 23.0 / 255.0, blue: 23.0 / 255.0)
        default:
            return theme.astryftColor(solidToken, fallback: .white)
        }
    }

    private func butterSemanticBackground(hue: String, solidToken: String) -> SwiftUI.Color {
        switch hue {
        case "blue":
            return SwiftUI.Color(red: 72.0 / 255.0, green: 131.0 / 255.0, blue: 253.0 / 255.0)
        case "green":
            return SwiftUI.Color(red: 145.0 / 255.0, green: 209.0 / 255.0, blue: 67.0 / 255.0)
        case "yellow":
            return SwiftUI.Color(red: 1, green: 197.0 / 255.0, blue: 2.0 / 255.0)
        case "red":
            return SwiftUI.Color(red: 252.0 / 255.0, green: 71.0 / 255.0, blue: 59.0 / 255.0)
        default:
            return theme.astryftColor(solidToken, fallback: .secondary.opacity(0.14))
        }
    }

    private func butterSemanticForeground(hue: String, solidToken: String) -> SwiftUI.Color {
        switch hue {
        case "blue", "red":
            return .white
        case "green", "yellow":
            return SwiftUI.Color(red: 29.0 / 255.0, green: 28.0 / 255.0, blue: 17.0 / 255.0)
        default:
            return theme.astryftColor(solidToken, fallback: .primary)
        }
    }
}

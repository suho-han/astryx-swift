import SwiftUI

public enum ButtonVariant: String, CaseIterable, Equatable, Sendable {
    case primary
    case secondary
    case ghost
    case destructive
}


public struct Button: SwiftUI.View {
    public let label: String
    public let variant: ButtonVariant
    public let size: AstryftControlSize
    public let isLoading: Bool
    public let isDisabled: Bool
    public let systemImage: String?
    public let isFullWidth: Bool

    private let icon: SwiftUI.AnyView?
    private let action: () -> Void

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        label: String,
        variant: ButtonVariant = .primary,
        size: AstryftControlSize = .md,
        isLoading: Bool = false,
        isDisabled: Bool = false,
        isFullWidth: Bool = false,
        systemImage: String? = nil,
        action: @escaping () -> Void
    ) {
        self.label = label
        self.variant = variant
        self.size = size
        self.isLoading = isLoading
        self.isDisabled = isDisabled
        self.systemImage = systemImage
        self.isFullWidth = isFullWidth
        self.icon = nil
        self.action = action
    }

    public init<Icon: SwiftUI.View>(
        label: String,
        variant: ButtonVariant = .primary,
        size: AstryftControlSize = .md,
        isLoading: Bool = false,
        isDisabled: Bool = false,
        isFullWidth: Bool = false,
        @SwiftUI.ViewBuilder icon: () -> Icon,
        action: @escaping () -> Void
    ) {
        self.label = label
        self.variant = variant
        self.size = size
        self.isLoading = isLoading
        self.isDisabled = isDisabled
        self.systemImage = nil
        self.isFullWidth = isFullWidth
        self.icon = SwiftUI.AnyView(icon())
        self.action = action
    }

    public var body: some SwiftUI.View {
        let style = AstryftButtonStyle(theme: theme, variant: variant, size: size, isMuted: isDisabled || isLoading)

        SwiftUI.Button(action: action) {
            SwiftUI.HStack(spacing: style.iconSpacing) {
                if isLoading {
                    SwiftUI.ProgressView()
                        .progressViewStyle(.circular)
                        .controlSize(size.progressControlSize)
                        .tint(style.foregroundColor)
                } else if let systemImage {
                    SwiftUI.Image(systemName: systemImage)
                        .font(style.iconFont)
                } else if let icon {
                    icon
                }

                SwiftUI.Text(label)
                    .font(style.font)
                    .lineLimit(1)
            }
            .frame(maxWidth: isFullWidth ? .infinity : nil)
            .foregroundStyle(style.foregroundColor)
            .padding(.horizontal, style.horizontalPadding)
            .frame(minHeight: style.controlHeight)
            .background(style.backgroundColor)
            .overlay(
                SwiftUI.RoundedRectangle(cornerRadius: style.cornerRadius, style: .continuous)
                    .stroke(style.borderColor, lineWidth: style.borderWidth)
            )
            .clipShape(SwiftUI.RoundedRectangle(cornerRadius: style.cornerRadius, style: .continuous))
            .opacity(style.opacity)
        }
        .buttonStyle(.plain)
        .disabled(isDisabled || isLoading)
        .accessibilityLabel(label)
    }
}


struct AstryftButtonStyle {
    let theme: Theme
    let variant: ButtonVariant
    let size: AstryftControlSize
    let isMuted: Bool

    var foregroundColor: SwiftUI.Color {
        color(foregroundToken, fallback: foregroundFallback)
    }

    var backgroundColor: SwiftUI.Color {
        color(backgroundToken, fallback: backgroundFallback)
    }

    var borderColor: SwiftUI.Color {
        color(borderToken, fallback: borderFallback)
    }

    var borderWidth: CGFloat {
        variant == .primary || variant == .destructive ? 0 : tokenLength("--border-width", fallback: 1)
    }

    var controlHeight: CGFloat {
        switch size {
        case .small:
            return tokenLength("--size-element-sm", fallback: 28)
        case .medium:
            return tokenLength("--size-element-md", fallback: 32)
        case .large:
            return tokenLength("--size-element-lg", fallback: 36)
        }
    }

    var iconButtonLength: CGFloat {
        controlHeight
    }

    var horizontalPadding: CGFloat {
        switch size {
        case .small:
            return spacing("--spacing-2", fallback: 8)
        case .medium:
            return spacing("--spacing-3", fallback: 12)
        case .large:
            return spacing("--spacing-4", fallback: 16)
        }
    }

    var iconSpacing: CGFloat {
        spacing("--spacing-1-5", fallback: 6)
    }

    var cornerRadius: CGFloat {
        radius("--radius-element", fallback: 10)
    }

    var opacity: Double {
        isMuted ? 0.64 : 1
    }

    var font: SwiftUI.Font {
        SwiftUI.Font.system(size: fontSize, weight: .medium)
    }

    var iconFont: SwiftUI.Font {
        SwiftUI.Font.system(size: iconSize, weight: .medium)
    }

    private var fontSize: CGFloat {
        switch size {
        case .small:
            return tokenLength("--font-size-sm", fallback: 12)
        case .medium:
            return tokenLength("--text-label-size", fallback: 14)
        case .large:
            return tokenLength("--font-size-lg", fallback: 17)
        }
    }

    private var iconSize: CGFloat {
        switch size {
        case .small:
            return tokenLength("--font-size-sm", fallback: 12)
        case .medium:
            return tokenLength("--font-size-base", fallback: 14)
        case .large:
            return tokenLength("--font-size-lg", fallback: 17)
        }
    }

    private var foregroundToken: String {
        if isMuted { return "--color-text-disabled" }

        switch variant {
        case .primary:
            return "--color-on-accent"
        case .secondary, .ghost:
            return "--color-text-primary"
        case .destructive:
            return "--color-on-error"
        }
    }

    private var backgroundToken: String {
        if isMuted { return "--color-background-muted" }

        switch variant {
        case .primary:
            return "--color-accent"
        case .secondary:
            return "--color-accent-muted"
        case .ghost:
            return "--color-background-surface"
        case .destructive:
            return "--color-error"
        }
    }

    private var borderToken: String {
        if isMuted { return "--color-border" }

        switch variant {
        case .primary, .destructive:
            return "--color-overlay"
        case .secondary:
            return "--color-border-emphasized"
        case .ghost:
            return "--color-border"
        }
    }

    private var foregroundFallback: SwiftUI.Color {
        switch variant {
        case .primary, .destructive:
            return .white
        case .secondary, .ghost:
            return .primary
        }
    }

    private var backgroundFallback: SwiftUI.Color {
        switch variant {
        case .primary:
            return .primary
        case .secondary:
            return .secondary.opacity(0.14)
        case .ghost:
            return .clear
        case .destructive:
            return .red
        }
    }

    private var borderFallback: SwiftUI.Color {
        variant == .ghost || variant == .secondary ? .secondary.opacity(0.22) : .clear
    }

    private func color(_ key: String, fallback: SwiftUI.Color) -> SwiftUI.Color {
        theme.color(forKey: key, fallback: fallback)
    }

    private func spacing(_ key: String, fallback: CGFloat) -> CGFloat {
        theme.spacingPoint(forKey: key, fallback: fallback)
    }

    private func radius(_ key: String, fallback: CGFloat) -> CGFloat {
        theme.radiusPoint(forKey: key, fallback: fallback)
    }

    private func tokenLength(_ key: String, fallback: CGFloat, collection: [String: String]? = nil) -> CGFloat {
        guard let value = collection?[key] ?? theme.tokens.all[key] else {
            return fallback
        }

        return Theme.astryftPointValue(from: value, fallback: fallback)
    }
}

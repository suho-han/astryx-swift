import SwiftUI

public struct AlertDialog: SwiftUI.View {
    public let title: String
    public let message: String?
    public let confirmLabel: String
    public let cancelLabel: String?
    public let status: AstryftStatus
    public let isPresented: Bool

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        title: String,
        message: String? = nil,
        confirmLabel: String = "Confirm",
        cancelLabel: String? = "Cancel",
        status: AstryftStatus = .info,
        isPresented: Bool = true
    ) {
        self.title = title
        self.message = message
        self.confirmLabel = confirmLabel
        self.cancelLabel = cancelLabel
        self.status = status
        self.isPresented = isPresented
    }

    public var body: some SwiftUI.View {
        if isPresented {
            SwiftUI.VStack(alignment: .leading, spacing: 0) {
                SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 6)) {
                    Heading(title, level: 2)
                    if let message {
                        SwiftUI.Text(message)
                            .font(theme.astryftBodyFont(size: theme.astryftSize("--font-size-base", fallback: 16), weight: .regular))
                            .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                            .lineLimit(1)
                    }
                }
                .padding(.top, theme.spacing(.four, fallback: 24))
                .padding(.horizontal, theme.spacing(.four, fallback: 24))
                .frame(maxWidth: .infinity, minHeight: contentMinimumHeight, alignment: .topLeading)

                SwiftUI.HStack(spacing: theme.spacing(.two, fallback: 12)) {
                    SwiftUI.Spacer(minLength: 0)
                    if let cancelLabel {
                        actionLabel(cancelLabel, variant: .cancel)
                    }
                    actionLabel(confirmLabel, variant: .destructive)
                }
                .padding(theme.spacing(.four, fallback: 24))
                .frame(maxWidth: .infinity, minHeight: footerMinimumHeight, alignment: .center)
            }
            .frame(width: 400, alignment: .topLeading)
            .background {
                dialogShape
                    .fill(theme.astryftColor("--color-background-surface", fallback: .white))
                    .shadow(color: shadowColor.opacity(primaryShadowOpacity), radius: primaryShadowRadius, x: 0, y: primaryShadowYOffset)
                    .shadow(color: shadowColor.opacity(secondaryShadowOpacity), radius: secondaryShadowRadius, x: 0, y: secondaryShadowYOffset)
            }
            .overlay {
                if dialogInsetBorderOpacity > 0 {
                    dialogShape.strokeBorder(.white.opacity(dialogInsetBorderOpacity), lineWidth: theme.astryftBorderWidth())
                }
            }
        }
    }

    private var cornerRadius: CGFloat {
        theme.astryftRadius("--radius-container", fallback: 18)
    }

    private var dialogShape: SwiftUI.RoundedRectangle {
        SwiftUI.RoundedRectangle(cornerRadius: cornerRadius, style: .circular)
    }

    private var contentMinimumHeight: CGFloat {
        switch theme.id {
        case .matchaLight, .matchaDark, .y2kLight, .y2kDark:
            return 84
        case .gothicLight, .gothicDark:
            return 76
        case .stoneLight, .stoneDark, .butterLight, .butterDark:
            return 72
        case .neutralLight, .neutralDark, .chocolateLight, .chocolateDark:
            return 68
        }
    }

    private var footerMinimumHeight: CGFloat {
        switch theme.id {
        case .matchaLight, .matchaDark, .y2kLight, .y2kDark:
            return 88
        case .butterLight, .butterDark:
            return 72
        case .neutralLight, .neutralDark, .stoneLight, .stoneDark, .gothicLight, .gothicDark, .chocolateLight, .chocolateDark:
            return 64
        }
    }

    private var actionButtonMinimumHeight: CGFloat {
        switch theme.id {
        case .matchaLight, .matchaDark, .y2kLight, .y2kDark, .butterLight, .butterDark:
            return 40
        case .neutralLight, .neutralDark, .stoneLight, .stoneDark, .gothicLight, .gothicDark, .chocolateLight, .chocolateDark:
            return 32
        }
    }

    private var shadowColor: SwiftUI.Color {
        switch theme.id {
        case .stoneLight, .stoneDark:
            return SwiftUI.Color(red: 40.0 / 255.0, green: 40.0 / 255.0, blue: 42.0 / 255.0)
        case .matchaLight, .matchaDark:
            return SwiftUI.Color(red: 62.0 / 255.0, green: 72.0 / 255.0, blue: 29.0 / 255.0)
        case .y2kLight, .y2kDark:
            return SwiftUI.Color(red: 45.0 / 255.0, green: 36.0 / 255.0, blue: 27.0 / 255.0)
        case .butterLight, .butterDark:
            return SwiftUI.Color(red: 29.0 / 255.0, green: 28.0 / 255.0, blue: 17.0 / 255.0)
        case .chocolateLight, .chocolateDark:
            return SwiftUI.Color(red: 74.0 / 255.0, green: 53.0 / 255.0, blue: 32.0 / 255.0)
        case .neutralLight, .neutralDark, .gothicLight, .gothicDark:
            return .black
        }
    }

    private var primaryShadowOpacity: Double {
        switch theme.id {
        case .neutralDark:
            return 0.50
        case .gothicLight, .gothicDark:
            return 0.25
        case .neutralLight, .stoneLight, .stoneDark, .matchaLight, .matchaDark, .y2kLight, .y2kDark, .butterLight, .butterDark, .chocolateLight, .chocolateDark:
            return 0.10
        }
    }

    private var secondaryShadowOpacity: Double {
        switch theme.id {
        case .neutralDark:
            return 0.70
        case .gothicLight, .gothicDark:
            return 0.30
        case .neutralLight, .stoneLight, .stoneDark, .matchaLight, .matchaDark, .y2kLight, .y2kDark, .butterLight, .butterDark, .chocolateLight, .chocolateDark:
            return 0.15
        }
    }

    private var primaryShadowRadius: CGFloat {
        3
    }

    private var primaryShadowYOffset: CGFloat {
        4
    }

    private var secondaryShadowRadius: CGFloat {
        12
    }

    private var secondaryShadowYOffset: CGFloat {
        12
    }

    private var dialogInsetBorderOpacity: Double {
        switch theme.id {
        case .neutralDark:
            return 0.15
        case .neutralLight, .stoneLight, .stoneDark, .gothicLight, .gothicDark, .matchaLight, .matchaDark, .y2kLight, .y2kDark, .butterLight, .butterDark, .chocolateLight, .chocolateDark:
            return 0
        }
    }

    private enum ActionVariant {
        case cancel
        case destructive
    }

    private var actionButtonCornerRadius: CGFloat {
        switch theme.id {
        case .matchaLight, .matchaDark, .stoneLight, .stoneDark, .chocolateLight, .chocolateDark:
            return theme.astryftRadius("--radius-full", fallback: 9999)
        case .neutralLight, .neutralDark, .gothicLight, .gothicDark, .y2kLight, .y2kDark, .butterLight, .butterDark:
            return theme.astryftRadius("--radius-element", fallback: 8)
        }
    }

    private var actionButtonShape: SwiftUI.RoundedRectangle {
        SwiftUI.RoundedRectangle(cornerRadius: actionButtonCornerRadius, style: .circular)
    }

    private func actionLabel(_ label: String, variant: ActionVariant) -> some SwiftUI.View {
        SwiftUI.Text(label)
            .font(theme.astryftBodyFont(size: theme.astryftSize("--font-size-base", fallback: 16), weight: .medium))
            .lineLimit(1)
            .foregroundStyle(actionForeground(variant))
            .padding(.horizontal, theme.spacing(.three, fallback: 18))
            .frame(minHeight: actionButtonMinimumHeight)
            .background(actionBackground(variant))
            .clipShape(actionButtonShape)
            .overlay {
                if variant == .destructive, actionBorderWidth > 0 {
                    actionButtonShape.stroke(actionBorderColor, lineWidth: actionBorderWidth)
                }
            }
    }

    private func actionForeground(_ variant: ActionVariant) -> SwiftUI.Color {
        switch variant {
        case .cancel:
            return theme.astryftColor("--color-text-primary", fallback: .primary)
        case .destructive:
            return destructiveForeground
        }
    }

    private func actionBackground(_ variant: ActionVariant) -> SwiftUI.Color {
        switch variant {
        case .cancel:
            return .clear
        case .destructive:
            return destructiveBackground
        }
    }
    private var destructiveForeground: SwiftUI.Color {
        switch theme.id {
        case .stoneLight, .stoneDark, .gothicLight, .gothicDark, .y2kLight, .y2kDark:
            return theme.astryftColor("--color-text-red", fallback: .red)
        case .matchaLight, .matchaDark, .chocolateLight, .chocolateDark:
            return theme.astryftColor("--color-on-error", fallback: .white)
        case .butterLight:
            return SwiftUI.Color(red: 85.0 / 255.0, green: 0, blue: 0)
        case .butterDark:
            return SwiftUI.Color(red: 109.0 / 255.0, green: 33.0 / 255.0, blue: 28.0 / 255.0)
        case .neutralLight, .neutralDark:
            return theme.astryftColor("--color-error", fallback: .red)
        }
    }

    private var destructiveBackground: SwiftUI.Color {
        switch theme.id {
        case .stoneLight, .stoneDark, .y2kLight, .y2kDark:
            return theme.astryftColor("--color-background-red", fallback: theme.astryftColor("--color-error-muted", fallback: .red.opacity(0.18)))
        case .gothicLight, .gothicDark, .matchaLight, .matchaDark, .chocolateLight, .chocolateDark:
            return theme.astryftColor("--color-error", fallback: .red)
        case .butterLight:
            return SwiftUI.Color(red: 255.0 / 255.0, green: 218.0 / 255.0, blue: 211.0 / 255.0)
        case .butterDark:
            return SwiftUI.Color(red: 244.0 / 255.0, green: 184.0 / 255.0, blue: 174.0 / 255.0)
        case .neutralLight, .neutralDark:
            return theme.astryftColor("--color-error-muted", fallback: .red.opacity(0.18))
        }
    }

    private var actionBorderWidth: CGFloat {
        switch theme.id {
        case .y2kLight, .y2kDark:
            return 1
        case .neutralLight, .neutralDark, .stoneLight, .stoneDark, .gothicLight, .gothicDark, .matchaLight, .matchaDark, .butterLight, .butterDark, .chocolateLight, .chocolateDark:
            return 0
        }
    }

    private var actionBorderColor: SwiftUI.Color {
        switch theme.id {
        case .y2kLight, .y2kDark:
            return theme.astryftColor("--color-text-red", fallback: .red)
        case .neutralLight, .neutralDark, .stoneLight, .stoneDark, .gothicLight, .gothicDark, .matchaLight, .matchaDark, .butterLight, .butterDark, .chocolateLight, .chocolateDark:
            return .clear
        }
    }
}

public struct Popover: SwiftUI.View {
    public let title: String
    public let message: String?
    public let isPresented: Bool

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(title: String, message: String? = nil, isPresented: Bool = true) {
        self.title = title
        self.message = message
        self.isPresented = isPresented
    }

    public var body: some SwiftUI.View {
        if isPresented {
            Card(padding: .three, width: cardWidth, maxWidth: 300) {
                SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
                    SwiftUI.Text(title)
                        .font(theme.astryftBodyFont(size: 16, weight: .bold))
                        .foregroundStyle(titleColor)
                    if let message {
                        SwiftUI.Text(message)
                            .font(theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 14), weight: .regular))
                            .foregroundStyle(theme.astryftColor("--color-text-primary", fallback: .primary))
                            .lineLimit(nil)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
    }
    private var cardWidth: CGFloat? {
        switch theme.id {
        case .matchaLight, .matchaDark, .y2kLight, .y2kDark, .gothicLight, .gothicDark:
            return 300
        case .neutralLight, .neutralDark, .stoneLight, .stoneDark, .butterLight, .butterDark, .chocolateLight, .chocolateDark:
            return nil
        }
    }

    private var titleColor: SwiftUI.Color {
        SwiftUI.Color(red: 23.0 / 255.0, green: 23.0 / 255.0, blue: 23.0 / 255.0)
    }
}

public struct Toast: SwiftUI.View {
    public let title: String
    public let message: String?
    public let status: AstryftStatus
    public let isPresented: Bool

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(title: String, message: String? = nil, status: AstryftStatus = .info, isPresented: Bool = true) {
        self.title = title
        self.message = message
        self.status = status
        self.isPresented = isPresented
    }

    public var body: some SwiftUI.View {
        if isPresented {
            SwiftUI.HStack(alignment: .top, spacing: theme.spacing(.two, fallback: 8)) {
                Icon(icon: statusIcon, size: .sm, color: .secondary)
                SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.half, fallback: 2)) {
                    SwiftUI.Text(title).font(.subheadline.weight(.semibold))
                    if let message {
                        SwiftUI.Text(message).font(.caption)
                    }
                }
            }
            .padding(theme.spacing(.three, fallback: 12))
            .background(theme.astryftColor(status.backgroundToken, fallback: .clear))
        }
    }

    private var statusIcon: String {
        switch status {
        case .info: "info"
        case .warning: "warning"
        case .error: "error"
        case .success: "success"
        }
    }
}

public struct Tooltip: SwiftUI.View {
    public let text: String
    public let isPresented: Bool

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(text: String, isPresented: Bool = true) {
        self.text = text
        self.isPresented = isPresented
    }

    public var body: some SwiftUI.View {
        if isPresented {
            SwiftUI.Text(text)
                .font(.caption)
                .padding(.horizontal, theme.spacing(.two, fallback: 8))
                .padding(.vertical, theme.spacing(.one, fallback: 4))
                .background(theme.astryftColor("--color-background-popover", fallback: .clear))
                .clipShape(SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-inner", fallback: 6), style: .circular))
        }
    }
}

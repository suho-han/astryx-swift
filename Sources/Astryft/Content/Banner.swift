import SwiftUI

public enum BannerContainer: String, CaseIterable, Equatable, Hashable, Sendable {
    case card
    case section
}

public struct Banner<Content: SwiftUI.View, EndContent: SwiftUI.View>: SwiftUI.View {
    public let status: AstryftStatus
    public let title: String
    public let description: String?
    public let icon: String?
    public let isDismissable: Bool
    public let container: BannerContainer
    public let defaultIsExpanded: Bool

    private let onDismiss: (() -> Void)?
    private let content: Content?
    private let endContent: EndContent?

    @SwiftUI.Environment(\.astryftTheme) private var theme
    @SwiftUI.State private var isVisible = true
    @SwiftUI.State private var isExpanded: Bool

    public init(
        status: AstryftStatus,
        title: String,
        description: String? = nil,
        icon: String? = nil,
        isDismissable: Bool = false,
        onDismiss: (() -> Void)? = nil,
        container: BannerContainer = .card,
        defaultIsExpanded: Bool = false,
        @SwiftUI.ViewBuilder endContent: () -> EndContent,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.status = status
        self.title = title
        self.description = description
        self.icon = icon
        self.isDismissable = isDismissable
        self.onDismiss = onDismiss
        self.container = container
        self.defaultIsExpanded = defaultIsExpanded
        self.content = content()
        self.endContent = endContent()
        self._isExpanded = SwiftUI.State(initialValue: defaultIsExpanded)
    }

    public var body: some SwiftUI.View {
        if isVisible {
            SwiftUI.VStack(alignment: .leading, spacing: 0) {
                header

                if isExpanded, content != nil {
                    SwiftUI.Divider()
                    content
                        .padding(theme.spacing(.four, fallback: 16))
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(theme.astryftColor("--color-background-card", fallback: .clear))
                }
            }
            .background(theme.astryftColor(status.backgroundToken, fallback: .clear))
            .overlay(
                SwiftUI.RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .stroke(theme.astryftColor(status.borderToken, fallback: .secondary.opacity(0.25)), lineWidth: theme.astryftBorderWidth())
            )
            .clipShape(SwiftUI.RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
        }
    }

    private var header: some SwiftUI.View {
        SwiftUI.HStack(alignment: .top, spacing: theme.spacing(.three, fallback: 12)) {
            Icon(icon: icon ?? defaultIcon, size: .sm, color: iconColor)

            SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.half, fallback: 2)) {
                SwiftUI.Text(title)
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(theme.astryftColor("--color-text-primary", fallback: .primary))
                if let description {
                    SwiftUI.Text(description)
                        .font(.caption)
                        .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                }
            }

            SwiftUI.Spacer(minLength: theme.spacing(.two, fallback: 8))

            if let endContent {
                endContent
            }

            if content != nil {
                SwiftUI.Button(action: { isExpanded.toggle() }) {
                    Icon(icon: isExpanded ? "chevronDown" : "chevronRight", size: .sm, color: .secondary)
                }
                .buttonStyle(.plain)
                .accessibilityLabel(isExpanded ? "Collapse banner" : "Expand banner")
            }

            if isDismissable {
                SwiftUI.Button(action: dismiss) {
                    Icon(icon: "close", size: .sm, color: .secondary)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Dismiss banner")
            }
        }
        .padding(theme.spacing(.four, fallback: 16))
    }

    private var defaultIcon: String {
        switch status {
        case .info: "info"
        case .warning: "warning"
        case .error: "error"
        case .success: "success"
        }
    }

    private var iconColor: IconColor {
        switch status {
        case .info: .accent
        case .warning: .warning
        case .error: .error
        case .success: .success
        }
    }

    private var cornerRadius: CGFloat {
        container == .card ? theme.astryftRadius("--radius-container", fallback: 12) : 0
    }

    private func dismiss() {
        isVisible = false
        onDismiss?()
    }
}

public extension Banner where Content == SwiftUI.EmptyView, EndContent == SwiftUI.EmptyView {
    init(
        status: AstryftStatus,
        title: String,
        description: String? = nil,
        icon: String? = nil,
        isDismissable: Bool = false,
        onDismiss: (() -> Void)? = nil,
        container: BannerContainer = .card,
        defaultIsExpanded: Bool = false
    ) {
        self.init(
            status: status,
            title: title,
            description: description,
            icon: icon,
            isDismissable: isDismissable,
            onDismiss: onDismiss,
            container: container,
            defaultIsExpanded: defaultIsExpanded,
            endContent: { SwiftUI.EmptyView() },
            content: { SwiftUI.EmptyView() }
        )
    }
}

public extension Banner where EndContent == SwiftUI.EmptyView {
    init(
        status: AstryftStatus,
        title: String,
        description: String? = nil,
        icon: String? = nil,
        isDismissable: Bool = false,
        onDismiss: (() -> Void)? = nil,
        container: BannerContainer = .card,
        defaultIsExpanded: Bool = false,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.init(
            status: status,
            title: title,
            description: description,
            icon: icon,
            isDismissable: isDismissable,
            onDismiss: onDismiss,
            container: container,
            defaultIsExpanded: defaultIsExpanded,
            endContent: { SwiftUI.EmptyView() },
            content: content
        )
    }
}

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

                if isExpanded, hasContent {
                    SwiftUI.Divider()
                    content
                        .padding(theme.spacing(.four, fallback: 16))
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(theme.astryftColor("--color-background-card", fallback: .clear))
                }
            }
            .clipShape(SwiftUI.RoundedRectangle(cornerRadius: cornerRadius, style: .circular))
        }
    }

    private var header: some SwiftUI.View {
        SwiftUI.HStack(alignment: .top, spacing: theme.spacing(.two, fallback: 12)) {
            statusIcon

            SwiftUI.VStack(alignment: .leading, spacing: 0) {
                SwiftUI.Text(title)
                    .font(theme.astryftBodyFont(size: theme.astryftSize("--text-label-size", fallback: 16), weight: .semibold))
                    .foregroundStyle(status.bannerPrimaryTextColor(theme: theme))
                    .lineLimit(1)
                if let description {
                    SwiftUI.Text(description)
                        .font(theme.astryftBodyFont(size: theme.astryftSize("--text-supporting-size", fallback: 13), weight: .regular))
                        .foregroundStyle(status.bannerSecondaryTextColor(theme: theme))
                        .lineLimit(1)
                }
            }

            if hasEndContent, let endContent {
                SwiftUI.Spacer(minLength: theme.spacing(.two, fallback: 12))
                endContent
            }

            if hasContent {
                SwiftUI.Spacer(minLength: theme.spacing(.two, fallback: 12))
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
        .padding(.horizontal, theme.spacing(.four, fallback: 24))
        .padding(.vertical, theme.spacing(.three, fallback: 18))
        .background(status.bannerBackgroundColor(theme: theme))
    }

    private var statusIcon: some SwiftUI.View {
        let iconName = icon ?? defaultIcon
        return SwiftUI.Image(systemName: systemIconName(for: iconName))
            .font(.system(size: IconSize.md.pointSize, weight: .medium))
            .foregroundStyle(status.bannerIconColor(theme: theme))
            .frame(width: IconSize.md.pointSize, height: IconSize.md.pointSize)
            .accessibilityHidden(true)
    }

    private var defaultIcon: String {
        switch status {
        case .info: "info"
        case .warning: "warning"
        case .error: "error"
        case .success: "success"
        }
    }

    private func systemIconName(for icon: String) -> String {
        switch icon {
        case "close": "xmark"
        case "chevronDown": "chevron.down"
        case "chevronLeft": "chevron.left"
        case "chevronRight": "chevron.right"
        case "check", "success": "checkmark"
        case "error": "xmark.circle.fill"
        case "warning": "exclamationmark.triangle.fill"
        case "info": "info.circle.fill"
        case "calendar": "calendar"
        case "clock": "clock"
        case "externalLink": "arrow.up.right"
        case "menu": "line.3.horizontal"
        case "moreHorizontal": "ellipsis"
        case "search": "magnifyingglass"
        case "arrowUp": "arrow.up"
        case "arrowDown": "arrow.down"
        case "arrowsUpDown": "arrow.up.arrow.down"
        case "funnel": "line.3.horizontal.decrease.circle"
        case "eyeSlash": "eye.slash"
        case "viewColumns": "rectangle.split.3x1"
        case "copy": "doc.on.doc"
        case "checkDouble": "checkmark.seal"
        case "wrench": "wrench"
        case "stop": "stop.circle"
        case "microphone": "mic"
        default: icon
        }
    }


    private var cornerRadius: CGFloat {
        container == .card ? theme.astryftRadius("--radius-container", fallback: 12) : 0
    }

    private var hasContent: Bool {
        Content.self != SwiftUI.EmptyView.self
    }

    private var hasEndContent: Bool {
        EndContent.self != SwiftUI.EmptyView.self
    }

    private func dismiss() {
        isVisible = false
        onDismiss?()
    }
}

private extension AstryftStatus {
    func bannerBackgroundColor(theme: Theme) -> SwiftUI.Color {
        switch theme.variant {
        case .neutralLight, .neutralDark, .stoneLight, .stoneDark, .gothicLight, .gothicDark, .y2kLight, .y2kDark:
            return theme.astryftColor(categoricalBackgroundToken, fallback: .clear)
        case .butterLight, .butterDark:
            return Theme.astryftColor(from: butterBackgroundHex, fallback: .clear)
        case .matchaLight, .matchaDark, .chocolateLight, .chocolateDark:
            return theme.astryftColor(mutedBackgroundToken, fallback: .clear)
        }
    }

    func bannerPrimaryTextColor(theme: Theme) -> SwiftUI.Color {
        switch theme.variant {
        case .neutralLight, .neutralDark, .stoneLight, .stoneDark, .gothicLight, .gothicDark, .y2kLight, .y2kDark:
            return theme.astryftColor(categoricalTextToken, fallback: .primary)
        case .butterLight, .butterDark:
            return Theme.astryftColor(from: butterTextHex, fallback: .primary)
        case .matchaLight, .matchaDark, .chocolateLight, .chocolateDark:
            return theme.astryftColor("--color-text-primary", fallback: .primary)
        }
    }

    func bannerSecondaryTextColor(theme: Theme) -> SwiftUI.Color {
        switch theme.variant {
        case .neutralLight, .neutralDark, .stoneLight, .stoneDark, .gothicLight, .gothicDark, .y2kLight, .y2kDark:
            return theme.astryftColor(categoricalTextToken, fallback: .secondary)
        case .butterLight, .butterDark:
            return Theme.astryftColor(from: butterTextHex, fallback: .secondary)
        case .matchaLight, .matchaDark, .chocolateLight, .chocolateDark:
            return theme.astryftColor("--color-text-secondary", fallback: .secondary)
        }
    }

    func bannerIconColor(theme: Theme) -> SwiftUI.Color {
        switch theme.variant {
        case .neutralLight, .neutralDark, .stoneLight, .stoneDark, .gothicLight, .gothicDark, .y2kLight, .y2kDark:
            return theme.astryftColor(categoricalIconToken, fallback: .primary)
        case .butterLight, .butterDark:
            return Theme.astryftColor(from: butterTextHex, fallback: .primary)
        case .matchaLight, .matchaDark, .chocolateLight, .chocolateDark:
            return theme.astryftColor(statusToken, fallback: .primary)
        }
    }

    private var mutedBackgroundToken: String {
        switch self {
        case .info:
            return "--color-accent-muted"
        case .warning:
            return "--color-warning-muted"
        case .error:
            return "--color-error-muted"
        case .success:
            return "--color-success-muted"
        }
    }

    private var categoricalBackgroundToken: String {
        switch self {
        case .info:
            return "--color-background-blue"
        case .warning:
            return "--color-background-yellow"
        case .error:
            return "--color-background-red"
        case .success:
            return "--color-background-green"
        }
    }

    private var categoricalTextToken: String {
        switch self {
        case .info:
            return "--color-text-blue"
        case .warning:
            return "--color-text-yellow"
        case .error:
            return "--color-text-red"
        case .success:
            return "--color-text-green"
        }
    }

    private var categoricalIconToken: String {
        switch self {
        case .info:
            return "--color-icon-blue"
        case .warning:
            return "--color-text-yellow"
        case .error:
            return "--color-text-red"
        case .success:
            return "--color-text-green"
        }
    }

    private var statusToken: String {
        switch self {
        case .info:
            return "--color-accent"
        case .warning:
            return "--color-warning"
        case .error:
            return "--color-error"
        case .success:
            return "--color-success"
        }
    }

    private var butterBackgroundHex: String {
        switch self {
        case .info:
            return "#4883fd"
        case .warning:
            return "#ffc502"
        case .error:
            return "#fc473b"
        case .success:
            return "#91D143"
        }
    }

    private var butterTextHex: String {
        switch self {
        case .info, .error:
            return "#ffffff"
        case .warning, .success:
            return "#1d1c11"
        }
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

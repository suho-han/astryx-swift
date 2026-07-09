import SwiftUI

public struct Link<Content: SwiftUI.View>: SwiftUI.View {
    public let href: String?
    public let label: String?
    public let hasUnderline: Bool
    public let isDisabled: Bool
    public let isExternalLink: Bool
    public let newTabLabel: String
    public let target: String?
    public let rel: String?
    public let tooltip: String?
    public let isStandalone: Bool

    private let content: Content
    private let onClick: (() -> Void)?

    @SwiftUI.Environment(\.astryftTheme) private var theme
    @SwiftUI.Environment(\.astryftSnapshotRendering) private var isSnapshotRendering

    public init(
        href: String? = nil,
        label: String? = nil,
        hasUnderline: Bool = false,
        isDisabled: Bool = false,
        isExternalLink: Bool = false,
        newTabLabel: String = "(opens in new tab)",
        target: String? = nil,
        rel: String? = nil,
        tooltip: String? = nil,
        isStandalone: Bool = false,
        onClick: (() -> Void)? = nil,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.href = href
        self.label = label
        self.hasUnderline = hasUnderline
        self.isDisabled = isDisabled
        self.isExternalLink = isExternalLink
        self.newTabLabel = newTabLabel
        self.target = target
        self.rel = rel
        self.tooltip = tooltip
        self.isStandalone = isStandalone
        self.onClick = onClick
        self.content = content()
    }

    public var body: some SwiftUI.View {
        if isDisabled {
            linkContent
                .foregroundStyle(theme.astryftColor("--color-text-disabled", fallback: .secondary))
                .accessibilityLabel(label ?? "Link")
        } else if let href, let url = URL(string: href), !isSnapshotRendering {
            SwiftUI.Link(destination: url) {
                linkContent
            }
            .simultaneousGesture(SwiftUI.TapGesture().onEnded { onClick?() })
            .accessibilityLabel(accessibilityLabel)
            .help(tooltip ?? "")
        } else {
            SwiftUI.Button(action: { onClick?() }) {
                linkContent
            }
            .buttonStyle(.plain)
            .accessibilityLabel(accessibilityLabel)
            .help(tooltip ?? "")
        }
    }

    private var linkContent: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 4)) {
            content
            if isExternalLink {
                Icon(icon: "externalLink", size: .xsm, color: .accent)
            }
        }
        .font(.system(size: theme.astryftSize(isStandalone ? "--text-body-size" : "--font-size-sm", fallback: isStandalone ? 14 : 12)))
        .foregroundStyle(theme.astryftColor("--color-text-accent", fallback: .accentColor))
        .underline(hasUnderline || isExternalLink)
    }

    private var accessibilityLabel: String {
        if let label {
            return isExternalLink ? "\(label) \(newTabLabel)" : label
        }
        return isExternalLink ? newTabLabel : "Link"
    }
}

public extension Link where Content == SwiftUI.Text {
    init(
        _ text: String,
        href: String? = nil,
        label: String? = nil,
        hasUnderline: Bool = false,
        isDisabled: Bool = false,
        isExternalLink: Bool = false,
        newTabLabel: String = "(opens in new tab)",
        target: String? = nil,
        rel: String? = nil,
        tooltip: String? = nil,
        isStandalone: Bool = false,
        onClick: (() -> Void)? = nil
    ) {
        self.init(
            href: href,
            label: label ?? text,
            hasUnderline: hasUnderline,
            isDisabled: isDisabled,
            isExternalLink: isExternalLink,
            newTabLabel: newTabLabel,
            target: target,
            rel: rel,
            tooltip: tooltip,
            isStandalone: isStandalone,
            onClick: onClick,
            content: { SwiftUI.Text(text) }
        )
    }
}

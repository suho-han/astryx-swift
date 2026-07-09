import SwiftUI

public enum DialogVariant: String, CaseIterable, Equatable, Hashable, Sendable {
    case standard
    case fullscreen
}

public enum DialogPurpose: String, CaseIterable, Equatable, Hashable, Sendable {
    case required
    case form
    case info
}

public enum DialogPosition: String, CaseIterable, Equatable, Hashable, Sendable {
    case center
    case top
}

public struct DialogHeader: SwiftUI.View {
    public let title: String
    public let subtitle: String?
    public let showsCloseButton: Bool

    private let closeAction: (() -> Void)?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(title: String, subtitle: String? = nil, showsCloseButton: Bool = true, closeAction: (() -> Void)? = nil) {
        self.title = title
        self.subtitle = subtitle
        self.showsCloseButton = showsCloseButton
        self.closeAction = closeAction
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(alignment: .top, spacing: theme.spacing(.three, fallback: 12)) {
            SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.half, fallback: 2)) {
                Heading(title, level: 3)
                if let subtitle {
                    SwiftUI.Text(subtitle)
                        .font(.callout)
                        .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                }
            }

            SwiftUI.Spacer(minLength: 0)

            if showsCloseButton {
                IconButton(label: "Close dialog", systemImage: "xmark", variant: .ghost, size: .sm, action: { closeAction?() })
            }
        }
        .padding(theme.spacing(.four, fallback: 16))
    }
}

public struct DialogContent<Content: SwiftUI.View>: SwiftUI.View {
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

public struct DialogActions<Content: SwiftUI.View>: SwiftUI.View {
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
        .background(theme.astryftColor("--color-background-muted", fallback: .clear))
    }
}

public struct Dialog<Content: SwiftUI.View>: SwiftUI.View {
    public let width: CGFloat
    public let maxHeight: CGFloat?
    public let position: DialogPosition
    public let variant: DialogVariant
    public let purpose: DialogPurpose
    public let isInline: Bool

    @SwiftUI.Binding private var isOpen: Bool
    private let content: Content
    private let onOpenChange: ((Bool) -> Void)?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        isOpen: SwiftUI.Binding<Bool>,
        width: CGFloat = 400,
        maxHeight: CGFloat? = nil,
        position: DialogPosition = .center,
        variant: DialogVariant = .standard,
        purpose: DialogPurpose = .info,
        isInline: Bool = false,
        onOpenChange: ((Bool) -> Void)? = nil,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self._isOpen = isOpen
        self.width = width
        self.maxHeight = maxHeight
        self.position = position
        self.variant = variant
        self.purpose = purpose
        self.isInline = isInline
        self.onOpenChange = onOpenChange
        self.content = content()
    }

    public var body: some SwiftUI.View {
        if isOpen || isInline {
            if isInline {
                dialogCard
            } else {
                SwiftUI.ZStack(alignment: position == .top ? .top : .center) {
                    theme.astryftColor("--color-overlay", fallback: .black.opacity(0.32))
                        .ignoresSafeArea()
                        .onTapGesture {
                            if purpose == .info {
                                setOpen(false)
                            }
                        }
                    dialogCard
                }
            }
        }
    }

    private var dialogCard: some SwiftUI.View {
        content
            .frame(width: variant == .fullscreen ? nil : width)
            .frame(maxWidth: variant == .fullscreen ? .infinity : width, maxHeight: maxHeight)
            .background(theme.astryftColor("--color-background-popover", fallback: .clear))
            .overlay(
                SwiftUI.RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .stroke(theme.astryftColor("--color-border", fallback: .secondary.opacity(0.25)), lineWidth: theme.astryftBorderWidth())
            )
            .clipShape(SwiftUI.RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
            .shadow(radius: variant == .fullscreen ? 0 : 16, y: variant == .fullscreen ? 0 : 8)
            .padding(variant == .fullscreen ? 0 : theme.spacing(.four, fallback: 16))
    }

    private var cornerRadius: CGFloat {
        variant == .fullscreen ? 0 : theme.astryftRadius("--radius-container", fallback: 12)
    }

    private func setOpen(_ value: Bool) {
        isOpen = value
        onOpenChange?(value)
    }
}

public extension Dialog {
    init(
        isOpen: Bool,
        width: CGFloat = 400,
        maxHeight: CGFloat? = nil,
        position: DialogPosition = .center,
        variant: DialogVariant = .standard,
        purpose: DialogPurpose = .info,
        isInline: Bool = false,
        onOpenChange: ((Bool) -> Void)? = nil,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.init(
            isOpen: .constant(isOpen),
            width: width,
            maxHeight: maxHeight,
            position: position,
            variant: variant,
            purpose: purpose,
            isInline: isInline,
            onOpenChange: onOpenChange,
            content: content
        )
    }
}

import SwiftUI

public enum AvatarSize: Equatable, Hashable, Sendable {
    case tiny
    case xsmall
    case small
    case medium
    case large
    case custom(CGFloat)

    public var length: CGFloat {
        switch self {
        case .tiny: 20
        case .xsmall: 24
        case .small: 32
        case .medium: 40
        case .large: 56
        case .custom(let value): max(1, value)
        }
    }
}

public enum AvatarStatusVariant: String, CaseIterable, Equatable, Hashable, Sendable {
    case online
    case away
    case busy
    case offline
}

public struct AvatarStatusDot: SwiftUI.View {
    public let variant: AvatarStatusVariant

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(variant: AvatarStatusVariant) {
        self.variant = variant
    }

    public var body: some SwiftUI.View {
        SwiftUI.Circle()
            .fill(color)
            .overlay(SwiftUI.Circle().stroke(theme.astryftColor("--color-background-card", fallback: .white), lineWidth: theme.astryftBorderWidth(fallback: 2)))
            .frame(width: 12, height: 12)
            .accessibilityLabel(variant.rawValue)
    }

    private var color: SwiftUI.Color {
        switch variant {
        case .online:
            theme.astryftColor("--color-success", fallback: .green)
        case .away:
            theme.astryftColor("--color-warning", fallback: .yellow)
        case .busy:
            theme.astryftColor("--color-error", fallback: .red)
        case .offline:
            theme.astryftColor("--color-icon-disabled", fallback: .gray)
        }
    }
}

public struct Avatar<Status: SwiftUI.View>: SwiftUI.View {
    public let src: String?
    public let fallbackSrc: String?
    public let name: String?
    public let alt: String?
    public let size: AvatarSize

    private let status: Status?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        src: String? = nil,
        fallbackSrc: String? = nil,
        name: String? = nil,
        alt: String? = nil,
        size: AvatarSize = .small,
        @SwiftUI.ViewBuilder status: () -> Status
    ) {
        self.src = src
        self.fallbackSrc = fallbackSrc
        self.name = name
        self.alt = alt
        self.size = size
        self.status = status()
    }

    fileprivate init(src: String?, fallbackSrc: String?, name: String?, alt: String?, size: AvatarSize, status: Status?) {
        self.src = src
        self.fallbackSrc = fallbackSrc
        self.name = name
        self.alt = alt
        self.size = size
        self.status = status
    }

    public var body: some SwiftUI.View {
        SwiftUI.ZStack(alignment: .bottomTrailing) {
            avatarBody
                .frame(width: size.length, height: size.length)
                .clipShape(SwiftUI.Circle())
                .overlay(SwiftUI.Circle().stroke(theme.astryftColor("--color-border", fallback: .secondary.opacity(0.25)), lineWidth: theme.astryftBorderWidth()))

            if let status {
                status
            }
        }
        .accessibilityLabel(alt ?? name ?? "Avatar")
    }

    @SwiftUI.ViewBuilder
    private var avatarBody: some SwiftUI.View {
        if let src, let url = URL(string: src) {
            SwiftUI.AsyncImage(url: url) { image in
                image.resizable().scaledToFill()
            } placeholder: {
                fallbackContent
            }
        } else if let fallbackSrc, let url = URL(string: fallbackSrc) {
            SwiftUI.AsyncImage(url: url) { image in
                image.resizable().scaledToFill()
            } placeholder: {
                fallbackContent
            }
        } else {
            fallbackContent
        }
    }

    private var fallbackContent: some SwiftUI.View {
        SwiftUI.ZStack {
            SwiftUI.Circle()
                .fill(theme.astryftColor("--color-background-muted", fallback: .secondary.opacity(0.16)))
            if let initials {
                SwiftUI.Text(initials)
                    .font(.system(size: max(10, size.length * 0.38), weight: .semibold))
                    .foregroundStyle(theme.astryftColor("--color-text-primary", fallback: .primary))
            } else {
                Icon(icon: "person.crop.circle", size: size.length > 40 ? .lg : .md, color: .secondary)
            }
        }
    }

    private var initials: String? {
        guard let name else { return nil }
        let parts = name.split(separator: " ").prefix(2)
        let value = parts.compactMap { $0.first }.map(String.init).joined().uppercased()
        return value.isEmpty ? nil : value
    }
}

public extension Avatar where Status == SwiftUI.EmptyView {
    init(src: String? = nil, fallbackSrc: String? = nil, name: String? = nil, alt: String? = nil, size: AvatarSize = .small) {
        self.init(src: src, fallbackSrc: fallbackSrc, name: name, alt: alt, size: size, status: nil)
    }
}

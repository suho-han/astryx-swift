import SwiftUI

public enum SectionVariant: String, CaseIterable, Equatable, Hashable, Sendable {
    case section
    case transparent
    case muted
}

public enum SectionDivider: String, CaseIterable, Equatable, Hashable, Sendable {
    case top
    case bottom
    case start
    case end
}

public struct Section<Content: SwiftUI.View>: SwiftUI.View {
    public let variant: SectionVariant
    public let dividers: Set<SectionDivider>
    public let padding: AstryftSpacing
    public let paddingBlock: AstryftSpacing?
    public let width: CGFloat?
    public let height: CGFloat?
    public let maxWidth: CGFloat?
    public let minHeight: CGFloat?

    private let content: Content

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        variant: SectionVariant = .section,
        dividers: Set<SectionDivider> = [],
        padding: AstryftSpacing = .four,
        paddingBlock: AstryftSpacing? = nil,
        width: CGFloat? = nil,
        height: CGFloat? = nil,
        maxWidth: CGFloat? = nil,
        minHeight: CGFloat? = nil,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.variant = variant
        self.dividers = dividers
        self.padding = padding
        self.paddingBlock = paddingBlock
        self.width = width
        self.height = height
        self.maxWidth = maxWidth
        self.minHeight = minHeight
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content
            .padding(.horizontal, theme.spacing(padding, fallback: 16))
            .padding(.vertical, theme.spacing(paddingBlock ?? padding, fallback: 16))
            .frame(width: width, height: height)
            .frame(maxWidth: maxWidth, minHeight: minHeight)
            .background(backgroundColor)
            .clipShape(SwiftUI.RoundedRectangle(cornerRadius: theme.radiusPoint(forKey: "--radius-container", fallback: 12)))
            .overlay(alignment: .top) {
                if dividers.contains(.top) {
                    dividerLine(axis: .horizontal)
                }
            }
            .overlay(alignment: .bottom) {
                if dividers.contains(.bottom) {
                    dividerLine(axis: .horizontal)
                }
            }
            .overlay(alignment: .leading) {
                if dividers.contains(.start) {
                    dividerLine(axis: .vertical)
                }
            }
            .overlay(alignment: .trailing) {
                if dividers.contains(.end) {
                    dividerLine(axis: .vertical)
                }
            }
    }

    private var backgroundColor: SwiftUI.Color {
        switch variant {
        case .section:
            theme.color(forKey: "--color-background-surface", fallback: SwiftUI.Color.clear)
        case .transparent:
            SwiftUI.Color.clear
        case .muted:
            theme.color(forKey: "--color-background-muted", fallback: SwiftUI.Color.clear)
        }
    }

    private var borderColor: SwiftUI.Color {
        theme.color(forKey: "--color-border", fallback: SwiftUI.Color.gray.opacity(0.25))
    }

    @SwiftUI.ViewBuilder
    private func dividerLine(axis: SwiftUI.Axis) -> some SwiftUI.View {
        switch axis {
        case .horizontal:
            SwiftUI.Rectangle()
                .fill(borderColor)
                .frame(height: theme.spacingPoint(forKey: "--border-width", fallback: 1))
        case .vertical:
            SwiftUI.Rectangle()
                .fill(borderColor)
                .frame(width: theme.spacingPoint(forKey: "--border-width", fallback: 1))
        }
    }
}

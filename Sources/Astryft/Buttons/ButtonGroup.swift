import SwiftUI


public enum ButtonGroupOrientation: String, CaseIterable, Equatable, Sendable {
    case horizontal
    case vertical
}

public struct ButtonGroup<Content: SwiftUI.View>: SwiftUI.View {
    public let label: String
    public let orientation: ButtonGroupOrientation
    public let size: AstryftControlSize
    public let isDisabled: Bool

    private let content: Content

    public init(
        _ label: String,
        orientation: ButtonGroupOrientation = .horizontal,
        size: AstryftControlSize = .medium,
        isDisabled: Bool = false,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.label = label
        self.orientation = orientation
        self.size = size
        self.isDisabled = isDisabled
        self.content = content()
    }

    public var body: some SwiftUI.View {
        groupedContent
            .padding(.horizontal, 0)
            .padding(.vertical, 0)
            .background(theme.astryftColor("--color-background-surface", fallback: .clear))
            .overlay(
                SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-element", fallback: 10))
                    .stroke(theme.astryftColor("--color-border", fallback: .secondary), lineWidth: theme.astryftSize("--border-width", fallback: 1))
            )
            .clipShape(SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-element", fallback: 10)))
            .controlSize(size.swiftUIControlSize)
            .disabled(isDisabled)
            .accessibilityElement(children: .contain)
            .accessibilityLabel(label)
    }

    @SwiftUI.Environment(\.astryftTheme) private var theme

    @SwiftUI.ViewBuilder
    private var groupedContent: some SwiftUI.View {
        switch orientation {
        case .horizontal:
            SwiftUI.HStack(spacing: theme.astryftSpacing("--spacing-0", fallback: 0)) {
                content
            }
        case .vertical:
            SwiftUI.VStack(spacing: theme.astryftSpacing("--spacing-0", fallback: 0)) {
                content
            }
        }
    }
}


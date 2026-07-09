import SwiftUI

public enum DividerOrientation: String, CaseIterable, Equatable, Hashable, Sendable {
    case horizontal
    case vertical
}

public enum DividerVariant: String, CaseIterable, Equatable, Hashable, Sendable {
    case subtle
    case strong
}

public struct Divider<Label: SwiftUI.View>: SwiftUI.View {
    public let orientation: DividerOrientation
    public let variant: DividerVariant
    public let isFullBleed: Bool

    private let label: Label?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        orientation: DividerOrientation = .horizontal,
        variant: DividerVariant = .subtle,
        isFullBleed: Bool = false,
        @SwiftUI.ViewBuilder label: () -> Label
    ) {
        self.orientation = orientation
        self.variant = variant
        self.isFullBleed = isFullBleed
        self.label = label()
    }

    fileprivate init(
        orientation: DividerOrientation = .horizontal,
        variant: DividerVariant = .subtle,
        isFullBleed: Bool = false,
        label: Label?
    ) {
        self.orientation = orientation
        self.variant = variant
        self.isFullBleed = isFullBleed
        self.label = label
    }

    public var body: some SwiftUI.View {
        switch orientation {
        case .horizontal:
            horizontalBody
        case .vertical:
            verticalBody
        }
    }

    private var horizontalBody: some SwiftUI.View {
        SwiftUI.HStack(spacing: 0) {
            line
            if let label {
                label
                    .font(.caption)
                    .foregroundStyle(textColor)
                    .padding(.horizontal, theme.spacing(.three, fallback: 12))
                line
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.horizontal, isFullBleed ? -theme.spacing(.four, fallback: 16) : 0)
        .accessibilityElement(children: label == nil ? .ignore : .contain)
        .accessibilityAddTraits(.isStaticText)
    }

    private var verticalBody: some SwiftUI.View {
        SwiftUI.VStack(spacing: 0) {
            line
            if let label {
                label
                    .font(.caption)
                    .foregroundStyle(textColor)
                    .padding(.vertical, theme.spacing(.three, fallback: 12))
                line
            }
        }
        .frame(maxHeight: .infinity)
        .padding(.vertical, isFullBleed ? -theme.spacing(.four, fallback: 16) : 0)
        .accessibilityElement(children: label == nil ? .ignore : .contain)
        .accessibilityAddTraits(.isStaticText)
    }

    private var line: some SwiftUI.View {
        SwiftUI.Rectangle()
            .fill(lineColor)
            .frame(
                width: orientation == .vertical ? theme.spacingPoint(forKey: "--border-width", fallback: 1) : nil,
                height: orientation == .horizontal ? theme.spacingPoint(forKey: "--border-width", fallback: 1) : nil
            )
            .frame(
                maxWidth: orientation == .horizontal ? .infinity : nil,
                maxHeight: orientation == .vertical ? .infinity : nil
            )
    }

    private var lineColor: SwiftUI.Color {
        switch variant {
        case .subtle:
            theme.color(forKey: "--color-border", fallback: SwiftUI.Color.gray.opacity(0.25))
        case .strong:
            theme.color(forKey: "--color-border-emphasized", fallback: SwiftUI.Color.gray.opacity(0.45))
        }
    }

    private var textColor: SwiftUI.Color {
        theme.color(forKey: "--color-text-secondary", fallback: SwiftUI.Color.secondary)
    }
}

public extension Divider where Label == SwiftUI.EmptyView {
    init(
        orientation: DividerOrientation = .horizontal,
        variant: DividerVariant = .subtle,
        isFullBleed: Bool = false
    ) {
        self.init(
            orientation: orientation,
            variant: variant,
            isFullBleed: isFullBleed,
            label: nil
        )
    }
}

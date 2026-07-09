import SwiftUI

public enum CenterAxis: String, CaseIterable, Equatable, Sendable {
    case both
    case horizontal
    case vertical

    var centersHorizontally: Bool {
        self == .both || self == .horizontal
    }

    var centersVertically: Bool {
        self == .both || self == .vertical
    }

    var alignment: SwiftUI.Alignment {
        switch self {
        case .both:
            return .center
        case .horizontal:
            return .center
        case .vertical:
            return .center
        }
    }
}

public struct Center<Content: SwiftUI.View>: SwiftUI.View {
    public static var defaultAxis: CenterAxis { .both }

    public let axis: CenterAxis
    public let isInline: Bool
    public let width: CGFloat?
    public let height: CGFloat?
    public let minWidth: CGFloat?
    public let maxWidth: CGFloat?
    public let minHeight: CGFloat?
    public let maxHeight: CGFloat?
    private let content: Content

    public init(
        axis: CenterAxis = Self.defaultAxis,
        isInline: Bool = false,
        width: CGFloat? = nil,
        height: CGFloat? = nil,
        minWidth: CGFloat? = nil,
        maxWidth: CGFloat? = nil,
        minHeight: CGFloat? = nil,
        maxHeight: CGFloat? = nil,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.axis = axis
        self.isInline = isInline
        self.width = width
        self.height = height
        self.minWidth = minWidth
        self.maxWidth = maxWidth
        self.minHeight = minHeight
        self.maxHeight = maxHeight
        self.content = content()
    }

    public var body: some SwiftUI.View {
        centeredContent
    }

    @SwiftUI.ViewBuilder
    private var centeredContent: some SwiftUI.View {
        let horizontalMax: CGFloat? = maxWidth ?? (axis.centersHorizontally && !isInline ? .infinity : nil)
        let verticalMax: CGFloat? = maxHeight ?? (axis.centersVertically && !isInline ? .infinity : nil)

        let framedContent = content
            .frame(
                minWidth: minWidth,
                maxWidth: horizontalMax,
                minHeight: minHeight,
                maxHeight: verticalMax,
                alignment: axis.alignment
            )
            .frame(width: width, height: height, alignment: axis.alignment)

        if isInline {
            framedContent.fixedSize()
        } else {
            framedContent
        }
    }
}

import SwiftUI

public enum AstryftHorizontalAlignment: String, CaseIterable, Equatable, Sendable {
    case leading
    case center
    case trailing

    var stackAlignment: SwiftUI.HorizontalAlignment {
        switch self {
        case .leading:
            return .leading
        case .center:
            return .center
        case .trailing:
            return .trailing
        }
    }

    var frameAlignment: SwiftUI.Alignment {
        switch self {
        case .leading:
            return .leading
        case .center:
            return .center
        case .trailing:
            return .trailing
        }
    }
}

public enum AstryftVerticalAlignment: String, CaseIterable, Equatable, Sendable {
    case top
    case center
    case bottom
    case firstTextBaseline
    case lastTextBaseline

    var stackAlignment: SwiftUI.VerticalAlignment {
        switch self {
        case .top:
            return .top
        case .center:
            return .center
        case .bottom:
            return .bottom
        case .firstTextBaseline:
            return .firstTextBaseline
        case .lastTextBaseline:
            return .lastTextBaseline
        }
    }

    var frameAlignment: SwiftUI.Alignment {
        switch self {
        case .top, .firstTextBaseline:
            return .top
        case .center:
            return .center
        case .bottom, .lastTextBaseline:
            return .bottom
        }
    }
}

public struct VStack<Content: SwiftUI.View>: SwiftUI.View {
    public static var defaultGap: AstryftSpacing { .three }

    public let gap: AstryftSpacing
    public let padding: AstryftSpacing?
    public let horizontalAlignment: AstryftHorizontalAlignment
    private let content: Content

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        gap: AstryftSpacing = Self.defaultGap,
        padding: AstryftSpacing? = nil,
        horizontalAlignment: AstryftHorizontalAlignment = .leading,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.gap = gap
        self.padding = padding
        self.horizontalAlignment = horizontalAlignment
        self.content = content()
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: horizontalAlignment.stackAlignment, spacing: theme.spacing(gap)) {
            content
        }
        .padding(theme.spacing(padding ?? .zero))
    }
}

import SwiftUI

public struct HStack<Content: SwiftUI.View>: SwiftUI.View {
    public static var defaultGap: AstryftSpacing { .three }

    public let gap: AstryftSpacing
    public let padding: AstryftSpacing?
    public let horizontalAlignment: AstryftHorizontalAlignment
    public let verticalAlignment: AstryftVerticalAlignment
    private let content: Content

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        gap: AstryftSpacing = Self.defaultGap,
        padding: AstryftSpacing? = nil,
        horizontalAlignment: AstryftHorizontalAlignment = .leading,
        verticalAlignment: AstryftVerticalAlignment = .center,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.gap = gap
        self.padding = padding
        self.horizontalAlignment = horizontalAlignment
        self.verticalAlignment = verticalAlignment
        self.content = content()
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(alignment: verticalAlignment.stackAlignment, spacing: theme.spacing(gap)) {
            content
        }
        .frame(maxWidth: .infinity, alignment: combinedFrameAlignment)
        .padding(theme.spacing(padding ?? .zero))
    }

    private var combinedFrameAlignment: SwiftUI.Alignment {
        switch (horizontalAlignment, verticalAlignment) {
        case (.leading, .top), (.leading, .firstTextBaseline):
            return .topLeading
        case (.center, .top), (.center, .firstTextBaseline):
            return .top
        case (.trailing, .top), (.trailing, .firstTextBaseline):
            return .topTrailing
        case (.leading, .center):
            return .leading
        case (.center, .center):
            return .center
        case (.trailing, .center):
            return .trailing
        case (.leading, .bottom), (.leading, .lastTextBaseline):
            return .bottomLeading
        case (.center, .bottom), (.center, .lastTextBaseline):
            return .bottom
        case (.trailing, .bottom), (.trailing, .lastTextBaseline):
            return .bottomTrailing
        }
    }
}

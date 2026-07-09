import SwiftUI

public struct Grid<Content: SwiftUI.View>: SwiftUI.View {
    public static var defaultColumns: Int { 2 }
    public static var defaultGap: AstryftSpacing { .three }

    public let columns: Int
    public let gap: AstryftSpacing
    public let alignment: AstryftHorizontalAlignment
    private let content: Content

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        columns: Int = Self.defaultColumns,
        gap: AstryftSpacing = Self.defaultGap,
        alignment: AstryftHorizontalAlignment = .leading,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.columns = Swift.max(1, columns)
        self.gap = gap
        self.alignment = alignment
        self.content = content()
    }

    public var body: some SwiftUI.View {
        let resolvedGap = theme.spacing(gap)

        SwiftUI.LazyVGrid(
            columns: gridItems(spacing: resolvedGap),
            alignment: alignment.stackAlignment,
            spacing: resolvedGap
        ) {
            content
        }
    }

    private func gridItems(spacing: CGFloat) -> [SwiftUI.GridItem] {
        Array(
            repeating: SwiftUI.GridItem(.flexible(), spacing: spacing, alignment: alignment.frameAlignment),
            count: columns
        )
    }
}

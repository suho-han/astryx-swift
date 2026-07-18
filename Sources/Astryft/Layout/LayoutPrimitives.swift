import SwiftUI

public struct GridSpan<Content: SwiftUI.View>: SwiftUI.View {
    public let columns: Int
    public let content: Content

    public init(columns: Int = 1, @SwiftUI.ViewBuilder content: () -> Content) {
        self.columns = max(1, columns)
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content.gridCellColumns(columns)
    }
}

public struct StackItem<Content: SwiftUI.View>: SwiftUI.View {
    public let grow: Bool
    public let shrink: Bool
    public let basis: CGFloat?
    public let content: Content

    public init(grow: Bool = false, shrink: Bool = true, basis: CGFloat? = nil, @SwiftUI.ViewBuilder content: () -> Content) {
        self.grow = grow
        self.shrink = shrink
        self.basis = basis
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content
            .frame(minWidth: shrink ? nil : basis, idealWidth: basis, maxWidth: grow ? .infinity : nil)
    }
}

public struct Layout<Header: SwiftUI.View, Content: SwiftUI.View, Footer: SwiftUI.View, Panel: SwiftUI.View>: SwiftUI.View {
    public let spacing: AstryftSpacing
    public let header: Header?
    public let content: Content
    public let footer: Footer?
    public let panel: Panel?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        spacing: AstryftSpacing = .four,
        @SwiftUI.ViewBuilder header: () -> Header?,
        @SwiftUI.ViewBuilder content: () -> Content,
        @SwiftUI.ViewBuilder footer: () -> Footer?,
        @SwiftUI.ViewBuilder panel: () -> Panel?
    ) {
        self.spacing = spacing
        self.header = header()
        self.content = content()
        self.footer = footer()
        self.panel = panel()
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .stretchFallback, spacing: theme.spacing(spacing, fallback: 16)) {
            if let header {
                header
            }
            SwiftUI.HStack(alignment: .top, spacing: theme.spacing(spacing, fallback: 16)) {
                content.frame(maxWidth: .infinity, alignment: .leading)
                if let panel {
                    panel
                }
            }
            if let footer {
                footer
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

public extension Layout where Header == SwiftUI.EmptyView, Footer == SwiftUI.EmptyView, Panel == SwiftUI.EmptyView {
    init(spacing: AstryftSpacing = .four, @SwiftUI.ViewBuilder content: () -> Content) {
        self.spacing = spacing
        self.header = nil
        self.content = content()
        self.footer = nil
        self.panel = nil
    }
}

public struct LayoutHeader<Content: SwiftUI.View>: SwiftUI.View {
    public let content: Content

    public init(@SwiftUI.ViewBuilder content: () -> Content) {
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content.frame(maxWidth: .infinity, alignment: .leading)
    }
}

public struct LayoutContent<Content: SwiftUI.View>: SwiftUI.View {
    public let content: Content

    public init(@SwiftUI.ViewBuilder content: () -> Content) {
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content.frame(maxWidth: .infinity, alignment: .leading)
    }
}

public struct LayoutPanel<Content: SwiftUI.View>: SwiftUI.View {
    public let width: CGFloat?
    public let content: Content

    public init(width: CGFloat? = 280, @SwiftUI.ViewBuilder content: () -> Content) {
        self.width = width
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content.frame(width: width, alignment: .topLeading)
    }
}

public struct LayoutFooter<Content: SwiftUI.View>: SwiftUI.View {
    public let content: Content

    public init(@SwiftUI.ViewBuilder content: () -> Content) {
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content.frame(maxWidth: .infinity, alignment: .leading)
    }
}

private extension SwiftUI.HorizontalAlignment {
    static let stretchFallback = SwiftUI.HorizontalAlignment.leading
}

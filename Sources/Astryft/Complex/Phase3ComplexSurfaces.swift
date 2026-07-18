import SwiftUI

public struct AppShell<Navigation: SwiftUI.View, Content: SwiftUI.View, Sidebar: SwiftUI.View>: SwiftUI.View {
    public let navigation: Navigation?
    public let content: Content
    public let sidebar: Sidebar?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        @SwiftUI.ViewBuilder navigation: () -> Navigation?,
        @SwiftUI.ViewBuilder content: () -> Content,
        @SwiftUI.ViewBuilder sidebar: () -> Sidebar?
    ) {
        self.navigation = navigation()
        self.content = content()
        self.sidebar = sidebar()
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(spacing: 0) {
            if let navigation { navigation }
            SwiftUI.HStack(alignment: .top, spacing: theme.spacing(.four, fallback: 16)) {
                if let sidebar { sidebar }
                content.frame(maxWidth: .infinity, alignment: .topLeading)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }
}

public extension AppShell where Navigation == SwiftUI.EmptyView, Sidebar == SwiftUI.EmptyView {
    init(@SwiftUI.ViewBuilder content: () -> Content) {
        self.navigation = nil
        self.content = content()
        self.sidebar = nil
    }
}

public final class AppShellMobileState: ObservableObject {
    @Published public var isMobileOpen: Bool

    public init(isMobileOpen: Bool = false) {
        self.isMobileOpen = isMobileOpen
    }

    public func toggle() { isMobileOpen.toggle() }
}

public func useAppShellMobile(isMobileOpen: Bool = false) -> AppShellMobileState {
    AppShellMobileState(isMobileOpen: isMobileOpen)
}

public struct Carousel<Content: SwiftUI.View>: SwiftUI.View {
    public let itemCount: Int
    public let selectedIndex: Int
    public let content: (Int) -> Content

    public init(itemCount: Int, selectedIndex: Int = 0, @SwiftUI.ViewBuilder content: @escaping (Int) -> Content) {
        self.itemCount = max(0, itemCount)
        self.selectedIndex = min(max(selectedIndex, 0), max(0, itemCount - 1))
        self.content = content
    }

    public var body: some SwiftUI.View {
        if itemCount > 0 {
            content(selectedIndex)
        }
    }
}

public struct CommandPaletteItem: Equatable, Hashable, Sendable {
    public let id: String
    public let title: String
    public let shortcut: String?
    public let isDisabled: Bool

    public init(id: String, title: String, shortcut: String? = nil, isDisabled: Bool = false) {
        self.id = id
        self.title = title
        self.shortcut = shortcut
        self.isDisabled = isDisabled
    }
}

public struct CommandPaletteGroup: Equatable, Hashable, Sendable {
    public let title: String
    public let items: [CommandPaletteItem]

    public init(title: String, items: [CommandPaletteItem]) {
        self.title = title
        self.items = items
    }
}

public struct CommandPaletteInput: SwiftUI.View {
    public let query: String
    public let placeholder: String

    public init(query: String = "", placeholder: String = "Search commands") {
        self.query = query
        self.placeholder = placeholder
    }

    public var body: some SwiftUI.View {
        TextInput(label: placeholder, value: .constant(query), isLabelHidden: true, placeholder: placeholder)
    }
}

public struct CommandPaletteEmpty: SwiftUI.View {
    public let message: String

    public init(_ message: String = "No results") {
        self.message = message
    }

    public var body: some SwiftUI.View {
        EmptyState(title: message)
    }
}

public struct CommandPaletteList: SwiftUI.View {
    public let groups: [CommandPaletteGroup]

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(groups: [CommandPaletteGroup]) {
        self.groups = groups
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.three, fallback: 12)) {
            ForEach(groups, id: \.self) { group in
                SwiftUI.Text(group.title).font(.caption.weight(.semibold))
                ForEach(group.items, id: \.self) { item in
                    CommandPaletteItemView(item: item)
                }
            }
        }
    }
}

public struct CommandPaletteItemView: SwiftUI.View {
    public let item: CommandPaletteItem

    public init(item: CommandPaletteItem) {
        self.item = item
    }

    public var body: some SwiftUI.View {
        Item(title: item.title, description: item.shortcut)
            .opacity(item.isDisabled ? 0.5 : 1)
    }
}

public typealias CommandPaletteFooter = Toolbar

public struct CommandPalette: SwiftUI.View {
    public let query: String
    public let groups: [CommandPaletteGroup]
    public let isPresented: Bool

    public init(query: String = "", groups: [CommandPaletteGroup], isPresented: Bool = true) {
        self.query = query
        self.groups = groups
        self.isPresented = isPresented
    }

    public var body: some SwiftUI.View {
        if isPresented {
            Card {
                SwiftUI.VStack(alignment: .leading) {
                    CommandPaletteInput(query: query)
                    if groups.flatMap(\.items).isEmpty {
                        CommandPaletteEmpty()
                    } else {
                        CommandPaletteList(groups: groups)
                    }
                }
            }
        }
    }
}

public typealias ContextMenuItem = DropdownMenuItem

public struct ContextMenu: SwiftUI.View {
    public let items: [ContextMenuItem]
    public let selectedID: String?

    public init(items: [ContextMenuItem], selectedID: String? = nil) {
        self.items = items
        self.selectedID = selectedID
    }

    public var body: some SwiftUI.View {
        DropdownMenu(label: "Context", items: items, selectedID: selectedID)
    }
}

public struct FormLayout<Content: SwiftUI.View>: SwiftUI.View {
    public let columns: Int
    public let content: Content

    public init(columns: Int = 1, @SwiftUI.ViewBuilder content: () -> Content) {
        self.columns = max(1, columns)
        self.content = content()
    }

    public var body: some SwiftUI.View {
        Grid(columns: columns) { content }
    }
}

public struct PowerSearch: SwiftUI.View {
    public let query: String
    public let filters: [String]

    public init(query: String = "", filters: [String] = []) {
        self.query = query
        self.filters = filters
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading) {
            TextInput(label: "Search", value: .constant(query), placeholder: "Search")
            OverflowList(items: filters)
        }
    }
}

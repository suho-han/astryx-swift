import SwiftUI

public struct MobileNavToggle: SwiftUI.View {
    public let isOpen: Bool
    public let label: String

    public init(isOpen: Bool = false, label: String = "Menu") {
        self.isOpen = isOpen
        self.label = label
    }

    public var body: some SwiftUI.View {
        IconButton(label: label, systemImage: isOpen ? "xmark" : "line.3.horizontal") {}
    }
}

public struct MobileNav<Content: SwiftUI.View>: SwiftUI.View {
    public let isOpen: Bool
    public let content: Content

    public init(isOpen: Bool = false, @SwiftUI.ViewBuilder content: () -> Content) {
        self.isOpen = isOpen
        self.content = content()
    }

    public var body: some SwiftUI.View {
        if isOpen {
            Card { content }
        }
    }
}

public struct NavIcon: SwiftUI.View {
    public let systemName: String
    public let accessibilityLabel: String

    public init(systemName: String, accessibilityLabel: String) {
        self.systemName = systemName
        self.accessibilityLabel = accessibilityLabel
    }

    public var body: some SwiftUI.View {
        SwiftUI.Image(systemName: systemName).accessibilityLabel(accessibilityLabel)
    }
}

public struct NavHeadingMenu: SwiftUI.View {
    public let title: String
    public let items: [DropdownMenuItem]

    public init(title: String, items: [DropdownMenuItem]) {
        self.title = title
        self.items = items
    }

    public var body: some SwiftUI.View {
        DropdownMenu(label: title, items: items)
    }
}

public struct SideNavItem: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String
    public let isSelected: Bool

    public init(id: String, label: String, isSelected: Bool = false) {
        self.id = id
        self.label = label
        self.isSelected = isSelected
    }
}

public struct SideNavSection: Equatable, Hashable, Sendable {
    public let title: String
    public let items: [SideNavItem]

    public init(title: String, items: [SideNavItem]) {
        self.title = title
        self.items = items
    }
}

public struct SideNavHeading: SwiftUI.View {
    public let title: String

    public init(_ title: String) {
        self.title = title
    }

    public var body: some SwiftUI.View {
        SwiftUI.Text(title).font(.headline)
    }
}

public struct SideNavCollapseButton: SwiftUI.View {
    public let isCollapsed: Bool

    public init(isCollapsed: Bool = false) {
        self.isCollapsed = isCollapsed
    }

    public var body: some SwiftUI.View {
        IconButton(label: isCollapsed ? "Expand navigation" : "Collapse navigation", systemImage: isCollapsed ? "sidebar.left" : "sidebar.leading") {}
    }
}

public struct SideNav: SwiftUI.View {
    public let sections: [SideNavSection]
    public let isCollapsed: Bool

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(sections: [SideNavSection], isCollapsed: Bool = false) {
        self.sections = sections
        self.isCollapsed = isCollapsed
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.three, fallback: 12)) {
            ForEach(sections, id: \.self) { section in
                SideNavHeading(section.title)
                ForEach(section.items, id: \.self) { item in
                    SwiftUI.Text(isCollapsed ? String(item.label.prefix(1)) : item.label)
                        .font(.caption.weight(item.isSelected ? .semibold : .regular))
                }
            }
        }
    }
}

public struct TopNavItem: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String
    public let isSelected: Bool

    public init(id: String, label: String, isSelected: Bool = false) {
        self.id = id
        self.label = label
        self.isSelected = isSelected
    }
}

public struct TopNavHeading: SwiftUI.View {
    public let title: String

    public init(_ title: String) {
        self.title = title
    }

    public var body: some SwiftUI.View {
        SwiftUI.Text(title).font(.headline)
    }
}

public struct TopNavMenu: SwiftUI.View {
    public let label: String
    public let items: [DropdownMenuItem]

    public init(label: String, items: [DropdownMenuItem]) {
        self.label = label
        self.items = items
    }

    public var body: some SwiftUI.View {
        DropdownMenu(label: label, items: items)
    }
}

public struct TopNavMegaMenuItem: Equatable, Hashable, Sendable {
    public let id: String
    public let title: String
    public let description: String?

    public init(id: String, title: String, description: String? = nil) {
        self.id = id
        self.title = title
        self.description = description
    }
}

public struct TopNavMegaMenuFeaturedCard: SwiftUI.View {
    public let title: String
    public let description: String?

    public init(title: String, description: String? = nil) {
        self.title = title
        self.description = description
    }

    public var body: some SwiftUI.View {
        Card {
            Item(title: title, description: description)
        }
    }
}

public struct TopNavMegaMenu: SwiftUI.View {
    public let items: [TopNavMegaMenuItem]

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(items: [TopNavMegaMenuItem]) {
        self.items = items
    }

    public var body: some SwiftUI.View {
        Card {
            SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.two, fallback: 8)) {
                ForEach(items, id: \.self) { item in
                    Item(title: item.title, description: item.description)
                }
            }
        }
    }
}

public struct TopNav: SwiftUI.View {
    public let title: String
    public let items: [TopNavItem]

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(title: String, items: [TopNavItem]) {
        self.title = title
        self.items = items
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.three, fallback: 12)) {
            TopNavHeading(title)
            ForEach(items, id: \.self) { item in
                SwiftUI.Text(item.label).font(.caption.weight(item.isSelected ? .semibold : .regular))
            }
        }
    }
}

public struct Tab: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String

    public init(id: String, label: String) {
        self.id = id
        self.label = label
    }
}

public struct TabMenu: SwiftUI.View {
    public let tabs: [Tab]
    public let selectedID: String?

    public init(tabs: [Tab], selectedID: String? = nil) {
        self.tabs = tabs
        self.selectedID = selectedID
    }

    public var body: some SwiftUI.View {
        TabList(tabs: tabs.map { TabItem(id: $0.id, label: $0.label) }, selectedID: selectedID)
    }
}

public struct ToolbarItemModel: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String

    public init(id: String, label: String) {
        self.id = id
        self.label = label
    }
}

public struct Toolbar: SwiftUI.View {
    public let items: [ToolbarItemModel]

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(items: [ToolbarItemModel]) {
        self.items = items
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 4)) {
            ForEach(items, id: \.self) { item in
                Button(label: item.label, variant: .ghost) {}
            }
        }
    }
}

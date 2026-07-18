import SwiftUI

public struct BreadcrumbItem: Equatable, Hashable, Sendable {
    public let label: String
    public let href: String?

    public init(label: String, href: String? = nil) {
        self.label = label
        self.href = href
    }
}

public struct Breadcrumbs: SwiftUI.View {
    public let items: [BreadcrumbItem]

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(items: [BreadcrumbItem]) {
        self.items = items
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 4)) {
            ForEach(Array(items.enumerated()), id: \.element) { index, item in
                SwiftUI.Text(item.label)
                    .font(.caption)
                    .foregroundStyle(index == items.indices.last ? theme.astryftColor("--color-text-primary", fallback: .primary) : theme.astryftColor("--color-text-secondary", fallback: .secondary))
                if index != items.indices.last {
                    SwiftUI.Text("/")
                        .font(.caption)
                        .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                }
            }
        }
    }
}

public struct Pagination: SwiftUI.View {
    public let page: Int
    public let pageCount: Int
    public let previousLabel: String
    public let nextLabel: String

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(page: Int, pageCount: Int, previousLabel: String = "Previous", nextLabel: String = "Next") {
        self.page = min(max(page, 1), max(pageCount, 1))
        self.pageCount = max(pageCount, 1)
        self.previousLabel = previousLabel
        self.nextLabel = nextLabel
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 8)) {
            pageButton("‹", isActive: false)
            ForEach(pageItems, id: \.self) { item in
                if item == "…" {
                    SwiftUI.Text(item)
                        .font(bodyFont(weight: .regular))
                        .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                        .frame(width: 40, height: 40)
                } else {
                    pageButton(item, isActive: item == "\(page)")
                }
            }
            pageButton("›", isActive: false)
        }
    }

    private var pageItems: [String] {
        guard pageCount > 5 else {
            return (1...pageCount).map(String.init)
        }
        if page <= 4 {
            return ["1", "2", "3", "4", "5", "…", "\(pageCount)"]
        }
        if page >= pageCount - 3 {
            return ["1", "…"] + ((pageCount - 4)...pageCount).map(String.init)
        }
        return ["1", "…", "\(page - 1)", "\(page)", "\(page + 1)", "…", "\(pageCount)"]
    }

    private func pageButton(_ label: String, isActive: Bool) -> some SwiftUI.View {
        SwiftUI.Text(label)
            .font(bodyFont(weight: isActive ? .semibold : .regular))
            .foregroundStyle(theme.astryftColor("--color-text-primary", fallback: .primary))
            .frame(width: 40, height: 40)
            .background(isActive ? theme.astryftColor("--color-neutral", fallback: .secondary.opacity(0.08)) : .clear)
            .clipShape(SwiftUI.Circle())
    }

    private func bodyFont(weight: SwiftUI.Font.Weight) -> SwiftUI.Font {
        theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: weight)
    }
}

public struct TabItem: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String

    public init(id: String, label: String) {
        self.id = id
        self.label = label
    }
}

public struct TabList: SwiftUI.View {
    public let tabs: [TabItem]
    public let selectedID: String?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(tabs: [TabItem], selectedID: String? = nil) {
        self.tabs = tabs
        self.selectedID = selectedID
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 4)) {
            ForEach(tabs, id: \.id) { tab in
                SwiftUI.Text(tab.label)
                    .font(.caption.weight(tab.id == selectedID ? .semibold : .regular))
                    .padding(.horizontal, theme.spacing(.two, fallback: 8))
                    .padding(.vertical, theme.spacing(.one, fallback: 4))
                    .background(tab.id == selectedID ? theme.astryftColor("--color-accent-muted", fallback: .clear) : .clear)
            }
        }
    }
}

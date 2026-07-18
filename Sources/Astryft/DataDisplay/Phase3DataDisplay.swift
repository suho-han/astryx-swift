import SwiftUI

public struct Collapsible<Content: SwiftUI.View>: SwiftUI.View {
    public let title: String
    public let defaultIsExpanded: Bool

    private let content: Content
    @SwiftUI.State private var isExpanded: Bool
    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(title: String, defaultIsExpanded: Bool = false, @SwiftUI.ViewBuilder content: () -> Content) {
        self.title = title
        self.defaultIsExpanded = defaultIsExpanded
        self.content = content()
        self._isExpanded = SwiftUI.State(initialValue: defaultIsExpanded)
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: 0) {
            SwiftUI.Button(action: { isExpanded.toggle() }) {
                SwiftUI.HStack {
                    SwiftUI.Text(title)
                        .font(theme.astryftBodyFont(size: theme.astryftSize("--text-large-size", fallback: 20), weight: .semibold))
                        .foregroundStyle(theme.astryftColor("--color-text-primary", fallback: .primary))
                    SwiftUI.Spacer()
                    Icon(icon: "chevronDown", size: .md, color: .secondary)
                        .rotationEffect(.degrees(isExpanded ? 180 : 0))
                }
                .frame(maxWidth: .infinity, minHeight: theme.spacing(.five, fallback: 30), alignment: .center)
            }
            .buttonStyle(.plain)

            if isExpanded {
                content
                    .font(theme.astryftBodyFont(size: theme.astryftSize("--font-size-base", fallback: 16), weight: .regular))
                    .padding(.top, theme.spacing(.one, fallback: 6))
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

public struct TableColumn: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String

    public init(id: String, label: String) {
        self.id = id
        self.label = label
    }
}

public struct TableRow: Equatable, Hashable, Sendable {
    public let id: String
    public let cells: [String: String]

    public init(id: String, cells: [String: String]) {
        self.id = id
        self.cells = cells
    }
}

public struct Table: SwiftUI.View {
    public let columns: [TableColumn]
    public let rows: [TableRow]

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(columns: [TableColumn], rows: [TableRow]) {
        self.columns = columns
        self.rows = rows
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: 0) {
            row(values: columns.map(\.label), isHeader: true)
            ForEach(rows, id: \.id) { tableRow in
                row(values: columns.map { tableRow.cells[$0.id] ?? "" }, isHeader: false)
            }
        }
    }

    private func row(values: [String], isHeader: Bool) -> some SwiftUI.View {
        SwiftUI.HStack(spacing: 0) {
            ForEach(Array(values.enumerated()), id: \.offset) { index, value in
                SwiftUI.Text(value)
                    .font(theme.astryftBodyFont(size: 12, weight: isHeader ? .semibold : .regular))
                    .lineLimit(1)
                    .frame(width: columnWidth(for: index), alignment: .leading)
                    .padding(8)
                    .background(isHeader ? theme.astryftColor("--color-background-muted", fallback: .clear) : .clear)
                    .overlay(
                        SwiftUI.Rectangle()
                            .stroke(theme.astryftColor("--color-border", fallback: .secondary.opacity(0.25)), lineWidth: theme.astryftBorderWidth())
                    )
            }
        }
    }

    private func columnWidth(for index: Int) -> CGFloat {
        guard columns.indices.contains(index) else { return 48 }
        let column = columns[index]
        let values = [column.label] + rows.map { $0.cells[column.id] ?? "" }
        let maxCharacters = values.map(\.count).max() ?? column.label.count
        let minimumWidth: CGFloat = switch index {
        case 0: 44
        case 1: 42
        default: 32
        }
        return max(CGFloat(maxCharacters) * 6.2, minimumWidth)
    }
}

public struct ListItem: Equatable, Hashable, Sendable {
    public let id: String
    public let title: String
    public let description: String?

    public init(id: String, title: String, description: String? = nil) {
        self.id = id
        self.title = title
        self.description = description
    }
}

public struct List: SwiftUI.View {
    public let items: [ListItem]

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(items: [ListItem]) {
        self.items = items
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.two, fallback: 8)) {
            ForEach(items, id: \.id) { item in
                SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.half, fallback: 2)) {
                    SwiftUI.Text(item.title).font(.subheadline.weight(.semibold))
                    if let description = item.description {
                        SwiftUI.Text(description).font(.caption)
                    }
                }
            }
        }
    }
}

import SwiftUI

public struct AvatarGroup: SwiftUI.View {
    public let names: [String]
    public let maxVisible: Int
    public let size: AvatarSize

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(names: [String], maxVisible: Int = 4, size: AvatarSize = .small) {
        self.names = names
        self.maxVisible = max(1, maxVisible)
        self.size = size
    }

    public var visibleNames: [String] {
        Array(names.prefix(maxVisible))
    }

    public var overflowCount: Int {
        max(0, names.count - visibleNames.count)
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: -size.length * 0.24) {
            ForEach(visibleNames, id: \.self) { name in
                Avatar(name: name, size: size)
                    .overlay(SwiftUI.Circle().stroke(theme.astryftColor("--color-background-body", fallback: .white), lineWidth: theme.astryftBorderWidth(fallback: 2)))
            }
            if overflowCount > 0 {
                AvatarGroupOverflow(count: overflowCount, size: size)
            }
        }
        .accessibilityLabel(accessibilityLabel)
    }

    private var accessibilityLabel: String {
        overflowCount > 0 ? "\(visibleNames.joined(separator: ", ")) and \(overflowCount) more" : visibleNames.joined(separator: ", ")
    }
}

public struct AvatarGroupOverflow: SwiftUI.View {
    public let count: Int
    public let size: AvatarSize

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(count: Int, size: AvatarSize = .small) {
        self.count = max(0, count)
        self.size = size
    }

    public var label: String {
        "+\(count)"
    }

    public var body: some SwiftUI.View {
        SwiftUI.Text(label)
            .font(.system(size: max(10, size.length * 0.32), weight: .semibold))
            .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
            .frame(width: size.length, height: size.length)
            .background(theme.astryftColor("--color-background-muted", fallback: .secondary.opacity(0.16)))
            .clipShape(SwiftUI.Circle())
            .overlay(SwiftUI.Circle().stroke(theme.astryftColor("--color-background-body", fallback: .white), lineWidth: theme.astryftBorderWidth(fallback: 2)))
            .accessibilityLabel("\(count) more")
    }
}

public struct ToggleButtonGroup: SwiftUI.View {
    public let labels: [String]
    public let selectedLabels: Set<String>
    public let allowsMultipleSelection: Bool
    public let size: AstryftControlSize
    public let variant: ToggleButtonVariant

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        labels: [String],
        selectedLabels: Set<String> = [],
        allowsMultipleSelection: Bool = false,
        size: AstryftControlSize = .medium,
        variant: ToggleButtonVariant = .neutral
    ) {
        self.labels = labels
        self.selectedLabels = selectedLabels
        self.allowsMultipleSelection = allowsMultipleSelection
        self.size = size
        self.variant = variant
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 4)) {
            ForEach(labels, id: \.self) { label in
                ToggleButton(label, isPressed: selectedLabels.contains(label), variant: variant, size: size)
            }
        }
        .accessibilityElement(children: .contain)
    }
}

public struct ClickableCard<Content: SwiftUI.View>: SwiftUI.View {
    public let accessibilityLabel: String
    public let action: () -> Void
    public let content: Content

    public init(accessibilityLabel: String, action: @escaping () -> Void = {}, @SwiftUI.ViewBuilder content: () -> Content) {
        self.accessibilityLabel = accessibilityLabel
        self.action = action
        self.content = content()
    }

    public var body: some SwiftUI.View {
        SwiftUI.Button(action: action) {
            Card(content: { content })
        }
        .buttonStyle(.plain)
        .accessibilityLabel(accessibilityLabel)
    }
}

public struct SelectableCard<Content: SwiftUI.View>: SwiftUI.View {
    public let isSelected: Bool
    public let accessibilityLabel: String
    public let action: () -> Void
    public let content: Content

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(isSelected: Bool = false, accessibilityLabel: String, action: @escaping () -> Void = {}, @SwiftUI.ViewBuilder content: () -> Content) {
        self.isSelected = isSelected
        self.accessibilityLabel = accessibilityLabel
        self.action = action
        self.content = content()
    }

    public var body: some SwiftUI.View {
        SwiftUI.Button(action: action) {
            Card(content: { content })
                .overlay(
                    SwiftUI.RoundedRectangle(cornerRadius: theme.astryftCardRadius(fallback: 12), style: .circular)
                        .stroke(isSelected ? theme.astryftColor("--color-accent", fallback: .accentColor) : .clear, lineWidth: max(theme.astryftBorderWidth(fallback: 1), 2))
                )
        }
        .buttonStyle(.plain)
        .accessibilityLabel(accessibilityLabel)
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }
}

public final class CollapsibleState: ObservableObject {
    @Published public var isExpanded: Bool

    public init(isExpanded: Bool = false) {
        self.isExpanded = isExpanded
    }

    public func toggle() {
        isExpanded.toggle()
    }
}

public func useCollapsible(defaultIsExpanded: Bool = false) -> CollapsibleState {
    CollapsibleState(isExpanded: defaultIsExpanded)
}

public struct CollapsibleGroup<ItemContent: SwiftUI.View>: SwiftUI.View {
    public let titles: [String]
    public let allowMultipleExpanded: Bool
    public let defaultExpandedTitles: Set<String>
    public let itemContent: (String) -> ItemContent

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        titles: [String],
        allowMultipleExpanded: Bool = true,
        defaultExpandedTitles: Set<String> = [],
        @SwiftUI.ViewBuilder itemContent: @escaping (String) -> ItemContent
    ) {
        self.titles = titles
        self.allowMultipleExpanded = allowMultipleExpanded
        self.defaultExpandedTitles = defaultExpandedTitles
        self.itemContent = itemContent
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.three, fallback: 12)) {
            ForEach(titles, id: \.self) { title in
                Collapsible(title: title, defaultIsExpanded: defaultExpandedTitles.contains(title)) {
                    itemContent(title)
                }
            }
        }
    }
}

public struct Item<Accessory: SwiftUI.View>: SwiftUI.View {
    public let title: String
    public let description: String?
    public let accessory: Accessory?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(title: String, description: String? = nil, @SwiftUI.ViewBuilder accessory: () -> Accessory) {
        self.title = title
        self.description = description
        self.accessory = accessory()
    }

    fileprivate init(title: String, description: String?, accessory: Accessory?) {
        self.title = title
        self.description = description
        self.accessory = accessory
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(alignment: .center, spacing: theme.spacing(.three, fallback: 12)) {
            SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.half, fallback: 2)) {
                SwiftUI.Text(title)
                    .font(theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: .medium))
                    .foregroundStyle(theme.astryftColor("--color-text-primary", fallback: .primary))
                if let description {
                    SwiftUI.Text(description)
                        .font(theme.astryftBodyFont(size: theme.astryftSize("--text-supporting-size", fallback: 13), weight: .regular))
                        .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                }
            }
            if let accessory {
                SwiftUI.Spacer(minLength: theme.spacing(.two, fallback: 8))
                accessory
            }
        }
        .accessibilityElement(children: .combine)
    }
}

public extension Item where Accessory == SwiftUI.EmptyView {
    init(title: String, description: String? = nil) {
        self.init(title: title, description: description, accessory: nil)
    }
}

public struct Markdown: SwiftUI.View {
    public let source: String

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(_ source: String) {
        self.source = source
    }

    public var lines: [String] {
        source.split(separator: "\n", omittingEmptySubsequences: false).map(String.init)
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.two, fallback: 8)) {
            ForEach(Array(lines.enumerated()), id: \.offset) { _, line in
                markdownLine(line)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    @SwiftUI.ViewBuilder
    private func markdownLine(_ line: String) -> some SwiftUI.View {
        if line.hasPrefix("# ") {
            SwiftUI.Text(String(line.dropFirst(2)))
                .font(theme.astryftHeadingFont(size: theme.astryftSize("--text-title-size", fallback: 28), weight: .bold))
        } else if line.hasPrefix("## ") {
            SwiftUI.Text(String(line.dropFirst(3)))
                .font(theme.astryftHeadingFont(size: theme.astryftSize("--text-large-size", fallback: 20), weight: .semibold))
        } else if line.hasPrefix("- ") {
            SwiftUI.Text("• \(String(line.dropFirst(2)))")
                .font(theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: .regular))
        } else {
            SwiftUI.Text(line)
                .font(theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: .regular))
        }
    }
}

public struct MetadataListItem: Equatable, Hashable, Sendable {
    public let label: String
    public let value: String

    public init(label: String, value: String) {
        self.label = label
        self.value = value
    }
}

public struct MetadataList: SwiftUI.View {
    public let items: [MetadataListItem]

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(items: [MetadataListItem]) {
        self.items = items
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.two, fallback: 8)) {
            ForEach(items, id: \.self) { item in
                SwiftUI.HStack(alignment: .firstTextBaseline) {
                    SwiftUI.Text(item.label)
                        .font(theme.astryftBodyFont(size: theme.astryftSize("--text-supporting-size", fallback: 13), weight: .medium))
                        .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                    SwiftUI.Spacer(minLength: theme.spacing(.four, fallback: 16))
                    SwiftUI.Text(item.value)
                        .font(theme.astryftBodyFont(size: theme.astryftSize("--text-supporting-size", fallback: 13), weight: .regular))
                        .foregroundStyle(theme.astryftColor("--color-text-primary", fallback: .primary))
                }
            }
        }
    }
}

public struct OutlineItem: Equatable, Hashable, Sendable {
    public let id: String
    public let title: String
    public let level: Int

    public init(id: String, title: String, level: Int = 0) {
        self.id = id
        self.title = title
        self.level = max(0, level)
    }
}

public struct Outline: SwiftUI.View {
    public let items: [OutlineItem]

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(items: [OutlineItem]) {
        self.items = items
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
            ForEach(items, id: \.id) { item in
                SwiftUI.Text(item.title)
                    .font(theme.astryftBodyFont(size: theme.astryftSize("--text-supporting-size", fallback: 13), weight: item.level == 0 ? .semibold : .regular))
                    .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                    .padding(.leading, CGFloat(item.level) * theme.spacing(.three, fallback: 12))
            }
        }
    }
}

public struct OverflowList: SwiftUI.View {
    public let items: [String]
    public let maxVisible: Int

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(items: [String], maxVisible: Int = 3) {
        self.items = items
        self.maxVisible = max(1, maxVisible)
    }

    public var visibleItems: [String] {
        Array(items.prefix(maxVisible))
    }

    public var overflowCount: Int {
        max(0, items.count - visibleItems.count)
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 6)) {
            ForEach(visibleItems, id: \.self) { item in
                Badge(label: item)
            }
            if overflowCount > 0 {
                Badge(label: "+\(overflowCount)", variant: .neutral)
            }
        }
        .accessibilityLabel(items.joined(separator: ", "))
    }
}

public struct Thumbnail<Content: SwiftUI.View>: SwiftUI.View {
    public let alt: String
    public let width: CGFloat
    public let height: CGFloat
    public let content: Content

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(alt: String, width: CGFloat = 80, height: CGFloat = 80, @SwiftUI.ViewBuilder content: () -> Content) {
        self.alt = alt
        self.width = max(1, width)
        self.height = max(1, height)
        self.content = content()
    }

    public var body: some SwiftUI.View {
        content
            .frame(width: width, height: height)
            .background(theme.astryftColor("--color-background-muted", fallback: .secondary.opacity(0.12)))
            .clipShape(SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-inner", fallback: 8), style: .circular))
            .overlay(SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-inner", fallback: 8), style: .circular).stroke(theme.astryftColor("--color-border", fallback: .secondary.opacity(0.25)), lineWidth: theme.astryftBorderWidth()))
            .accessibilityLabel(alt)
    }
}

public struct Timestamp: SwiftUI.View {
    public let value: Date
    public let format: Date.FormatStyle

    public init(_ value: Date, format: Date.FormatStyle = .dateTime.year().month().day()) {
        self.value = value
        self.format = format
    }

    public var body: some SwiftUI.View {
        SwiftUI.Text(value, format: format)
    }
}

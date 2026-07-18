import SwiftUI

public struct TableCell: SwiftUI.View {
    public let value: String
    public let alignment: SwiftUI.Alignment

    public init(_ value: String, alignment: SwiftUI.Alignment = .leading) {
        self.value = value
        self.alignment = alignment
    }

    public var body: some SwiftUI.View {
        SwiftUI.Text(value).frame(maxWidth: .infinity, alignment: alignment)
    }
}

public struct TableHeaderCell: SwiftUI.View {
    public let label: String
    public let isSorted: Bool

    public init(_ label: String, isSorted: Bool = false) {
        self.label = label
        self.isSorted = isSorted
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack {
            SwiftUI.Text(label).fontWeight(.semibold)
            if isSorted { SwiftUI.Text("↓") }
        }
    }
}

public final class TableColumnResizeState: ObservableObject {
    @Published public var widths: [String: CGFloat]
    public init(widths: [String: CGFloat] = [:]) { self.widths = widths }
    public func setWidth(_ width: CGFloat, for columnID: String) { widths[columnID] = width }
}
public func useTableColumnResize(widths: [String: CGFloat] = [:]) -> TableColumnResizeState { TableColumnResizeState(widths: widths) }

public final class TableColumnSettingsState: ObservableObject {
    @Published public var visibleColumnIDs: Set<String>
    public init(visibleColumnIDs: Set<String> = []) { self.visibleColumnIDs = visibleColumnIDs }
    public func toggle(_ id: String) { if visibleColumnIDs.contains(id) { visibleColumnIDs.remove(id) } else { visibleColumnIDs.insert(id) } }
}
public func useTableColumnSettings(visibleColumnIDs: Set<String> = []) -> TableColumnSettingsState { TableColumnSettingsState(visibleColumnIDs: visibleColumnIDs) }

public final class TableFilteringState: ObservableObject {
    @Published public var query: String
    public init(query: String = "") { self.query = query }
}
public func useTableFiltering(query: String = "") -> TableFilteringState { TableFilteringState(query: query) }
public func useTableFilterState(query: String = "") -> TableFilteringState { TableFilteringState(query: query) }

public final class TablePaginationState: ObservableObject {
    @Published public var page: Int
    public let pageCount: Int
    public init(page: Int = 1, pageCount: Int = 1) { self.page = min(max(page, 1), max(pageCount, 1)); self.pageCount = max(pageCount, 1) }
}
public func useTablePagination(page: Int = 1, pageCount: Int = 1) -> TablePaginationState { TablePaginationState(page: page, pageCount: pageCount) }

public final class TableRowExpansionState: ObservableObject {
    @Published public var expandedIDs: Set<String>
    public init(expandedIDs: Set<String> = []) { self.expandedIDs = expandedIDs }
    public func toggle(_ id: String) { if expandedIDs.contains(id) { expandedIDs.remove(id) } else { expandedIDs.insert(id) } }
}
public func useTableRowExpansion(expandedIDs: Set<String> = []) -> TableRowExpansionState { TableRowExpansionState(expandedIDs: expandedIDs) }
public final class TableGroupedRowsState<Row>: ObservableObject {
    @Published public var groups: [String: [Row]]

    public init(rows: [Row], groupBy: (Row) -> String) {
        self.groups = Dictionary(grouping: rows, by: groupBy)
    }

    public func rows(for groupID: String) -> [Row] {
        groups[groupID] ?? []
    }
}
public func useTableGroupedRows<Row>(rows: [Row], groupBy: (Row) -> String) -> TableGroupedRowsState<Row> {
    TableGroupedRowsState(rows: rows, groupBy: groupBy)
}

public final class TableRowIndexState: ObservableObject {
    public let rowIDs: [String]
    private let indicesByID: [String: Int]

    public init(rowIDs: [String] = []) {
        self.rowIDs = rowIDs
        self.indicesByID = Dictionary(uniqueKeysWithValues: rowIDs.enumerated().map { ($0.element, $0.offset) })
    }

    public func index(for rowID: String) -> Int? {
        indicesByID[rowID]
    }
}
public func useTableRowIndex(rowIDs: [String] = []) -> TableRowIndexState { TableRowIndexState(rowIDs: rowIDs) }

public final class TableSelectionState: ObservableObject {
    @Published public var selectedIDs: Set<String>
    public init(selectedIDs: Set<String> = []) { self.selectedIDs = selectedIDs }
    public func toggle(_ id: String) { if selectedIDs.contains(id) { selectedIDs.remove(id) } else { selectedIDs.insert(id) } }
}
public func useTableSelection(selectedIDs: Set<String> = []) -> TableSelectionState { TableSelectionState(selectedIDs: selectedIDs) }
public func useTableSelectionState(selectedIDs: Set<String> = []) -> TableSelectionState { TableSelectionState(selectedIDs: selectedIDs) }

public final class TableSortableState: ObservableObject {
    @Published public var sortColumnID: String?
    @Published public var isDescending: Bool
    public init(sortColumnID: String? = nil, isDescending: Bool = false) { self.sortColumnID = sortColumnID; self.isDescending = isDescending }
}
public func useTableSortable(sortColumnID: String? = nil, isDescending: Bool = false) -> TableSortableState { TableSortableState(sortColumnID: sortColumnID, isDescending: isDescending) }

public final class TableStickyColumnsState: ObservableObject {
    public let leadingCount: Int
    public let trailingCount: Int
    public init(leadingCount: Int = 0, trailingCount: Int = 0) { self.leadingCount = max(0, leadingCount); self.trailingCount = max(0, trailingCount) }
}
public func useTableStickyColumns(leadingCount: Int = 0, trailingCount: Int = 0) -> TableStickyColumnsState { TableStickyColumnsState(leadingCount: leadingCount, trailingCount: trailingCount) }

public struct Token: SwiftUI.View, Equatable, Hashable, Sendable {
    public let id: String
    public let label: String
    public init(id: String, label: String) { self.id = id; self.label = label }
    public var body: some SwiftUI.View { Badge(label: label) }
}

public struct Tokenizer: SwiftUI.View {
    public let tokens: [Token]
    public let input: String
    public init(tokens: [Token], input: String = "") { self.tokens = tokens; self.input = input }
    public var body: some SwiftUI.View { SwiftUI.HStack { ForEach(tokens, id: \.id) { $0 }; SwiftUI.Text(input) } }
}

public struct TreeItem: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String
    public let children: [TreeItem]
    public init(id: String, label: String, children: [TreeItem] = []) { self.id = id; self.label = label; self.children = children }
}

public struct TreeList: SwiftUI.View {
    public let items: [TreeItem]
    public init(items: [TreeItem]) { self.items = items }
    public var body: some SwiftUI.View { Outline(items: flatten(items)) }
    private func flatten(_ items: [TreeItem], level: Int = 0) -> [OutlineItem] { items.flatMap { [OutlineItem(id: $0.id, title: $0.label, level: level)] + flatten($0.children, level: level + 1) } }
}

public struct TypeaheadItem: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String
    public init(id: String, label: String) { self.id = id; self.label = label }
}

public struct BaseTypeahead: SwiftUI.View {
    public let query: String
    public let items: [TypeaheadItem]
    public var filteredItems: [TypeaheadItem] { query.isEmpty ? items : items.filter { $0.label.localizedCaseInsensitiveContains(query) } }
    public init(query: String = "", items: [TypeaheadItem]) { self.query = query; self.items = items }
    public var body: some SwiftUI.View { SwiftUI.VStack { TextInput(label: "Search", value: .constant(query), placeholder: "Search"); ForEach(filteredItems, id: \.self) { Item(title: $0.label) } } }
}

public struct Typeahead: SwiftUI.View {
    public let label: String
    public let query: String
    public let items: [TypeaheadItem]
    public init(label: String, query: String = "", items: [TypeaheadItem]) { self.label = label; self.query = query; self.items = items }
    public var body: some SwiftUI.View { Field(label: label, inputID: "typeahead") { BaseTypeahead(query: query, items: items) } }
}

public struct LayerProvider<Content: SwiftUI.View>: SwiftUI.View {
    public let zIndexBase: Double
    public let content: Content
    public init(zIndexBase: Double = 0, @SwiftUI.ViewBuilder content: () -> Content) { self.zIndexBase = zIndexBase; self.content = content() }
    public var body: some SwiftUI.View { content.zIndex(zIndexBase) }
}

public struct LinkProvider<Content: SwiftUI.View>: SwiftUI.View {
    public let baseURL: URL?
    public let content: Content
    public init(baseURL: URL? = nil, @SwiftUI.ViewBuilder content: () -> Content) { self.baseURL = baseURL; self.content = content() }
    public var body: some SwiftUI.View { content }
}

public struct MediaTheme: Equatable, Hashable, Sendable { public let name: String; public init(name: String) { self.name = name } }
public struct SyntaxTheme: Equatable, Hashable, Sendable { public let name: String; public init(name: String) { self.name = name } }

public final class BooleanInteractionState: ObservableObject {
    @Published public var isActive: Bool
    public init(isActive: Bool = false) { self.isActive = isActive }
    public func activate() { isActive = true }
    public func deactivate() { isActive = false }
}

public func useClickableContainer() -> BooleanInteractionState { BooleanInteractionState() }
public func useEntryAnimation() -> BooleanInteractionState { BooleanInteractionState(isActive: true) }
public func useFocusTrap() -> BooleanInteractionState { BooleanInteractionState() }
public func useGridFocus() -> BooleanInteractionState { BooleanInteractionState() }
public func useHotkeys() -> BooleanInteractionState { BooleanInteractionState() }
public func useImageMode() -> BooleanInteractionState { BooleanInteractionState() }
public func useInputContainer() -> BooleanInteractionState { BooleanInteractionState() }
public func useKeyboardHint() -> BooleanInteractionState { BooleanInteractionState() }
public func useLayer() -> BooleanInteractionState { BooleanInteractionState() }
public func useListFocus() -> BooleanInteractionState { BooleanInteractionState() }
public func useMediaQuery() -> BooleanInteractionState { BooleanInteractionState() }
public func useOverflow() -> BooleanInteractionState { BooleanInteractionState() }
public func useScrollLock() -> BooleanInteractionState { BooleanInteractionState() }
public func useScrollOverflow() -> BooleanInteractionState { BooleanInteractionState() }
public func useStreamingText() -> BooleanInteractionState { BooleanInteractionState(isActive: true) }
public func useTheme() -> Theme { .neutralLight }
public func useTreeFocus() -> BooleanInteractionState { BooleanInteractionState() }

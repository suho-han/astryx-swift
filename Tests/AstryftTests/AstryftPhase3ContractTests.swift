import SwiftUI
import XCTest
@testable import Astryft

final class AstryftPhase3ContractTests: XCTestCase {
    func testExistingBannerContractRemainsCharacterized() {
        let banner = Banner(
            status: .warning,
            title: "Maintenance",
            description: "Tonight",
            icon: "warning",
            isDismissable: true,
            container: .section,
            defaultIsExpanded: true
        )

        XCTAssertEqual(banner.status, .warning)
        XCTAssertEqual(banner.title, "Maintenance")
        XCTAssertEqual(banner.description, "Tonight")
        XCTAssertEqual(banner.icon, "warning")
        XCTAssertTrue(banner.isDismissable)
        XCTAssertEqual(banner.container, .section)
        XCTAssertTrue(banner.defaultIsExpanded)
    }

    func testOverlayFixturesStoreDeterministicContracts() {
        let alert = AlertDialog(
            title: "Delete item",
            message: "This cannot be undone.",
            confirmLabel: "Delete",
            cancelLabel: "Cancel",
            status: .error,
            isPresented: true
        )
        XCTAssertEqual(alert.title, "Delete item")
        XCTAssertEqual(alert.message, "This cannot be undone.")
        XCTAssertEqual(alert.confirmLabel, "Delete")
        XCTAssertEqual(alert.cancelLabel, "Cancel")
        XCTAssertEqual(alert.status, .error)
        XCTAssertTrue(alert.isPresented)

        let popover = Popover(title: "Details", message: "Static fixture", isPresented: true)
        XCTAssertEqual(popover.title, "Details")
        XCTAssertEqual(popover.message, "Static fixture")
        XCTAssertTrue(popover.isPresented)

        let toast = Toast(title: "Saved", message: "Draft updated", status: .success, isPresented: true)
        XCTAssertEqual(toast.title, "Saved")
        XCTAssertEqual(toast.message, "Draft updated")
        XCTAssertEqual(toast.status, .success)
        XCTAssertTrue(toast.isPresented)

        let tooltip = Tooltip(text: "Keyboard shortcut", isPresented: true)
        XCTAssertEqual(tooltip.text, "Keyboard shortcut")
        XCTAssertTrue(tooltip.isPresented)

        let imperative = useImperativeDialog(title: "Dialog", message: "Body")
        XCTAssertFalse(imperative.isPresented)
        imperative.present()
        XCTAssertTrue(imperative.isPresented)
        imperative.dismiss()
        XCTAssertFalse(imperative.isPresented)

        let menuItem = DropdownMenuItem(id: "edit", label: "Edit")
        XCTAssertEqual(menuItem.id, "edit")
        XCTAssertFalse(menuItem.isDisabled)

        let dropdown = DropdownMenu(label: "Actions", items: [menuItem], selectedID: "edit")
        XCTAssertEqual(dropdown.label, "Actions")
        XCTAssertEqual(dropdown.items, [menuItem])
        XCTAssertEqual(dropdown.selectedID, "edit")

        let hoverState = useHoverCard()
        XCTAssertFalse(hoverState.isPresented)
        hoverState.show()
        XCTAssertTrue(hoverState.isPresented)

        let lightbox = Lightbox(isPresented: true, alt: "Preview") {
            SwiftUI.Color.red
        }
        XCTAssertTrue(lightbox.isPresented)
        XCTAssertEqual(lightbox.alt, "Preview")

        let more = MoreMenu(items: [menuItem])
        XCTAssertEqual(more.items, [menuItem])

        let overlay = Overlay(isPresented: true) {
            SwiftUI.Text("Overlay")
        }
        XCTAssertTrue(overlay.isPresented)
    }

    func testNavigationContracts() {
        let breadcrumbs = Breadcrumbs(items: [
            BreadcrumbItem(label: "Home", href: "/"),
            BreadcrumbItem(label: "Settings", href: nil),
        ])
        XCTAssertEqual(breadcrumbs.items.count, 2)
        XCTAssertEqual(breadcrumbs.items[0].label, "Home")
        XCTAssertEqual(breadcrumbs.items[0].href, "/")
        XCTAssertNil(breadcrumbs.items[1].href)

        let pagination = Pagination(page: 2, pageCount: 5, previousLabel: "Prev", nextLabel: "Next")
        XCTAssertEqual(pagination.page, 2)
        XCTAssertEqual(pagination.pageCount, 5)
        XCTAssertEqual(pagination.previousLabel, "Prev")
        XCTAssertEqual(pagination.nextLabel, "Next")

        let tabs = TabList(tabs: [
            TabItem(id: "overview", label: "Overview"),
            TabItem(id: "activity", label: "Activity"),
        ], selectedID: "activity")
        XCTAssertEqual(tabs.tabs.count, 2)
        XCTAssertEqual(tabs.selectedID, "activity")

        let mobileToggle = MobileNavToggle(isOpen: true)
        XCTAssertTrue(mobileToggle.isOpen)

        let sideItem = SideNavItem(id: "docs", label: "Docs", isSelected: true)
        let sideSection = SideNavSection(title: "Main", items: [sideItem])
        XCTAssertEqual(sideSection.items, [sideItem])

        let sideNav = SideNav(sections: [sideSection], isCollapsed: true)
        XCTAssertEqual(sideNav.sections, [sideSection])
        XCTAssertTrue(sideNav.isCollapsed)

        let topItem = TopNavItem(id: "home", label: "Home")
        let topNav = TopNav(title: "Astryx", items: [topItem])
        XCTAssertEqual(topNav.title, "Astryx")
        XCTAssertEqual(topNav.items, [topItem])

        let megaItem = TopNavMegaMenuItem(id: "docs", title: "Docs", description: "Guides")
        XCTAssertEqual(megaItem.description, "Guides")

        let tabMenu = TabMenu(tabs: [Tab(id: "one", label: "One")], selectedID: "one")
        XCTAssertEqual(tabMenu.selectedID, "one")
        XCTAssertEqual(tabMenu.tabs.count, 1)

        let toolbar = Toolbar(items: [ToolbarItemModel(id: "save", label: "Save")])
        XCTAssertEqual(toolbar.items.map(\.id), ["save"])
    }

    func testFeedbackAndContentContracts() {
        let empty = EmptyState(
            title: "No results",
            description: "Try another filter.",
            icon: "search",
            actionLabel: "Reset"
        )
        XCTAssertEqual(empty.title, "No results")
        XCTAssertEqual(empty.description, "Try another filter.")
        XCTAssertEqual(empty.icon, "search")
        XCTAssertEqual(empty.actionLabel, "Reset")

        let kbd = Kbd(keys: ["⌘", "K"])
        XCTAssertEqual(kbd.keys, ["⌘", "K"])

        let progress = ProgressBar(value: 120, total: 100, label: "Upload")
        XCTAssertEqual(progress.value, 100)
        XCTAssertEqual(progress.total, 100)
        XCTAssertEqual(progress.label, "Upload")
        XCTAssertEqual(progress.fraction, 1)

        let skeleton = Skeleton(lines: 3, width: 160, height: 12)
        XCTAssertEqual(skeleton.lines, 3)
        XCTAssertEqual(skeleton.width, 160)
        XCTAssertEqual(skeleton.height, 12)

        let spinner = Spinner(label: "Loading", size: .large)
        XCTAssertEqual(spinner.label, "Loading")
        XCTAssertEqual(spinner.size, .large)

        let status = StatusDot(label: "Online", variant: .success, size: 10)
        XCTAssertEqual(status.label, "Online")
        XCTAssertEqual(status.variant, .success)
        XCTAssertEqual(status.size, 10)

        let blockquote = Blockquote("Design with intent.", citation: "Astryx")
        XCTAssertEqual(blockquote.text, "Design with intent.")
        XCTAssertEqual(blockquote.citation, "Astryx")

        let citation = Citation(title: "Design system", source: "Astryx", detail: "Docs")
        XCTAssertEqual(citation.title, "Design system")
        XCTAssertEqual(citation.source, "Astryx")
        XCTAssertEqual(citation.detail, "Docs")

        let inlineCode = Code("npm run visual:qa")
        XCTAssertEqual(inlineCode.text, "npm run visual:qa")

        let codeBlock = CodeBlock("let theme = Theme.neutralLight", language: "swift")
        XCTAssertEqual(codeBlock.code, "let theme = Theme.neutralLight")
        XCTAssertEqual(codeBlock.language, "swift")

        let text = Astryft.Text("Hello", variant: .supporting, weight: .medium, colorToken: "--color-text-secondary")
        XCTAssertEqual(text.value, "Hello")
        XCTAssertEqual(text.variant, .supporting)
        XCTAssertEqual(text.weight, .medium)
        XCTAssertEqual(text.colorToken, "--color-text-secondary")
    }

    func testFoundationLayoutPrimitiveContracts() {
        let aspectRatio = AspectRatio(16.0 / 9.0, contentMode: .fill) {
            SwiftUI.Color.red
        }
        XCTAssertEqual(aspectRatio.ratio, 16.0 / 9.0)
        XCTAssertEqual(aspectRatio.contentMode, .fill)

        let hidden = VisuallyHidden {
            SwiftUI.Text("Screen reader text")
        }
        XCTAssertNotNil(hidden.content)

        let gridSpan = GridSpan(columns: 2) {
            SwiftUI.Text("Wide")
        }
        XCTAssertEqual(gridSpan.columns, 2)

        let stackItem = StackItem(grow: true, shrink: false, basis: 120) {
            SwiftUI.Text("Flexible")
        }
        XCTAssertTrue(stackItem.grow)
        XCTAssertFalse(stackItem.shrink)
        XCTAssertEqual(stackItem.basis, 120)

        let layoutPanel = LayoutPanel(width: 320) {
            SwiftUI.Text("Panel")
        }
        XCTAssertEqual(layoutPanel.width, 320)
    }

    func testDisclosureDataContracts() {
        let collapsible = Collapsible(title: "Advanced", defaultIsExpanded: true) {
            SwiftUI.Text("Body")
        }
        XCTAssertEqual(collapsible.title, "Advanced")
        XCTAssertTrue(collapsible.defaultIsExpanded)

        let group = CollapsibleGroup(titles: ["One", "Two"], defaultExpandedTitles: ["Two"]) { title in
            SwiftUI.Text(title)
        }
        XCTAssertEqual(group.titles, ["One", "Two"])
        XCTAssertTrue(group.defaultExpandedTitles.contains("Two"))
        XCTAssertTrue(group.allowMultipleExpanded)

        let state = useCollapsible(defaultIsExpanded: true)
        XCTAssertTrue(state.isExpanded)
        state.toggle()
        XCTAssertFalse(state.isExpanded)

        let table = Table(columns: [
            TableColumn(id: "name", label: "Name"),
            TableColumn(id: "role", label: "Role"),
        ], rows: [
            TableRow(id: "1", cells: ["name": "Suho", "role": "Admin"]),
        ])
        XCTAssertEqual(table.columns.map(\.id), ["name", "role"])
        XCTAssertEqual(table.rows[0].cells["role"], "Admin")

        let list = Astryft.List(items: [
            ListItem(id: "one", title: "One", description: "First"),
            ListItem(id: "two", title: "Two", description: nil),
        ])
        XCTAssertEqual(list.items.count, 2)

        let avatarGroup = AvatarGroup(names: ["Ada Lovelace", "Grace Hopper", "Katherine Johnson"], maxVisible: 2)
        XCTAssertEqual(avatarGroup.visibleNames, ["Ada Lovelace", "Grace Hopper"])
        XCTAssertEqual(avatarGroup.overflowCount, 1)

        let overflow = AvatarGroupOverflow(count: 3, size: .small)
        XCTAssertEqual(overflow.count, 3)
        XCTAssertEqual(overflow.label, "+3")

        let toggleGroup = ToggleButtonGroup(labels: ["Day", "Week"], selectedLabels: ["Week"])
        XCTAssertEqual(toggleGroup.labels, ["Day", "Week"])
        XCTAssertEqual(toggleGroup.selectedLabels, ["Week"])
        XCTAssertFalse(toggleGroup.allowsMultipleSelection)

        let item = Item(title: "Invoice", description: "Paid")
        XCTAssertEqual(item.title, "Invoice")
        XCTAssertEqual(item.description, "Paid")

        let markdown = Markdown("# Title\n- item")
        XCTAssertEqual(markdown.lines, ["# Title", "- item"])

        let metadataItem = MetadataListItem(label: "Status", value: "Ready")
        XCTAssertEqual(metadataItem.label, "Status")
        XCTAssertEqual(metadataItem.value, "Ready")

        let metadata = MetadataList(items: [metadataItem])
        XCTAssertEqual(metadata.items, [metadataItem])

        let outlineItem = OutlineItem(id: "intro", title: "Intro", level: 1)
        XCTAssertEqual(outlineItem.id, "intro")
        XCTAssertEqual(outlineItem.title, "Intro")
        XCTAssertEqual(outlineItem.level, 1)

        let outline = Outline(items: [outlineItem])
        XCTAssertEqual(outline.items, [outlineItem])

        let overflowList = OverflowList(items: ["A", "B", "C"], maxVisible: 2)
        XCTAssertEqual(overflowList.visibleItems, ["A", "B"])
        XCTAssertEqual(overflowList.overflowCount, 1)

        let thumbnail = Thumbnail(alt: "Preview", width: 48, height: 32) {
            SwiftUI.Color.blue
        }
        XCTAssertEqual(thumbnail.alt, "Preview")
        XCTAssertEqual(thumbnail.width, 48)
        XCTAssertEqual(thumbnail.height, 32)

        let date = Date(timeIntervalSince1970: 0)
        let timestamp = Timestamp(date)
        XCTAssertEqual(timestamp.value, date)
        XCTAssertEqual(list.items[0].description, "First")
    }

    func testFormControlContractsAndFallbacks() {
        let radio = RadioList(
            label: "Plan",
            options: [
                RadioOption(id: "free", label: "Free"),
                RadioOption(id: "pro", label: "Pro"),
            ],
            selectedID: "pro",
            isDisabled: true
        )
        XCTAssertEqual(radio.label, "Plan")
        XCTAssertEqual(radio.options.count, 2)
        XCTAssertEqual(radio.selectedID, "pro")
        XCTAssertTrue(radio.isDisabled)

        let selector = Selector(
            label: "Region",
            options: [
                SelectorOption(id: "us", label: "United States"),
                SelectorOption(id: "kr", label: "Korea"),
            ],
            selectedID: "missing",
            placeholder: "Choose"
        )
        XCTAssertEqual(selector.selectedID, "missing")
        XCTAssertNil(selector.selectedOption)
        XCTAssertEqual(selector.placeholder, "Choose")

        let slider = Astryft.Slider(label: "Volume", value: -4, range: 0...10, step: 2)
        XCTAssertEqual(slider.label, "Volume")
        XCTAssertEqual(slider.value, 0)
        XCTAssertEqual(slider.range, 0...10)
        XCTAssertEqual(slider.step, 2)

        let switchControl = Astryft.Switch(label: "Enabled", isOn: true, isDisabled: true)
        XCTAssertEqual(switchControl.label, "Enabled")
        XCTAssertTrue(switchControl.isOn)
        XCTAssertTrue(switchControl.isDisabled)

        let textArea = TextArea(label: "Notes", value: "Hello", placeholder: "Type", rows: 4, maxLength: 3)
        XCTAssertEqual(textArea.label, "Notes")
        XCTAssertEqual(textArea.value, "Hel")
        XCTAssertEqual(textArea.placeholder, "Type")
        XCTAssertEqual(textArea.rows, 4)
        XCTAssertEqual(textArea.maxLength, 3)

        let checkboxItem = CheckboxListItem(id: "email", label: "Email", isChecked: true)
        let checkboxList = CheckboxList(label: "Channels", items: [checkboxItem])
        XCTAssertEqual(checkboxList.items, [checkboxItem])

        let fixedDate = Date(timeIntervalSince1970: 0)
        let dateInput = DateInput(label: "Date", value: fixedDate)
        XCTAssertEqual(dateInput.label, "Date")
        XCTAssertFalse(dateInput.displayValue.isEmpty)

        let dateRange = DateRangeInput(label: "Range", startDate: fixedDate, endDate: fixedDate)
        XCTAssertEqual(dateRange.label, "Range")

        let dateTime = DateTimeInput(label: "When", value: fixedDate)
        XCTAssertFalse(dateTime.displayValue.isEmpty)

        let inputText = InputGroupText("$")
        XCTAssertEqual(inputText.text, "$")

        let file = FileInput(label: "Upload", fileName: "report.pdf")
        XCTAssertEqual(file.fileName, "report.pdf")

        let number = NumberInput(label: "Count", value: 12.5, step: 0.5, min: 0, max: 20)
        XCTAssertEqual(number.value, 12.5)
        XCTAssertEqual(number.step, 0.5)
        XCTAssertEqual(number.displayValue, "12.5")

        let radioItem = RadioListItem(id: "pro", label: "Pro")
        XCTAssertEqual(radioItem.id, "pro")

        let resizeState = useResizable(size: 20, min: 10, max: 30)
        XCTAssertEqual(resizeState.size, 20)
        resizeState.setSize(40)
        XCTAssertEqual(resizeState.size, 30)

        let segmentedItem = SegmentedControlItem(id: "list", label: "List")
        let segmented = SegmentedControl(items: [segmentedItem], selectedID: "list")
        XCTAssertEqual(segmented.items, [segmentedItem])

        let multi = MultiSelector(label: "Tags", options: [SelectorOption(id: "a", label: "A")], selectedIDs: ["a"])
        XCTAssertEqual(multi.selectedOptions.map(\.id), ["a"])

        let time = TimeInput(label: "Time", value: fixedDate)
        XCTAssertFalse(time.displayValue.isEmpty)
    }
    func testComplexChatAndAdvancedContracts() {
        let shellState = useAppShellMobile(isMobileOpen: true)
        XCTAssertTrue(shellState.isMobileOpen)
        shellState.toggle()
        XCTAssertFalse(shellState.isMobileOpen)

        let carousel = Carousel(itemCount: 3, selectedIndex: 99) { index in
            SwiftUI.Text("\(index)")
        }
        XCTAssertEqual(carousel.itemCount, 3)
        XCTAssertEqual(carousel.selectedIndex, 2)

        let command = CommandPaletteItem(id: "open", title: "Open", shortcut: "⌘O")
        let group = CommandPaletteGroup(title: "File", items: [command])
        let palette = CommandPalette(query: "op", groups: [group])
        XCTAssertEqual(palette.query, "op")
        XCTAssertEqual(palette.groups, [group])

        let context = ContextMenu(items: [ContextMenuItem(id: "copy", label: "Copy")])
        XCTAssertEqual(context.items.map(\.id), ["copy"])

        let message = ChatMessage(
            id: "m1",
            role: .assistant,
            text: "Done",
            metadata: ChatMessageMetadata(author: "Astryx"),
            toolCalls: [ChatToolCall(id: "t1", name: "search", status: "done")]
        )
        XCTAssertEqual(message.role, .assistant)
        XCTAssertEqual(message.toolCalls.first?.status, "done")

        let composer = ChatComposer(value: "Hello", tokens: [ChatComposerTokenElement(id: "file", label: "File")])
        XCTAssertEqual(composer.value, "Hello")
        XCTAssertEqual(composer.tokens.map(\.label), ["File"])

        let tableResize = useTableColumnResize(widths: ["name": 120])
        tableResize.setWidth(160, for: "name")
        XCTAssertEqual(tableResize.widths["name"], 160)

        let selection = useTableSelection(selectedIDs: ["1"])
        selection.toggle("2")
        XCTAssertEqual(selection.selectedIDs, ["1", "2"])

        struct TableRow {
            let id: String
            let section: String
        }
        let groupedRows = useTableGroupedRows(rows: [
            TableRow(id: "a", section: "open"),
            TableRow(id: "b", section: "closed"),
            TableRow(id: "c", section: "open"),
        ]) { $0.section }
        XCTAssertEqual(groupedRows.rows(for: "open").map(\.id), ["a", "c"])

        let rowIndex = useTableRowIndex(rowIDs: ["a", "b", "c"])
        XCTAssertEqual(rowIndex.index(for: "b"), 1)
        XCTAssertNil(rowIndex.index(for: "missing"))

        let typeahead = BaseTypeahead(query: "ap", items: [
            TypeaheadItem(id: "apple", label: "Apple"),
            TypeaheadItem(id: "banana", label: "Banana"),
        ])
        XCTAssertEqual(typeahead.filteredItems.map(\.id), ["apple"])

        let tree = TreeItem(id: "root", label: "Root", children: [TreeItem(id: "child", label: "Child")])
        XCTAssertEqual(tree.children.first?.id, "child")

        let mediaTheme = MediaTheme(name: "image")
        let syntaxTheme = SyntaxTheme(name: "swift")
        XCTAssertEqual(mediaTheme.name, "image")
        XCTAssertEqual(syntaxTheme.name, "swift")

        let hotkeys = useHotkeys()
        XCTAssertFalse(hotkeys.isActive)
        hotkeys.activate()
        XCTAssertTrue(hotkeys.isActive)

        XCTAssertEqual(useTheme().id, .neutralLight)
    }
}

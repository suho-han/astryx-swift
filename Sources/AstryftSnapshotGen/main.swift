import AppKit
import Astryft
import SwiftUI

struct SnapshotManifest: Decodable {
    let schemaVersion: Int
    let examples: [SnapshotExample]
}

struct SnapshotExample: Decodable {
    let id: String
    let component: String
    let category: String
    let variantTags: [String]
    let stateTags: [String]
    let supportedPairs: [SnapshotPair]
    let expectedSnapshot: String
}

struct SnapshotPair: Decodable, Hashable {
    let themeVariant: String
    let scheme: String
}

struct RenderParams: Decodable {
    struct Size: Decodable {
        let width: CGFloat
        let height: CGFloat
    }

    let schemaVersion: Int
    let scale: CGFloat
    let size: Size
    let locale: String
    let dynamicTypeSize: String
    let fontAssumptions: String
    let filenameContract: String
}

struct SnapshotSchema: Decodable {
    let title: String
}

enum SnapshotError: Error, CustomStringConvertible {
    case invalidManifest(String)
    case unsupportedExample(String)
    case renderFailed(String)

    var description: String {
        switch self {
        case .invalidManifest(let message): "Invalid manifest: \(message)"
        case .unsupportedExample(let id): "Unsupported snapshot example: \(id)"
        case .renderFailed(let id): "Failed to render snapshot: \(id)"
        }
    }
}

@main
struct AstryftSnapshotGen {
    @MainActor
    static func main() throws {
        let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
        let options = try parseOptions(Array(CommandLine.arguments.dropFirst()))
        let manifestURL = root.appending(path: "snapshots/manifest/examples.json")
        let schemaURL = root.appending(path: "snapshots/manifest/examples.schema.json")
        let renderParamsURL = root.appending(path: options.renderParamsPath)
        let outputURL = root.appending(path: options.outputPath, directoryHint: .isDirectory)

        let decoder = JSONDecoder()
        let schema = try decoder.decode(SnapshotSchema.self, from: Data(contentsOf: schemaURL))
        guard schema.title == "Astryft snapshot examples" else {
            throw SnapshotError.invalidManifest("examples.schema.json title mismatch")
        }

        let manifest = try decoder.decode(SnapshotManifest.self, from: Data(contentsOf: manifestURL))
        let renderParams = try decoder.decode(RenderParams.self, from: Data(contentsOf: renderParamsURL))
        try validate(manifest: manifest, renderParams: renderParams)

        let selectedExamples = manifest.examples.filter { example in
            options.category.map { example.category == $0 } ?? true
        }
        guard !selectedExamples.isEmpty else {
            throw SnapshotError.invalidManifest("No examples selected for category \(options.category ?? "<all>")")
        }

        try FileManager.default.createDirectory(at: outputURL, withIntermediateDirectories: true)
        let expectedFileNames = Set(selectedExamples.flatMap { example in
            example.supportedPairs.map { pair in
                snapshotFileName(for: example, pair: pair, contract: renderParams.filenameContract)
            }
        })
        try pruneStaleSnapshots(in: outputURL, expectedFileNames: expectedFileNames)

        var renderedCount = 0
        for example in selectedExamples {
            for pair in example.supportedPairs {
                let theme = try theme(for: pair.themeVariant)
                let scheme = try colorScheme(for: pair.scheme)
                let fileName = snapshotFileName(for: example, pair: pair, contract: renderParams.filenameContract)
                let destination = outputURL.appending(path: fileName)
                let view = try exampleView(for: example)
                    .astryftTheme(theme)
                    .environment(\.colorScheme, scheme)
                    .environment(\.locale, Locale(identifier: renderParams.locale))
                    .dynamicTypeSize(dynamicTypeSize(renderParams.dynamicTypeSize))
                    .environment(\.astryftSnapshotRendering, true)
                    .frame(width: renderParams.size.width, height: renderParams.size.height)
                    .background(theme.astryftColor("--color-background-body", fallback: scheme == .dark ? .black : .white))

                try render(view: SwiftUI.AnyView(view), scale: renderParams.scale, destination: destination, id: example.id)
                renderedCount += 1
            }
        }

        print("Rendered \(renderedCount) snapshots for \(expectedFileNames.count) expected paths to \(outputURL.path).")
    }

    @MainActor
    static func validate(manifest: SnapshotManifest, renderParams: RenderParams) throws {
        guard manifest.schemaVersion == 1 else {
            throw SnapshotError.invalidManifest("schemaVersion must be 1")
        }
        guard renderParams.schemaVersion == 1 else {
            throw SnapshotError.invalidManifest("render params schemaVersion must be 1")
        }
        guard renderParams.scale > 0, renderParams.size.width > 0, renderParams.size.height > 0 else {
            throw SnapshotError.invalidManifest("render params scale and size must be positive")
        }
        guard renderParams.filenameContract == "<id>__<themeVariant>__<scheme>.png" else {
            throw SnapshotError.invalidManifest("filename contract mismatch")
        }
        guard !manifest.examples.isEmpty else {
            throw SnapshotError.invalidManifest("at least one example is required")
        }

        let expectedPairs = validSnapshotPairs()
        var ids = Set<String>()
        for example in manifest.examples {
            guard ids.insert(example.id).inserted else {
                throw SnapshotError.invalidManifest("duplicate example id \(example.id)")
            }
            guard example.expectedSnapshot == renderParams.filenameContract else {
                throw SnapshotError.invalidManifest("\(example.id) expectedSnapshot does not match render params")
            }
            guard !example.component.isEmpty, !example.category.isEmpty, !example.supportedPairs.isEmpty else {
                throw SnapshotError.invalidManifest("\(example.id) has missing component/category/supportedPairs")
            }
            let examplePairs = Set(example.supportedPairs)
            guard examplePairs == expectedPairs, examplePairs.count == example.supportedPairs.count else {
                throw SnapshotError.invalidManifest("\(example.id) supportedPairs must exactly match the 14 unique valid rendering pairs")
            }
            _ = try exampleView(for: example)
            for pair in example.supportedPairs {
                guard let themeID = Theme.ID(rawValue: pair.themeVariant), let renderingScheme = RenderingScheme(rawValue: pair.scheme) else {
                    throw SnapshotError.invalidManifest("\(example.id) references unknown pair \(pair.themeVariant)/\(pair.scheme)")
                }
                guard Theme.isValidRenderingPair(themeID: themeID, renderingScheme: renderingScheme) else {
                    throw SnapshotError.invalidManifest("\(example.id) references invalid pair \(pair.themeVariant)/\(pair.scheme)")
                }
            }
        }
    }

    static func validSnapshotPairs() -> Set<SnapshotPair> {
        Set(Theme.ID.allCases.flatMap { themeID in
            RenderingScheme.allCases.compactMap { scheme in
                Theme.isValidRenderingPair(themeID: themeID, renderingScheme: scheme)
                    ? SnapshotPair(themeVariant: themeID.rawValue, scheme: scheme.rawValue)
                    : nil
            }
        })
    }

    static func pruneStaleSnapshots(in outputURL: URL, expectedFileNames: Set<String>) throws {
        let existingFiles = try FileManager.default.contentsOfDirectory(at: outputURL, includingPropertiesForKeys: nil)
        for file in existingFiles where file.pathExtension == "png" && !expectedFileNames.contains(file.lastPathComponent) {
            try FileManager.default.removeItem(at: file)
        }
    }

    @MainActor
    static func render(view: SwiftUI.AnyView, scale: CGFloat, destination: URL, id: String) throws {
        let renderer = SwiftUI.ImageRenderer(content: view)
        renderer.scale = scale
        guard let image = renderer.nsImage,
              let tiff = image.tiffRepresentation,
              let bitmap = NSBitmapImageRep(data: tiff),
              let png = bitmap.representation(using: .png, properties: [:]) else {
            throw SnapshotError.renderFailed(id)
        }
        try png.write(to: destination, options: .atomic)
    }

    struct Options {
        let renderParamsPath: String
        let outputPath: String
        let category: String?
    }

    static func parseOptions(_ args: [String]) throws -> Options {
        var renderParamsPath = "snapshots/manifest/render-params.json"
        var outputPath = "snapshots/out"
        var category: String?

        var index = 0
        while index < args.count {
            let arg = args[index]
            guard arg.hasPrefix("--") else {
                throw SnapshotError.invalidManifest("Unexpected argument: \(arg)")
            }
            guard index + 1 < args.count else {
                throw SnapshotError.invalidManifest("Missing value for \(arg)")
            }
            let value = args[index + 1]
            switch arg {
            case "--render-params":
                renderParamsPath = value
            case "--output":
                outputPath = value
            case "--category":
                category = value
            default:
                throw SnapshotError.invalidManifest("Unknown argument: \(arg)")
            }
            index += 2
        }

        return Options(renderParamsPath: renderParamsPath, outputPath: outputPath, category: category)
    }

    @MainActor
    static func exampleView(for example: SnapshotExample) throws -> SwiftUI.AnyView {
        let fixedDate = Date(timeIntervalSince1970: 1784160600)
        let laterFixedDate = Date(timeIntervalSince1970: 1785370200)
        switch example.id {
        case "button-primary":
            return SwiftUI.AnyView(Button(label: "Continue", variant: .primary, action: {}))
        case "badge-warning":
            return SwiftUI.AnyView(Badge(label: "Degraded", variant: .warning))
        case "text-input-error":
            return SwiftUI.AnyView(TextInput(type: .email, label: "Email", value: "not-an-email", isRequired: true, placeholder: "you@example.com", status: FieldStatusValue(type: .error, message: "Email must include @"), width: 200))
        case "login-card-basic":
            return SwiftUI.AnyView(LoginCard(email: "user@example.com", forgotPasswordHref: "https://example.com/reset"))
        case "alert-dialog-warning":
            return SwiftUI.AnyView(AlertDialog(title: "Discard draft?", message: "Unsaved invoice changes will be lost.", confirmLabel: "Discard", status: .warning))
        case "banner-info":
            return SwiftUI.AnyView(Banner(status: .info, title: "Sync complete", description: "All workspace changes are up to date."))
        case "breadcrumbs-project":
            return SwiftUI.AnyView(Breadcrumbs(items: [
                BreadcrumbItem(label: "Projects", href: "/projects"),
                BreadcrumbItem(label: "Astryft", href: "/projects/astryft"),
                BreadcrumbItem(label: "Snapshots")
            ]))
        case "collapsible-details":
            return SwiftUI.AnyView(Collapsible(title: "Release notes", defaultIsExpanded: true) {
                SwiftUI.Text("Token aliases and component fixtures are ready for review.")
            }
            .frame(width: 576))
        case "empty-state-inbox":
            return SwiftUI.AnyView(EmptyState(title: "No messages", description: "New alerts will appear here.", icon: "tray", actionLabel: "Refresh"))
        case "kbd-shortcut":
            return SwiftUI.AnyView(Kbd(keys: ["Cmd", "K"]))
        case "list-activity":
            return SwiftUI.AnyView(List(items: [
                ListItem(id: "build", title: "Build completed", description: "Snapshot generator finished."),
                ListItem(id: "review", title: "Review requested", description: "Phase 3 examples are ready.")
            ]))
        case "pagination-middle":
            return SwiftUI.AnyView(Pagination(page: 3, pageCount: 8))
        case "popover-help":
            return SwiftUI.AnyView(Popover(title: "Theme pairs", message: "Each example renders in every valid pair."))
        case "progress-bar-upload":
            return SwiftUI.AnyView(ProgressBar(value: 7, total: 10, label: "Uploading snapshots", hasValueLabel: true)
                .frame(width: 576))
        case "radio-list-plan":
            return SwiftUI.AnyView(RadioList(label: "Plan", options: [
                RadioOption(id: "starter", label: "Starter"),
                RadioOption(id: "pro", label: "Pro"),
                RadioOption(id: "team", label: "Team")
            ], selectedID: "pro"))
        case "selector-region":
            return SwiftUI.AnyView(Selector(label: "Region", options: [
                SelectorOption(id: "iad", label: "US East"),
                SelectorOption(id: "nrt", label: "Tokyo"),
                SelectorOption(id: "fra", label: "Frankfurt")
            ], selectedID: "nrt")
            .frame(width: 220))
        case "skeleton-card":
            return SwiftUI.AnyView(Skeleton(lines: 3, width: 180, height: 14))
        case "slider-volume":
            return SwiftUI.AnyView(Slider(label: "Volume", value: 42, range: 0...100, step: 1)
                .frame(width: 220))
        case "spinner-loading":
            return SwiftUI.AnyView(Spinner(label: "Loading", size: .medium))
        case "switch-notifications":
            return SwiftUI.AnyView(Switch(label: "Email notifications", isOn: true))
        case "tab-list-settings":
            return SwiftUI.AnyView(TabList(tabs: [
                TabItem(id: "profile", label: "Profile"),
                TabItem(id: "billing", label: "Billing"),
                TabItem(id: "team", label: "Team")
            ], selectedID: "billing"))
        case "table-invoices":
            return SwiftUI.AnyView(Table(
                columns: [
                    TableColumn(id: "invoice", label: "Invoice"),
                    TableColumn(id: "status", label: "Status"),
                    TableColumn(id: "total", label: "Total")
                ],
                rows: [
                    TableRow(id: "q1", cells: ["invoice": "Q1", "status": "Paid", "total": "$240"]),
                    TableRow(id: "q2", cells: ["invoice": "Q2", "status": "Open", "total": "$320"])
                ]
            ))
        case "text-area-comment":
            return SwiftUI.AnyView(TextArea(label: "Comment", value: "Looks ready for approval.", rows: 3, maxLength: 120)
                .frame(width: 210))
        case "toast-success":
            return SwiftUI.AnyView(Toast(title: "Saved", message: "Snapshot manifest updated.", status: .success))
        case "tooltip-save":
            return SwiftUI.AnyView(Tooltip(text: "Save changes"))
        case "component-app-shell":
            return SwiftUI.AnyView(AppShell(
                navigation: {
                    SwiftUI.Text("AppShell")
                        .font(.headline)
                },
                content: {
                    Card(maxWidth: 300) {
                        SwiftUI.VStack(alignment: .leading, spacing: 8) {
                            Heading("Workspace", level: 2)
                            SwiftUI.Text("Primary app content region.")
                        }
                    }
                },
                sidebar: {
                    SwiftUI.VStack(alignment: .leading, spacing: 8) {
                        SwiftUI.Text("Menu").font(.caption.weight(.bold))
                        SwiftUI.Text("Home")
                        SwiftUI.Text("Activity")
                    }
                    .frame(width: 120, alignment: .leading)
                }
            ))
        case "component-avatar":
            return SwiftUI.AnyView(SwiftUI.HStack {
                Avatar(name: "Ava Stone", size: .large)
                SwiftUI.VStack(alignment: .leading) {
                    SwiftUI.Text("Ava Stone").font(.headline)
                    SwiftUI.Text("Online collaborator").font(.caption)
                }
            })
        case "component-card":
            return SwiftUI.AnyView(Card(maxWidth: 360) {
                SwiftUI.VStack(alignment: .leading, spacing: 8) {
                    Badge(label: "Card", variant: .neutral)
                    Heading("Project summary", level: 2)
                    SwiftUI.Text("Snapshot coverage and behavior transcripts are ready.")
                }
            })
        case "component-checkbox-input":
            return SwiftUI.AnyView(CheckboxInput(label: "Include visual QA", value: .checked, description: "Required promotion evidence."))
        case "component-command-palette":
            return SwiftUI.AnyView(CommandPalette(query: "theme", groups: [
                CommandPaletteGroup(title: "Commands", items: [
                    CommandPaletteItem(id: "theme", title: "Open theme switcher", shortcut: "⌘K"),
                    CommandPaletteItem(id: "capture", title: "Capture current fixture", shortcut: "⌘⇧P")
                ])
            ]))
        case "component-dropdown-menu":
            return SwiftUI.AnyView(DropdownMenu(label: "Actions", items: [
                DropdownMenuItem(id: "rename", label: "Rename"),
                DropdownMenuItem(id: "duplicate", label: "Duplicate"),
                DropdownMenuItem(id: "archive", label: "Archive", isDisabled: true)
            ], selectedID: "rename"))
        case "component-input-group":
            return SwiftUI.AnyView(InputGroup(label: "Repository") {
                InputGroupText("https://")
                TextInput(label: "Repository", value: "astryx", isLabelHidden: true)
                    .frame(width: 140)
                InputGroupText(".swift")
            })
        case "component-chat-message-list":
            return SwiftUI.AnyView(ChatMessageList(messages: [
                ChatMessage(id: "system", role: .system, text: "Workspace synced"),
                ChatMessage(id: "user", role: .user, text: "Summarize the QA state"),
                ChatMessage(id: "assistant", role: .assistant, text: "Templates are implemented and component promotion is in progress.")
            ]).frame(width: 420, alignment: .leading))
        case "component-code-block":
            return SwiftUI.AnyView(CodeBlock("swift test --filter AstryftPhase3ContractTests\nnpm run site-inventory:validate", language: "shell")
                .frame(width: 420))
        case "component-aspect-ratio":
            return SwiftUI.AnyView(AspectRatio(16 / 9) {
                SwiftUI.ZStack {
                    SwiftUI.RoundedRectangle(cornerRadius: 12, style: .circular)
                        .fill(SwiftUI.Color.secondary.opacity(0.12))
                    SwiftUI.Text("16:9 preview")
                        .font(.caption.weight(.semibold))
                }
                .frame(width: 320)
            })
        case "component-avatar-group":
            return SwiftUI.AnyView(AvatarGroup(names: ["Ava Stone", "Mina Kim", "Jules Lee", "Kai Park", "Noor Chen"], maxVisible: 3, size: .small))
        case "component-avatar-group-overflow":
            return SwiftUI.AnyView(AvatarGroupOverflow(count: 4, size: .medium))
        case "component-avatar-status-dot":
            return SwiftUI.AnyView(SwiftUI.HStack(spacing: 8) {
                AvatarStatusDot(variant: .online)
                SwiftUI.Text("Online").font(.headline)
            })
        case "component-blockquote":
            return SwiftUI.AnyView(Blockquote("Design tokens keep every product surface coherent.", citation: "Astryx system note")
                .frame(width: 420, alignment: .leading))
        case "component-button-group":
            return SwiftUI.AnyView(ButtonGroup("View mode") {
                Button(label: "Day", variant: .secondary, action: {})
                Button(label: "Week", variant: .primary, action: {})
                Button(label: "Month", variant: .secondary, action: {})
            })
        case "component-icon-button":
            return SwiftUI.AnyView(IconButton(label: "Save snapshot", systemImage: "command", action: {}))
        case "component-toggle-button":
            return SwiftUI.AnyView(ToggleButton("Pinned", isPressed: true))
        case "component-toggle-button-group":
            return SwiftUI.AnyView(ToggleButtonGroup(labels: ["Compact", "Comfortable", "Expanded"], selectedLabels: ["Comfortable"]))
        case "component-clickable-card":
            return SwiftUI.AnyView(ClickableCard(accessibilityLabel: "Open release card") {
                SwiftUI.VStack(alignment: .leading, spacing: 6) {
                    SwiftUI.Text("Release card").font(.headline)
                    SwiftUI.Text("Open component evidence").font(.caption)
                }
            }.frame(width: 240))
        case "component-selectable-card":
            return SwiftUI.AnyView(SelectableCard(isSelected: true, accessibilityLabel: "Select team plan") {
                SwiftUI.VStack(alignment: .leading, spacing: 6) {
                    SwiftUI.Text("Team plan").font(.headline)
                    SwiftUI.Text("Selected workspace coverage").font(.caption)
                }
            }.frame(width: 240))
        case "component-carousel":
            return SwiftUI.AnyView(SwiftUI.HStack(spacing: 10) {
                IconButton(label: "Previous item", systemImage: "chevron.left", action: {})
                Carousel(itemCount: 3, selectedIndex: 1) { _ in
                    SwiftUI.Text("Theme fixture")
                        .font(.headline)
                        .frame(width: 220, height: 112)
                        .background(SwiftUI.Color.secondary.opacity(0.12))
                        .clipShape(SwiftUI.RoundedRectangle(cornerRadius: 12, style: .circular))
                }
                IconButton(label: "Next item", systemImage: "chevron.right", action: {})
            })
        case "component-citation":
            return SwiftUI.AnyView(Citation(title: "Astryx Snapshot Contract", source: "Phase 7 evidence ledger", detail: "Generated fixture coverage"))
        case "component-code-inline":
            return SwiftUI.AnyView(Code("componentRouteCounts.byCoverage"))
        case "component-calendar":
            return SwiftUI.AnyView(Astryft.Calendar(selectedDate: fixedDate, visibleMonth: fixedDate))
        case "component-checkbox-list":
            return SwiftUI.AnyView(CheckboxList(label: "Evidence checklist", items: [
                CheckboxListItem(id: "visual", label: "Visual QA", isChecked: true),
                CheckboxListItem(id: "behavior", label: "Behavior transcript", isChecked: false),
                CheckboxListItem(id: "inventory", label: "Inventory row", isChecked: true)
            ]))
        case "component-checkbox-list-item":
            return SwiftUI.AnyView(CheckboxInput(label: CheckboxListItem(id: "visual", label: "Visual QA", isChecked: true).label, value: .checked))
        case "component-date-input":
            return SwiftUI.AnyView(DateInput(label: "Release date", value: fixedDate))
        case "component-date-range-input":
            return SwiftUI.AnyView(DateRangeInput(label: "Sprint range", startDate: fixedDate, endDate: laterFixedDate)
                .frame(width: 360))
        case "component-date-time-input":
            return SwiftUI.AnyView(DateTimeInput(label: "Review window", value: fixedDate))
        case "component-input-group-text":
            return SwiftUI.AnyView(InputGroupText("https://"))
        case "component-file-input":
            return SwiftUI.AnyView(FileInput(label: "Upload", fileName: "evidence.json")
                .frame(width: 320))
        case "component-number-input":
            return SwiftUI.AnyView(NumberInput(label: "Routes promoted", value: 47))
        case "component-radio-list-item":
            return SwiftUI.AnyView(RadioList(label: "Batch", options: [RadioOption(id: "component", label: RadioListItem(id: "component", label: "Component batch").label)], selectedID: "component"))
        case "component-resize-handle":
            return SwiftUI.AnyView(ResizeHandle(axis: .horizontal))
        case "component-segmented-control":
            return SwiftUI.AnyView(SegmentedControl(items: [
                SegmentedControlItem(id: "compact", label: "Compact"),
                SegmentedControlItem(id: "comfortable", label: "Comfortable"),
                SegmentedControlItem(id: "expanded", label: "Expanded")
            ], selectedID: "comfortable"))
        case "component-segmented-control-item":
            return SwiftUI.AnyView(SegmentedControl(items: [SegmentedControlItem(id: "comfortable", label: "Comfortable")], selectedID: "comfortable"))
        case "component-multi-selector":
            return SwiftUI.AnyView(MultiSelector(label: "Teams", options: [
                SelectorOption(id: "design", label: "Design"),
                SelectorOption(id: "qa", label: "QA")
            ], selectedIDs: ["design", "qa"])
                .frame(width: 240))
        case "component-time-input":
            return SwiftUI.AnyView(TimeInput(label: "Checkpoint time", value: fixedDate))
        case "component-breadcrumb-item":
            return SwiftUI.AnyView(Breadcrumbs(items: [BreadcrumbItem(label: "Astryft", href: "/"), BreadcrumbItem(label: "Snapshots")]))
        case "component-command-palette-empty":
            return SwiftUI.AnyView(CommandPaletteEmpty("No commands found"))
        case "component-command-palette-input":
            return SwiftUI.AnyView(CommandPaletteInput(query: "theme"))
        case "component-command-palette-item":
            return SwiftUI.AnyView(CommandPaletteItemView(item: CommandPaletteItem(id: "theme", title: "Open theme switcher", shortcut: "⌘K")))
        case "component-command-palette-list":
            return SwiftUI.AnyView(CommandPaletteList(groups: [CommandPaletteGroup(title: "Commands", items: [
                CommandPaletteItem(id: "theme", title: "Open theme switcher", shortcut: "⌘K"),
                CommandPaletteItem(id: "capture", title: "Capture current fixture", shortcut: "⌘⇧P")
            ])]).frame(width: 280, alignment: .leading))
        case "component-command-palette-group":
            return SwiftUI.AnyView(CommandPaletteList(groups: [CommandPaletteGroup(title: "Commands", items: [CommandPaletteItem(id: "theme", title: "Open theme switcher")])]))
        case "component-command-palette-footer":
            return SwiftUI.AnyView(Toolbar(items: [ToolbarItemModel(id: "run", label: "Run"), ToolbarItemModel(id: "close", label: "Close")]))
        case "component-context-menu-item":
            return SwiftUI.AnyView(ContextMenu(items: [ContextMenuItem(id: "copy", label: "Copy link")]))
        case "component-dropdown-menu-item":
            return SwiftUI.AnyView(DropdownMenu(label: "Action", items: [DropdownMenuItem(id: "rename", label: "Rename")], selectedID: "rename"))
        case "component-dialog-header":
            return SwiftUI.AnyView(DialogHeader(title: "Confirm promotion", subtitle: "Evidence is ready.", showsCloseButton: true)
                .frame(width: 320, alignment: .leading))
        case "component-divider":
            return SwiftUI.AnyView(Astryft.Divider { SwiftUI.Text("Evidence") }
                .frame(width: 320))
        case "component-field-status":
            return SwiftUI.AnyView(FieldStatus(FieldStatusValue(type: .success, message: "Evidence passed."), variant: .detached)
                .frame(width: 240))
        case "component-field-label":
            return SwiftUI.AnyView(FieldLabel(label: "Repository", inputID: "repository", isRequired: true)
                .frame(width: 240))
        case "component-field":
            return SwiftUI.AnyView(Field(label: "Repository", inputID: "repository", description: "Snapshot source", width: 260) {
                TextInput(label: "Repository", value: "astryx-swift", isLabelHidden: true)
            })
        case "component-heading":
            return SwiftUI.AnyView(Heading("Component evidence", level: 2))
        case "component-icon":
            return SwiftUI.AnyView(Icon(icon: "diamond", size: .lg, color: .accent))
        case "component-item":
            return SwiftUI.AnyView(Item(title: "Snapshot row", description: "Visual QA passed") { Badge(label: "OK", variant: .success) }
                .frame(width: 300))
        case "component-center":
            return SwiftUI.AnyView(Center(width: 220, height: 96) { SwiftUI.Text("Centered").font(.headline) })
        case "component-form-layout":
            return SwiftUI.AnyView(FormLayout(columns: 2) {
                TextInput(label: "First", value: "Ava")
                TextInput(label: "Last", value: "Stone")
            }.frame(width: 320))
        case "component-grid":
            return SwiftUI.AnyView(Grid(columns: 2) {
                SwiftUI.Text("A"); SwiftUI.Text("B"); SwiftUI.Text("C"); SwiftUI.Text("D")
            }.frame(width: 240))
        case "component-grid-span":
            return SwiftUI.AnyView(Grid(columns: 2) {
                GridSpan(columns: 2) { SwiftUI.Text("Full width row") }
                SwiftUI.Text("A"); SwiftUI.Text("B")
            }.frame(width: 260))
        case "component-hstack":
            return SwiftUI.AnyView(HStack {
                Badge(label: "One", variant: .neutral)
                Badge(label: "Two", variant: .warning)
                Badge(label: "Three", variant: .success)
            }.frame(width: 320))
        case "component-vstack":
            return SwiftUI.AnyView(VStack {
                Badge(label: "One", variant: .neutral)
                Badge(label: "Two", variant: .warning)
                Badge(label: "Three", variant: .success)
            })
        case "component-section":
            return SwiftUI.AnyView(Section(variant: .muted, dividers: [.top, .bottom]) {
                SwiftUI.VStack(alignment: .leading) {
                    SwiftUI.Text("Section").font(.headline)
                    SwiftUI.Text("Muted evidence group").font(.caption)
                }
            }.frame(width: 280))
        case "component-stack-item":
            return SwiftUI.AnyView(StackItem(grow: true) { SwiftUI.Text("Growing stack item").font(.headline) }
                .frame(width: 260))
        case "component-link":
            return SwiftUI.AnyView(Link(href: "https://example.com", label: "Open evidence", hasUnderline: true, isStandalone: true) { SwiftUI.Text("Open evidence") })
        case "component-list-item":
            return SwiftUI.AnyView(Astryft.List(items: [ListItem(id: "build", title: "Build completed", description: "Snapshot generator finished.")]))
        case "component-markdown":
            return SwiftUI.AnyView(Markdown("## Release notes\nToken aliases are ready.\n- Visual QA passed").frame(width: 360, alignment: .leading))
        case "component-metadata-list":
            return SwiftUI.AnyView(MetadataList(items: [MetadataListItem(label: "Status", value: "Passed"), MetadataListItem(label: "Routes", value: "87")]).frame(width: 240))
        case "component-metadata-list-item":
            return SwiftUI.AnyView(MetadataList(items: [MetadataListItem(label: "Status", value: "Passed")]).frame(width: 220))
        case "component-more-menu":
            return SwiftUI.AnyView(MoreMenu(items: [DropdownMenuItem(id: "rename", label: "Rename"), DropdownMenuItem(id: "archive", label: "Archive")]))
        case "component-mobile-nav":
            return SwiftUI.AnyView(MobileNav(isOpen: true) { SwiftUI.VStack(alignment: .leading) { SwiftUI.Text("Overview"); SwiftUI.Text("Components") } })
        case "component-mobile-nav-toggle":
            return SwiftUI.AnyView(MobileNavToggle(isOpen: true))
        case "component-nav-heading-menu":
            return SwiftUI.AnyView(NavHeadingMenu(title: "Products", items: [DropdownMenuItem(id: "components", label: "Components")]))
        case "component-nav-icon":
            return SwiftUI.AnyView(NavIcon(systemName: "house", accessibilityLabel: "Home"))
        case "component-side-nav":
            return SwiftUI.AnyView(SideNav(sections: [SideNavSection(title: "Components", items: [SideNavItem(id: "inputs", label: "Inputs", isSelected: true), SideNavItem(id: "navigation", label: "Navigation")])]))
        case "component-side-nav-collapse-button":
            return SwiftUI.AnyView(SideNavCollapseButton(isCollapsed: false))
        case "component-side-nav-heading":
            return SwiftUI.AnyView(SideNavHeading("Components"))
        case "component-side-nav-item":
            return SwiftUI.AnyView(SideNav(sections: [SideNavSection(title: "", items: [SideNavItem(id: "inputs", label: "Inputs", isSelected: true)])]))
        case "component-side-nav-section":
            return SwiftUI.AnyView(SideNav(sections: [SideNavSection(title: "Components", items: [SideNavItem(id: "inputs", label: "Inputs"), SideNavItem(id: "navigation", label: "Navigation")])]))
        case "component-top-nav":
            return SwiftUI.AnyView(TopNav(title: "Astryft", items: [TopNavItem(id: "components", label: "Components", isSelected: true), TopNavItem(id: "docs", label: "Docs")]))
        case "component-top-nav-heading":
            return SwiftUI.AnyView(TopNavHeading("Astryft"))
        case "component-top-nav-item":
            return SwiftUI.AnyView(TopNav(title: "", items: [TopNavItem(id: "components", label: "Components", isSelected: true)]))
        case "component-top-nav-mega-menu":
            return SwiftUI.AnyView(TopNavMegaMenu(items: [TopNavMegaMenuItem(id: "components", title: "Components", description: "Inputs and navigation primitives"), TopNavMegaMenuItem(id: "templates", title: "Templates", description: "Application layouts")]).frame(width: 360))
        case "component-top-nav-mega-menu-featured-card":
            return SwiftUI.AnyView(TopNavMegaMenuFeaturedCard(title: "Featured", description: "Snapshot parity batch").frame(width: 260))
        case "component-top-nav-mega-menu-item":
            return SwiftUI.AnyView(Item(title: TopNavMegaMenuItem(id: "components", title: "Components", description: "Inputs and navigation primitives").title, description: "Inputs and navigation primitives").frame(width: 300))
        case "component-top-nav-menu":
            return SwiftUI.AnyView(TopNavMenu(label: "Resources", items: [DropdownMenuItem(id: "docs", label: "Docs")]))
        case "component-outline":
            return SwiftUI.AnyView(Outline(items: [OutlineItem(id: "overview", title: "Overview"), OutlineItem(id: "components", title: "Components", level: 1), OutlineItem(id: "templates", title: "Templates", level: 1)]))
        case "component-overflow-list":
            return SwiftUI.AnyView(OverflowList(items: ["Design", "QA", "Docs", "CLI"], maxVisible: 2))
        case "component-thumbnail":
            return SwiftUI.AnyView(Thumbnail(alt: "Preview", width: 120, height: 80) { SwiftUI.Text("Preview") })
        case "component-timestamp":
            return SwiftUI.AnyView(Timestamp(fixedDate))
        case "component-status-dot":
            return SwiftUI.AnyView(StatusDot(label: "Passed", variant: .success))
        case "component-tab":
            return SwiftUI.AnyView(TabMenu(tabs: [Tab(id: "overview", label: "Overview")], selectedID: "overview"))
        case "component-tab-menu":
            return SwiftUI.AnyView(TabMenu(tabs: [Tab(id: "overview", label: "Overview"), Tab(id: "details", label: "Details"), Tab(id: "qa", label: "QA")], selectedID: "overview"))
        case "component-text":
            return SwiftUI.AnyView(Text("Supporting text for the evidence row.", variant: .supporting))
        case "component-toolbar":
            return SwiftUI.AnyView(Toolbar(items: [ToolbarItemModel(id: "run", label: "Run"), ToolbarItemModel(id: "export", label: "Export"), ToolbarItemModel(id: "close", label: "Close")]))
        case "component-chat-message-metadata":
            return SwiftUI.AnyView(ChatMessageMetadataView(metadata: ChatMessageMetadata(author: "Astryx", timestamp: fixedDate)))
        case "component-chat-tool-calls":
            return SwiftUI.AnyView(ChatToolCalls(calls: [ChatToolCall(id: "search", name: "search", status: "running"), ChatToolCall(id: "snapshot", name: "snapshot", status: "passed")]))
        case "component-chat-tokenized-text":
            return SwiftUI.AnyView(ChatTokenizedText(text: "Promote @component evidence.", tokens: ["@component"]).frame(width: 360, alignment: .leading))
        case "component-chat-message-bubble":
            return SwiftUI.AnyView(ChatMessageBubble(message: ChatMessage(id: "assistant", role: .assistant, text: "Visual QA evidence is ready.")).frame(width: 360, alignment: .leading))
        case "component-chat-system-message":
            return SwiftUI.AnyView(ChatSystemMessage("System checkpoint saved."))
        case "component-chat-message":
            return SwiftUI.AnyView(ChatMessageList(messages: [ChatMessage(id: "user", role: .user, text: "Proceed with partial parts.", metadata: ChatMessageMetadata(author: "User", timestamp: fixedDate))]).frame(width: 360, alignment: .leading))
        case "component-chat-composer-input":
            return SwiftUI.AnyView(ChatComposerInput(value: "Ship the next batch").frame(width: 320))
        case "component-chat-composer-token-element":
            return SwiftUI.AnyView(ChatComposer(value: "", tokens: [ChatComposerTokenElement(id: "snapshot", label: "@snapshot")], canSend: false).frame(width: 320))
        case "component-chat-send-button":
            return SwiftUI.AnyView(ChatSendButton())
        case "component-chat-dictation-button":
            return SwiftUI.AnyView(ChatDictationButton())
        case "component-chat-composer":
            return SwiftUI.AnyView(ChatComposer(value: "Promote renderables", tokens: [ChatComposerTokenElement(id: "snapshot", label: "@snapshot"), ChatComposerTokenElement(id: "visual", label: "@visual")]).frame(width: 340))
        case "component-chat-composer-drawer":
            return SwiftUI.AnyView(ChatComposerDrawer(isPresented: true) {
                SwiftUI.VStack(alignment: .leading) {
                    SwiftUI.Text("Composer drawer").font(.headline)
                    SwiftUI.Text("Attach context and citations.").font(.caption)
                }
            }.frame(width: 300))
        case "component-chat-layout-scroll-button":
            return SwiftUI.AnyView(ChatLayoutScrollButton(direction: .bottom))
        case "component-chat-layout":
            return SwiftUI.AnyView(ChatLayout(messages: [
                ChatMessage(id: "assistant", role: .assistant, text: "Evidence batch rendered."),
                ChatMessage(id: "user", role: .user, text: "Proceed.")
            ], composerValue: "Next batch").frame(width: 380, alignment: .leading))
        case "component-collapsible-group":
            return SwiftUI.AnyView(CollapsibleGroup(titles: ["Visual evidence", "Behavior evidence"], defaultExpandedTitles: ["Visual evidence"]) { title in
                SwiftUI.Text(title == "Visual evidence" ? "All theme pairs passed." : "Fixture transcript captured.")
            }.frame(width: 360))
        case "component-context-menu":
            return SwiftUI.AnyView(ContextMenu(items: [ContextMenuItem(id: "copy", label: "Copy link"), ContextMenuItem(id: "promote", label: "Promote"), ContextMenuItem(id: "archive", label: "Archive")], selectedID: "promote"))
        case "component-dialog":
            return SwiftUI.AnyView(Dialog(isOpen: true, width: 360, isInline: true) {
                SwiftUI.VStack(spacing: 0) {
                    DialogHeader(title: "Confirm promotion", subtitle: "Renderables have visual and behavior evidence.")
                    DialogActions {
                        Button(label: "Cancel", variant: .secondary) {}
                        Button(label: "Promote", variant: .primary) {}
                    }
                }
            })
        case "component-hover-card":
            return SwiftUI.AnyView(HoverCard(title: "Evidence", isPresented: true) {
                SwiftUI.Text("React-vs-Swift visual QA passed.").font(.caption)
            }.frame(width: 300))
        case "component-layout":
            return SwiftUI.AnyView(Layout(spacing: .two) {
                LayoutHeader { SwiftUI.Text("Header").font(.headline) }
            } content: {
                LayoutContent { SwiftUI.Text("Content region") }
            } footer: {
                LayoutFooter { SwiftUI.Text("Footer region").font(.caption) }
            } panel: {
                LayoutPanel(width: 120) { SwiftUI.Text("Panel").font(.caption) }
            }.frame(width: 420))
        case "component-layout-header":
            return SwiftUI.AnyView(LayoutHeader { SwiftUI.Text("Header region").font(.headline) }.frame(width: 320))
        case "component-layout-content":
            return SwiftUI.AnyView(LayoutContent { SwiftUI.Text("Primary content region") }.frame(width: 320))
        case "component-layout-panel":
            return SwiftUI.AnyView(LayoutPanel(width: 160) { SwiftUI.Text("Inspector panel") })
        case "component-layout-footer":
            return SwiftUI.AnyView(LayoutFooter { SwiftUI.Text("Footer region").font(.caption) }.frame(width: 320))
        case "component-lightbox":
            return SwiftUI.AnyView(Lightbox(isPresented: true, alt: "Preview") {
                Thumbnail(alt: "Preview", width: 120, height: 80) { SwiftUI.Text("Preview") }
            }.frame(width: 320, height: 180))
        case "component-overlay":
            return SwiftUI.AnyView(Overlay(isPresented: true) {
                Card {
                    SwiftUI.VStack(alignment: .leading) {
                        SwiftUI.Text("Overlay content").font(.headline)
                        SwiftUI.Text("Dimmed surface evidence.").font(.caption)
                    }
                }.frame(width: 260)
            }.frame(width: 360, height: 200))
        case "component-power-search":
            return SwiftUI.AnyView(PowerSearch(query: "theme", filters: ["Status: passed", "Type: component"]).frame(width: 340))
        case "component-selector-option":
            return SwiftUI.AnyView(Selector(label: "Theme", options: [SelectorOption(id: "neutral", label: "Neutral light"), SelectorOption(id: "stone", label: "Stone light")], selectedID: "neutral").frame(width: 260))
        case "component-table-cell":
            return SwiftUI.AnyView(TableCell("118 implemented").frame(width: 220))
        case "component-table-header-cell":
            return SwiftUI.AnyView(TableHeaderCell("Coverage", isSorted: true).frame(width: 220))
        case "component-table-row":
            return SwiftUI.AnyView(Table(columns: [TableColumn(id: "component", label: "Component"), TableColumn(id: "state", label: "State"), TableColumn(id: "evidence", label: "Evidence")], rows: [TableRow(id: "layout", cells: ["component": "Layout", "state": "Implemented", "evidence": "Passed"])]).frame(width: 420))
        case "component-token":
            return SwiftUI.AnyView(Token(id: "visual-qa", label: "visual-qa"))
        case "component-tokenizer":
            return SwiftUI.AnyView(Tokenizer(tokens: [Token(id: "visual", label: "visual"), Token(id: "behavior", label: "behavior")], input: "parity").frame(width: 320, alignment: .leading))
        case "component-tree-list":
            return SwiftUI.AnyView(TreeList(items: [TreeItem(id: "components", label: "Components", children: [TreeItem(id: "layout", label: "Layout", children: [TreeItem(id: "panel", label: "Panel")]), TreeItem(id: "chat", label: "Chat")])]).frame(width: 300, alignment: .leading))
        case "component-base-typeahead":
            return SwiftUI.AnyView(BaseTypeahead(query: "lay", items: [TypeaheadItem(id: "layout", label: "Layout"), TypeaheadItem(id: "panel", label: "LayoutPanel")]).frame(width: 320))
        case "component-typeahead":
            return SwiftUI.AnyView(Typeahead(label: "Component", query: "type", items: [TypeaheadItem(id: "typeahead", label: "Typeahead"), TypeaheadItem(id: "item", label: "TypeaheadItem")]).frame(width: 320))
        case "component-typeahead-item":
            return SwiftUI.AnyView(BaseTypeahead(query: "item", items: [TypeaheadItem(id: "item", label: "TypeaheadItem")]).frame(width: 320))
        case "component-visually-hidden":
            return SwiftUI.AnyView(SwiftUI.HStack {
                SwiftUI.Text("Visible label").font(.headline)
                VisuallyHidden { SwiftUI.Text("Screen reader evidence") }
            })
        case "template-login-card":
            return SwiftUI.AnyView(LoginCard(email: "user@example.com", forgotPasswordHref: "https://example.com/reset"))
        case "template-dashboard":
            return SwiftUI.AnyView(DashboardTemplate())
        case "template-ai-chat":
            return SwiftUI.AnyView(AIChatTemplate())
        case "template-file-explorer":
            return SwiftUI.AnyView(FileExplorerTemplate())
        case "template-product-gallery":
            return SwiftUI.AnyView(ProductGalleryTemplate())
        case "template-settings-sidebar":
            return SwiftUI.AnyView(SettingsSidebarTemplate())
        case "template-shell-side-nav":
            return SwiftUI.AnyView(ShellSideNavTemplate())
        case "template-table":
            return SwiftUI.AnyView(TableTemplate())
        case "template-documentation":
            return SwiftUI.AnyView(DocumentationTemplate())
        case "template-editor":
            return SwiftUI.AnyView(EditorTemplate())
        case "template-payment-form":
            return SwiftUI.AnyView(PaymentFormTemplate())
        case "template-product-detail":
            return SwiftUI.AnyView(ProductDetailTemplate())
        case "template-login-split":
            return SwiftUI.AnyView(LoginSplitTemplate())
        case "template-login-sso":
            return SwiftUI.AnyView(LoginSSOTemplate())
        case "template-incident-console":
            return SwiftUI.AnyView(IncidentConsoleTemplate())
        case "template-shell-top-nav":
            return SwiftUI.AnyView(ShellTopNavTemplate())
        case "template-ai-chat-landing":
            return SwiftUI.AnyView(AIChatLandingTemplate())
        case "template-centered-hero":
            return SwiftUI.AnyView(CenteredHeroTemplate())
        case "template-classic-gallery":
            return SwiftUI.AnyView(ClassicGalleryTemplate())
        case "template-contact-form":
            return SwiftUI.AnyView(ContactFormTemplate())
        case "template-documentation-design":
            return SwiftUI.AnyView(DocumentationDesignTemplate())
        case "template-documentation-technical":
            return SwiftUI.AnyView(DocumentationTechnicalTemplate())
        case "template-gallery-hero":
            return SwiftUI.AnyView(GalleryHeroTemplate())
        case "template-table-grouped":
            return SwiftUI.AnyView(TableGroupedTemplate())
        case "template-login":
            return SwiftUI.AnyView(LoginTemplate())
        case "template-library":
            return SwiftUI.AnyView(LibraryTemplate())
        case "template-ide":
            return SwiftUI.AnyView(IDETemplate())
        case "template-kanban-board":
            return SwiftUI.AnyView(KanbanBoardTemplate())
        case "template-table-page-chart":
            return SwiftUI.AnyView(TablePageChartTemplate())
        case "template-messaging-shell":
            return SwiftUI.AnyView(MessagingShellTemplate())
        case "template-mixed-gallery":
            return SwiftUI.AnyView(MixedGalleryTemplate())
        case "template-detail-page":
            return SwiftUI.AnyView(DetailPageTemplate())
        case "template-table-page-heatmap-status":
            return SwiftUI.AnyView(TablePageHeatmapStatusTemplate())
        case "template-dashboard-portfolio":
            return SwiftUI.AnyView(DashboardPortfolioTemplate())
        case "template-table-page":
            return SwiftUI.AnyView(TablePageTemplate())
        case "template-settings-dialog":
            return SwiftUI.AnyView(SettingsDialogTemplate())
        case "template-settings-form":
            return SwiftUI.AnyView(SettingsForm())
        case "template-shell-nav":
            return SwiftUI.AnyView(ShellNavTemplate())
        case "template-table-page-shoe-store-heatmap":
            return SwiftUI.AnyView(TablePageShoeStoreHeatmapTemplate())
        case "template-side-gallery":
            return SwiftUI.AnyView(SideGalleryTemplate())
        case "template-theme-showcase":
            return SwiftUI.AnyView(ThemeShowcaseTemplate())
        case "template-form-two-column":
            return SwiftUI.AnyView(TwoColumnForm())
        default:
            throw SnapshotError.unsupportedExample(example.id)
        }
    }

    static func theme(for id: String) throws -> Theme {
        switch Theme.ID(rawValue: id) {
        case .neutralLight:
            return .neutralLight
        case .neutralDark:
            return .neutralDark
        case .stoneLight:
            return .stoneLight
        case .stoneDark:
            return .stoneDark
        case .gothicLight:
            return .gothicLight
        case .gothicDark:
            return .gothicDark
        case .matchaLight:
            return .matchaLight
        case .matchaDark:
            return .matchaDark
        case .y2kLight:
            return .y2kLight
        case .y2kDark:
            return .y2kDark
        case .butterLight:
            return .butterLight
        case .butterDark:
            return .butterDark
        case .chocolateLight:
            return .chocolateLight
        case .chocolateDark:
            return .chocolateDark
        case nil:
            throw SnapshotError.invalidManifest("unknown theme \(id)")
        }
    }

    static func colorScheme(for scheme: String) throws -> SwiftUI.ColorScheme {
        switch scheme {
        case RenderingScheme.light.rawValue:
            return .light
        case RenderingScheme.dark.rawValue:
            return .dark
        default:
            throw SnapshotError.invalidManifest("unknown rendering scheme \(scheme)")
        }
    }

    static func dynamicTypeSize(_ value: String) -> DynamicTypeSize {
        switch value {
        case "xSmall": .xSmall
        case "small": .small
        case "medium": .medium
        case "large": .large
        case "xLarge": .xLarge
        case "xxLarge": .xxLarge
        case "xxxLarge": .xxxLarge
        case "accessibility1": .accessibility1
        case "accessibility2": .accessibility2
        case "accessibility3": .accessibility3
        case "accessibility4": .accessibility4
        case "accessibility5": .accessibility5
        default: .medium
        }
    }

    static func snapshotFileName(for example: SnapshotExample, pair: SnapshotPair, contract: String) -> String {
        contract
            .replacingOccurrences(of: "<id>", with: example.id)
            .replacingOccurrences(of: "<themeVariant>", with: pair.themeVariant)
            .replacingOccurrences(of: "<scheme>", with: pair.scheme)
    }
}

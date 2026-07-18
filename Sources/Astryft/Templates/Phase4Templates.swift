import SwiftUI

private struct TemplateSurface<Content: SwiftUI.View>: SwiftUI.View {
    let title: String
    let subtitle: String?
    let width: CGFloat?
    let content: Content

    init(title: String, subtitle: String? = nil, width: CGFloat? = 420, @SwiftUI.ViewBuilder content: () -> Content) {
        self.title = title
        self.subtitle = subtitle
        self.width = width
        self.content = content()
    }

    var body: some SwiftUI.View {
        Card(width: width) {
            VStack(gap: .four) {
                VStack(gap: .one) {
                    Heading(title, level: 2)
                    if let subtitle {
                        SwiftUI.Text(subtitle).font(.body)
                    }
                }
                content
            }
        }
    }
}

private struct TemplateRow: SwiftUI.View {
    let title: String
    let detail: String

    var body: some SwiftUI.View {
        Item(title: title, description: detail)
    }
}

private struct TemplateMetric: SwiftUI.View {
    let label: String
    let value: String

    var body: some SwiftUI.View {
        Card(variant: .muted, padding: .three) {
            VStack(gap: .one) {
                SwiftUI.Text(value).font(.title3.weight(.bold))
                SwiftUI.Text(label).font(.caption)
            }
        }
    }
}

private struct TemplateTablePreview: SwiftUI.View {
    let columns: [TableColumn]
    let rows: [TableRow]

    init(rows: [TableRow]? = nil) {
        self.columns = [
            TableColumn(id: "name", label: "Name"),
            TableColumn(id: "status", label: "Status"),
            TableColumn(id: "owner", label: "Owner"),
        ]
        self.rows = rows ?? [
            TableRow(id: "1", cells: ["name": "Northwind", "status": "Active", "owner": "Ava"]),
            TableRow(id: "2", cells: ["name": "Atlas", "status": "Review", "owner": "Mina"]),
            TableRow(id: "3", cells: ["name": "Orion", "status": "Draft", "owner": "Kai"]),
        ]
    }

    var body: some SwiftUI.View {
        Table(columns: columns, rows: rows)
    }
}

private let sampleMessages: [ChatMessage] = [
    ChatMessage(id: "system", role: .system, text: "Workspace synced"),
    ChatMessage(id: "user", role: .user, text: "Summarize the latest changes"),
    ChatMessage(id: "assistant", role: .assistant, text: "Three files changed and all checks passed.", toolCalls: [ChatToolCall(id: "tool", name: "inspect", status: "complete")]),
]

private func templateThumbnail(_ title: String) -> some SwiftUI.View {
    Thumbnail(alt: title) {
        SwiftUI.Text(title.prefix(1).uppercased()).font(.headline)
    }
}

private func templateToolbar(_ labels: [String]) -> Toolbar {
    Toolbar(items: labels.map { ToolbarItemModel(id: $0.lowercased(), label: $0) })
}

private func templateSideNav(_ labels: [String]) -> SideNav {
    SideNav(sections: [
        SideNavSection(
            title: "Navigation",
            items: labels.map { SideNavItem(id: $0.lowercased(), label: $0, isSelected: $0 == labels.first) }
        )
    ])
}

public struct AIChatTemplate: SwiftUI.View {
    public let title: String
    public let messages: [ChatMessage]

    public init(title: String = "AI Chat", messages: [ChatMessage]? = nil) {
        self.title = title
        self.messages = messages ?? sampleMessages
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Assistant conversation workspace") {
            ChatLayout(messages: messages, composerValue: "Ask about this workspace")
        }
    }
}

public struct AIChatLandingTemplate: SwiftUI.View {
    public let title: String
    public let prompt: String

    public init(title: String = "Build with AI", prompt: String = "Ask Astryx to draft a workflow") {
        self.title = title
        self.prompt = prompt
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Landing page with prompt-first call to action") {
            TextInput(label: "Prompt", value: prompt, placeholder: "Describe the workflow")
            Button(label: "Start chatting", variant: .primary) {}
        }
    }
}

public struct DashboardTemplate: SwiftUI.View {
    public let title: String
    public let metrics: [(String, String)]

    public init(title: String = "Dashboard", metrics: [(String, String)] = [("Revenue", "$42k"), ("Tasks", "128"), ("Health", "98%")]) {
        self.title = title
        self.metrics = metrics
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Operational overview") {
            Grid(columns: 3, gap: .two) {
                ForEach(Array(metrics.enumerated()), id: \.offset) { _, metric in
                    TemplateMetric(label: metric.0, value: metric.1)
                }
            }
            TemplateTablePreview()
        }
    }
}

public struct LoginTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Login") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        LoginCard(title: title, email: "user@example.com", forgotPasswordHref: "https://example.com/reset")
    }
}

public struct LibraryTemplate: SwiftUI.View {
    public let title: String
    public let items: [String]

    public init(title: String = "Library", items: [String] = ["Design system", "Release notes", "API catalog"] ) {
        self.title = title
        self.items = items
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Browse saved resources") {
            OverflowList(items: items)
        }
    }
}

public struct CenteredHeroTemplate: SwiftUI.View {
    public let title: String
    public let subtitle: String

    public init(title: String = "Launch faster", subtitle: String = "Compose Astryx primitives into production screens.") {
        self.title = title
        self.subtitle = subtitle
    }

    public var body: some SwiftUI.View {
        Center {
            TemplateSurface(title: title, subtitle: subtitle, width: 520) {
                Button(label: "Get started", variant: .primary) {}
            }
        }
    }
}

public struct PaymentFormTemplate: SwiftUI.View {
    public let title: String
    public let amount: String

    public init(title: String = "Payment", amount: String = "$128.00") {
        self.title = title
        self.amount = amount
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Secure checkout details") {
            TextInput(label: "Card number", value: "4242 4242 4242 4242")
            Grid(columns: 2, gap: .two) {
                TextInput(label: "Expires", value: "12/30")
                TextInput(label: "CVC", value: "123")
            }
            Badge(label: amount, variant: .green)
            Button(label: "Pay", variant: .primary) {}
        }
    }
}

public struct ClassicGalleryTemplate: SwiftUI.View {
    public let title: String
    public let imageTitles: [String]

    public init(title: String = "Classic Gallery", imageTitles: [String] = ["Morning", "Studio", "Archive", "Launch"]) {
        self.title = title
        self.imageTitles = imageTitles
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Four-card gallery grid") {
            Grid(columns: 2, gap: .two) {
                ForEach(imageTitles, id: \.self) { item in
                    templateThumbnail(item)
                }
            }
        }
    }
}

public struct ContactFormTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Contact Form") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Collect lead and support requests") {
            TextInput(label: "Name", value: "")
            TextInput(type: .email, label: "Email", value: "")
            TextArea(label: "Message", value: "", rows: 4)
            Button(label: "Send", variant: .primary) {}
        }
    }
}

public struct DocumentationTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Documentation") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Documentation index and table of contents") {
            Outline(items: [
                OutlineItem(id: "intro", title: "Introduction"),
                OutlineItem(id: "components", title: "Components"),
                OutlineItem(id: "templates", title: "Templates"),
            ])
            Markdown("Start with the overview, then compose pages from SwiftUI primitives.")
        }
    }
}

public struct DocumentationDesignTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Documentation Design") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Design guidance catalog") {
            MetadataList(items: [
                MetadataListItem(label: "Tokens", value: "Color, shape, spacing"),
                MetadataListItem(label: "Patterns", value: "Forms, dialogs, shell"),
            ])
        }
    }
}

public struct DocumentationTechnicalTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Documentation Technical") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Technical implementation catalog") {
            CodeBlock("swift test --filter TemplateTests")
            List(items: [
                ListItem(id: "api", title: "API references", description: "Swift public mappings"),
                ListItem(id: "qa", title: "QA evidence", description: "Inventory and visual checks"),
            ])
        }
    }
}

public struct FileExplorerTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "File Explorer") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Tree, preview, and action toolbar") {
            templateToolbar(["New", "Rename", "Share"])
            TreeList(items: [
                TreeItem(id: "src", label: "Sources", children: [TreeItem(id: "templates", label: "Templates")]),
                TreeItem(id: "tests", label: "Tests"),
            ])
        }
    }
}

public struct GalleryHeroTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Gallery Hero") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Hero copy paired with featured media") {
            GalleryHeroContent()
        }
    }
}

private struct GalleryHeroContent: SwiftUI.View {
    var body: some SwiftUI.View {
        Grid(columns: 2, gap: .three) {
            VStack(gap: .two) {
                SwiftUI.Text("Curated releases for every surface")
                Button(label: "View gallery", variant: .primary) {}
            }
            templateThumbnail("Featured")
        }
    }
}

public struct TableGroupedTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Grouped Table") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Grouped rows with status metadata") {
            Badge(label: "Q3 accounts", variant: .blue)
            TemplateTablePreview()
        }
    }
}

public struct IDETemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "IDE") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Editor shell with file tree and command output") {
            Grid(columns: 2, gap: .three) {
                TreeList(items: [TreeItem(id: "app", label: "App.swift"), TreeItem(id: "theme", label: "Theme.swift")])
                CodeBlock("struct App: View {\n  var body: some View { Text(\"Astryx\") }\n}")
            }
        }
    }
}

public struct IncidentConsoleTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Incident Console") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Incident response overview") {
            Banner(status: .warning, title: "Elevated latency", description: "Checkout requests are above threshold.")
            ProgressBar(value: 0.64, label: "Mitigation", hasValueLabel: true)
            TemplateTablePreview()
        }
    }
}

public struct KanbanBoardTemplate: SwiftUI.View {
    public let title: String
    public let columns: [String]

    public init(title: String = "Kanban Board", columns: [String] = ["Todo", "Doing", "Done"]) {
        self.title = title
        self.columns = columns
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Work board columns") {
            Grid(columns: columns.count, gap: .two) {
                ForEach(columns, id: \.self) { column in
                    Card(variant: .muted, padding: .three) {
                        VStack(gap: .two) {
                            Heading(column, level: 3)
                            TemplateRow(title: "Template parity", detail: "Swift API mapping")
                        }
                    }
                }
            }
        }
    }
}

public struct LoginSplitTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Login Split") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        Grid(columns: 2, gap: .four) {
            TemplateSurface(title: "Welcome back", subtitle: "Manage your workspace", width: nil) {
                Badge(label: "Secure", variant: .green)
            }
            LoginCard(title: title, email: "user@example.com")
        }
    }
}

public struct LoginSSOTemplate: SwiftUI.View {
    public let title: String
    public let providers: [String]

    public init(title: String = "Login SSO", providers: [String] = ["GitHub", "Google", "Okta"]) {
        self.title = title
        self.providers = providers
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Single sign-on options") {
            ForEach(providers, id: \.self) { provider in
                Button(label: "Continue with \(provider)", variant: .secondary, isFullWidth: true) {}
            }
        }
    }
}

public struct TablePageChartTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Table Page Chart") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Data table with trend summary") {
            ProgressBar(value: 0.72, label: "Conversion", hasValueLabel: true)
            TemplateTablePreview()
        }
    }
}

public struct MessagingShellTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Messaging Shell") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        AppShell(navigation: { TopNavHeading(title) }, content: {
            ChatLayout(messages: sampleMessages, composerValue: "Reply")
        }, sidebar: {
            templateSideNav(["Inbox", "Archive"])
        })
    }
}

public struct MixedGalleryTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Mixed Gallery") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Gallery cards with mixed metadata") {
            Grid(columns: 3, gap: .two) {
                templateThumbnail("Cover")
                CardGridCard(title: "Release", description: "Now shipping")
                templateThumbnail("Archive")
            }
        }
    }
}

private struct CardGridCard: SwiftUI.View {
    let title: String
    let description: String

    var body: some SwiftUI.View {
        Card(variant: .muted, padding: .three) {
            TemplateRow(title: title, detail: description)
        }
    }
}

public struct DetailPageTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Detail Page") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Record detail and metadata") {
            MetadataList(items: [
                MetadataListItem(label: "Status", value: "Active"),
                MetadataListItem(label: "Owner", value: "Design systems"),
                MetadataListItem(label: "Updated", value: "Today"),
            ])
            ButtonGroup("Detail actions") {
                Button(label: "Archive", variant: .secondary) {}
                Button(label: "Edit", variant: .primary) {}
            }
        }
    }
}

public struct TablePageHeatmapStatusTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Table Page Heatmap Status") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Status table with heatmap-like badges") {
            Grid(columns: 3, gap: .one) {
                ForEach(["Low", "Medium", "High"], id: \.self) { label in
                    Badge(label: label, variant: label == "High" ? .red : .green)
                }
            }
            TemplateTablePreview()
        }
    }
}

public struct EditorTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Editor") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Page editor with preview controls") {
            TextInput(label: "Title", value: "Draft announcement")
            TextArea(label: "Body", value: "Write the launch note...", rows: 5)
            templateToolbar(["Preview", "Publish"])
        }
    }
}

public struct DashboardPortfolioTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Dashboard Portfolio") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Portfolio metrics and holdings") {
            Grid(columns: 3, gap: .two) {
                TemplateMetric(label: "Balance", value: "$81k")
                TemplateMetric(label: "Yield", value: "7.2%")
                TemplateMetric(label: "Risk", value: "Low")
            }
            ProgressBar(value: 0.58, label: "Allocation", hasValueLabel: true)
        }
    }
}

public struct ProductDetailTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Product Detail") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Commerce detail layout") {
            templateThumbnail("Product")
            MetadataList(items: [MetadataListItem(label: "Price", value: "$128"), MetadataListItem(label: "Stock", value: "In stock")])
            Button(label: "Add to cart", variant: .primary) {}
        }
    }
}

public struct ProductGalleryTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Product Gallery") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Commerce product grid") {
            Grid(columns: 3, gap: .two) {
                ForEach(["Shoes", "Bag", "Watch"], id: \.self) { item in
                    templateThumbnail(item)
                }
            }
        }
    }
}

public struct TablePageTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Table Page") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Filterable table page") {
            PowerSearch(query: "active", filters: ["Owner", "Status", "Date"])
            TemplateTablePreview()
        }
    }
}

public struct SettingsDialogTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Settings Dialog") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        Dialog(isOpen: .constant(true), isInline: true) {
            DialogHeader(title: title, subtitle: "Update workspace preferences")
            DialogContent {
                SettingsForm(title: "Workspace", email: "user@example.com", displayName: "Astryft")
            }
        }
    }
}

public struct SettingsSidebarTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Settings Sidebar") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        AppShell(navigation: { TopNavHeading(title) }, content: {
            SettingsForm(email: "user@example.com", displayName: "Astryft")
        }, sidebar: {
            templateSideNav(["Profile", "Security", "Billing"])
        })
    }
}

public struct ShellNavTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Shell Nav") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        AppShell(navigation: { TopNavHeading(title) }, content: {
            DashboardTemplate(title: "Overview")
        }, sidebar: {
            SwiftUI.EmptyView()
        })
    }
}

public struct TablePageShoeStoreHeatmapTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Shoe Store Heatmap") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Retail size availability table") {
            Grid(columns: 4, gap: .one) {
                ForEach(["7", "8", "9", "10", "11", "12", "13", "14"], id: \.self) { size in
                    Badge(label: size, variant: Int(size).map { $0 > 11 ? .orange : .green } ?? .neutral)
                }
            }
            TemplateTablePreview()
        }
    }
}

public struct SideGalleryTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Side Gallery") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        Grid(columns: 2, gap: .four) {
            TemplateSurface(title: title, subtitle: "Side-by-side media narrative", width: nil) {
                Button(label: "Explore", variant: .primary) {}
            }
            VStack(gap: .two) {
                templateThumbnail("Primary")
                templateThumbnail("Secondary")
            }
        }
    }
}

public struct ShellSideNavTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Shell Side Nav") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        AppShell(navigation: { SwiftUI.EmptyView() }, content: {
            TemplateTablePreview()
        }, sidebar: {
            templateSideNav(["Dashboard", "Reports"])
        })
    }
}

public struct TableTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Table") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Standalone data table") {
            TemplateTablePreview()
        }
    }
}

public struct ThemeShowcaseTemplate: SwiftUI.View {
    public let title: String
    public let swatches: [String]

    public init(title: String = "Theme Showcase", swatches: [String] = ["neutral", "stone", "gothic", "matcha", "y2k", "butter", "chocolate"]) {
        self.title = title
        self.swatches = swatches
    }

    public var body: some SwiftUI.View {
        TemplateSurface(title: title, subtitle: "Built-in Astryx theme families") {
            Grid(columns: 2, gap: .two) {
                ForEach(swatches, id: \.self) { swatch in
                    Badge(label: swatch, variant: .neutral)
                }
            }
        }
    }
}

public struct ShellTopNavTemplate: SwiftUI.View {
    public let title: String

    public init(title: String = "Shell Top Nav") {
        self.title = title
    }

    public var body: some SwiftUI.View {
        AppShell(navigation: { TopNavHeading(title) }, content: {
            CardGridCard(title: "Content", description: "Top navigation shell")
        }, sidebar: {
            SwiftUI.EmptyView()
        })
    }
}

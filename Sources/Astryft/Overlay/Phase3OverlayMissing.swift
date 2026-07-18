import SwiftUI

public final class ImperativeDialogState: ObservableObject {
    @Published public var isPresented: Bool
    public let title: String
    public let message: String

    public init(title: String = "", message: String = "", isPresented: Bool = false) {
        self.title = title
        self.message = message
        self.isPresented = isPresented
    }

    public func present() { isPresented = true }
    public func dismiss() { isPresented = false }
}

public func useImperativeDialog(title: String = "", message: String = "") -> ImperativeDialogState {
    ImperativeDialogState(title: title, message: message)
}

public func useImperativeAlertDialog(title: String = "", message: String = "") -> ImperativeDialogState {
    ImperativeDialogState(title: title, message: message)
}

public struct DropdownMenuItem: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String
    public let isDisabled: Bool

    public init(id: String, label: String, isDisabled: Bool = false) {
        self.id = id
        self.label = label
        self.isDisabled = isDisabled
    }
}

public struct DropdownMenu: SwiftUI.View {
    public let label: String
    public let items: [DropdownMenuItem]
    public let selectedID: String?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(label: String, items: [DropdownMenuItem], selectedID: String? = nil) {
        self.label = label
        self.items = items
        self.selectedID = selectedID
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
            Button(label: label, variant: .secondary) {}
            Card(padding: .two) {
                SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
                    ForEach(items, id: \.id) { item in
                        SwiftUI.Text(item.label)
                            .font(.caption.weight(item.id == selectedID ? .semibold : .regular))
                            .foregroundStyle(item.isDisabled ? theme.astryftColor("--color-text-disabled", fallback: .secondary) : theme.astryftColor("--color-text-primary", fallback: .primary))
                    }
                }
            }
        }
    }
}

public final class HoverCardState: ObservableObject {
    @Published public var isPresented: Bool

    public init(isPresented: Bool = false) {
        self.isPresented = isPresented
    }

    public func show() { isPresented = true }
    public func hide() { isPresented = false }
}

public func useHoverCard(isPresented: Bool = false) -> HoverCardState {
    HoverCardState(isPresented: isPresented)
}

public struct HoverCard<Content: SwiftUI.View>: SwiftUI.View {
    public let title: String
    public let isPresented: Bool
    public let content: Content

    public init(title: String, isPresented: Bool = true, @SwiftUI.ViewBuilder content: () -> Content) {
        self.title = title
        self.isPresented = isPresented
        self.content = content()
    }

    public var body: some SwiftUI.View {
        if isPresented {
            Card {
                SwiftUI.VStack(alignment: .leading) {
                    SwiftUI.Text(title).font(.headline)
                    content
                }
            }
        }
    }
}

public struct Lightbox<Content: SwiftUI.View>: SwiftUI.View {
    public let isPresented: Bool
    public let alt: String
    public let content: Content

    public init(isPresented: Bool = true, alt: String, @SwiftUI.ViewBuilder content: () -> Content) {
        self.isPresented = isPresented
        self.alt = alt
        self.content = content()
    }

    public var body: some SwiftUI.View {
        if isPresented {
            Overlay(isPresented: true) {
                content.accessibilityLabel(alt)
            }
        }
    }
}

public struct MoreMenu: SwiftUI.View {
    public let items: [DropdownMenuItem]

    public init(items: [DropdownMenuItem]) {
        self.items = items
    }

    public var body: some SwiftUI.View {
        DropdownMenu(label: "More", items: items)
    }
}

public struct Overlay<Content: SwiftUI.View>: SwiftUI.View {
    public let isPresented: Bool
    public let content: Content

    public init(isPresented: Bool = true, @SwiftUI.ViewBuilder content: () -> Content) {
        self.isPresented = isPresented
        self.content = content()
    }

    public var body: some SwiftUI.View {
        if isPresented {
            SwiftUI.ZStack {
                SwiftUI.Color.black.opacity(0.35).ignoresSafeArea()
                content
            }
        }
    }
}

public func usePopover(isPresented: Bool = false) -> HoverCardState {
    HoverCardState(isPresented: isPresented)
}

public func useToast(isPresented: Bool = false) -> HoverCardState {
    HoverCardState(isPresented: isPresented)
}

public func useTooltip(isPresented: Bool = false) -> HoverCardState {
    HoverCardState(isPresented: isPresented)
}

import SwiftUI

public enum ChatMessageRole: String, CaseIterable, Equatable, Hashable, Sendable {
    case user
    case assistant
    case system
    case tool
}

public struct ChatMessageMetadata: Equatable, Hashable, Sendable {
    public let author: String?
    public let timestamp: Date?

    public init(author: String? = nil, timestamp: Date? = nil) {
        self.author = author
        self.timestamp = timestamp
    }
}

public struct ChatToolCall: Equatable, Hashable, Sendable {
    public let id: String
    public let name: String
    public let status: String

    public init(id: String, name: String, status: String = "pending") {
        self.id = id
        self.name = name
        self.status = status
    }
}

public struct ChatMessage: Equatable, Hashable, Sendable {
    public let id: String
    public let role: ChatMessageRole
    public let text: String
    public let metadata: ChatMessageMetadata?
    public let toolCalls: [ChatToolCall]

    public init(id: String, role: ChatMessageRole, text: String, metadata: ChatMessageMetadata? = nil, toolCalls: [ChatToolCall] = []) {
        self.id = id
        self.role = role
        self.text = text
        self.metadata = metadata
        self.toolCalls = toolCalls
    }
}

public struct ChatMessageMetadataView: SwiftUI.View {
    public let metadata: ChatMessageMetadata

    public init(metadata: ChatMessageMetadata) {
        self.metadata = metadata
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack {
            if let author = metadata.author { SwiftUI.Text(author) }
            if let timestamp = metadata.timestamp { Timestamp(timestamp) }
        }
        .font(.caption)
    }
}

public struct ChatToolCalls: SwiftUI.View {
    public let calls: [ChatToolCall]

    public init(calls: [ChatToolCall]) {
        self.calls = calls
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading) {
            ForEach(calls, id: \.id) { call in
                Badge(label: "\(call.name): \(call.status)")
            }
        }
    }
}

public struct ChatTokenizedText: SwiftUI.View {
    public let text: String
    public let tokens: [String]

    public init(text: String, tokens: [String] = []) {
        self.text = text
        self.tokens = tokens
    }

    public var body: some SwiftUI.View {
        SwiftUI.Text(text)
    }
}

public struct ChatMessageBubble: SwiftUI.View {
    public let message: ChatMessage

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(message: ChatMessage) {
        self.message = message
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
            ChatTokenizedText(text: message.text)
            if !message.toolCalls.isEmpty {
                ChatToolCalls(calls: message.toolCalls)
            }
        }
        .padding(theme.spacing(.three, fallback: 12))
        .background(message.role == .user ? theme.astryftColor("--color-accent-muted", fallback: .accentColor.opacity(0.12)) : theme.astryftColor("--color-background-muted", fallback: .secondary.opacity(0.12)))
        .clipShape(SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-container", fallback: 12), style: .circular))
    }
}

public struct ChatSystemMessage: SwiftUI.View {
    public let text: String

    public init(_ text: String) {
        self.text = text
    }

    public var body: some SwiftUI.View {
        Badge(label: text, variant: .neutral)
    }
}

public struct ChatMessageList: SwiftUI.View {
    public let messages: [ChatMessage]

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(messages: [ChatMessage]) {
        self.messages = messages
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.three, fallback: 12)) {
            ForEach(messages, id: \.id) { message in
                if message.role == .system {
                    ChatSystemMessage(message.text)
                } else {
                    ChatMessageBubble(message: message)
                }
                if let metadata = message.metadata {
                    ChatMessageMetadataView(metadata: metadata)
                }
            }
        }
    }
}

public struct ChatComposerInput: SwiftUI.View {
    public let value: String
    public let placeholder: String

    public init(value: String = "", placeholder: String = "Message") {
        self.value = value
        self.placeholder = placeholder
    }

    public var body: some SwiftUI.View {
        TextArea(label: "Message", value: value, placeholder: placeholder, rows: 2)
    }
}

public struct ChatComposerTokenElement: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String

    public init(id: String, label: String) {
        self.id = id
        self.label = label
    }
}

public struct ChatSendButton: SwiftUI.View {
    public let isDisabled: Bool

    public init(isDisabled: Bool = false) {
        self.isDisabled = isDisabled
    }

    public var body: some SwiftUI.View {
        Button(label: "Send", isDisabled: isDisabled, systemImage: "paperplane.fill") {}
    }
}

public struct ChatDictationButton: SwiftUI.View {
    public let isRecording: Bool

    public init(isRecording: Bool = false) {
        self.isRecording = isRecording
    }

    public var body: some SwiftUI.View {
        IconButton(label: isRecording ? "Stop dictation" : "Start dictation", systemImage: "mic") {}
    }
}

public struct ChatComposer: SwiftUI.View {
    public let value: String
    public let tokens: [ChatComposerTokenElement]
    public let canSend: Bool

    public init(value: String = "", tokens: [ChatComposerTokenElement] = [], canSend: Bool = true) {
        self.value = value
        self.tokens = tokens
        self.canSend = canSend
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading) {
            if !tokens.isEmpty {
                OverflowList(items: tokens.map(\.label))
            }
            ChatComposerInput(value: value)
            ChatSendButton(isDisabled: !canSend)
        }
    }
}

public struct ChatComposerDrawer<Content: SwiftUI.View>: SwiftUI.View {
    public let isPresented: Bool
    public let content: Content

    public init(isPresented: Bool = true, @SwiftUI.ViewBuilder content: () -> Content) {
        self.isPresented = isPresented
        self.content = content()
    }

    public var body: some SwiftUI.View {
        if isPresented {
            Card { content }
        }
    }
}

public struct ChatLayoutScrollButton: SwiftUI.View {
    public let direction: Edge

    public init(direction: Edge = .bottom) {
        self.direction = direction
    }

    public var body: some SwiftUI.View {
        IconButton(label: "Scroll", systemImage: direction == .top ? "arrow.up" : "arrow.down") {}
    }
}

public struct ChatLayout: SwiftUI.View {
    public let messages: [ChatMessage]
    public let composerValue: String

    public init(messages: [ChatMessage], composerValue: String = "") {
        self.messages = messages
        self.composerValue = composerValue
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading) {
            ChatMessageList(messages: messages)
            ChatComposer(value: composerValue)
        }
    }
}

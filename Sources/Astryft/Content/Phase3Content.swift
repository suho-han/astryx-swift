import SwiftUI

public struct EmptyState: SwiftUI.View {
    public let title: String
    public let description: String?
    public let icon: String?
    public let actionLabel: String?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(title: String, description: String? = nil, icon: String? = nil, actionLabel: String? = nil) {
        self.title = title
        self.description = description
        self.icon = icon
        self.actionLabel = actionLabel
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(spacing: theme.spacing(.two, fallback: 8)) {
            if let icon {
                Icon(icon: icon, size: .lg, color: .secondary)
            }
            SwiftUI.Text(title).font(.headline)
            if let description {
                SwiftUI.Text(description).font(.callout)
            }
            if let actionLabel {
                SwiftUI.Text(actionLabel).font(.caption.weight(.semibold))
            }
        }
        .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
        .frame(maxWidth: .infinity)
        .padding(theme.spacing(.six, fallback: 24))
    }
}

public struct Kbd: SwiftUI.View {
    public let keys: [String]

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(keys: [String]) {
        self.keys = keys
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 6)) {
            ForEach(keys, id: \.self) { key in
                SwiftUI.Text(displayKey(key))
                    .font(theme.astryftBodyFont(size: theme.astryftSize("--text-supporting-size", fallback: 13), weight: .medium))
                    .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                    .padding(.horizontal, theme.spacing(.one, fallback: 6))
                    .frame(minWidth: theme.spacing(.five, fallback: 30), minHeight: theme.spacing(.five, fallback: 30))
                    .background(theme.astryftColor("--color-neutral", fallback: .secondary.opacity(0.08)))
                    .overlay(alignment: .bottom) {
                        SwiftUI.Rectangle()
                            .fill(theme.astryftColor("--color-border-emphasized", fallback: .secondary.opacity(0.30)))
                            .frame(height: 2)
                    }
                    .clipShape(SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-inner", fallback: 6), style: .circular))
            }
        }
    }

    private func displayKey(_ key: String) -> String {
        switch key.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() {
        case "cmd", "command", "mod":
            return "⌘"
        case "ctrl", "control":
            return "⌃"
        case "alt", "option":
            return "⌥"
        case "shift":
            return "⇧"
        case "enter":
            return "↵"
        case "escape", "esc":
            return "Esc"
        default:
            return key.uppercased()
        }
    }
}

public struct ProgressBar: SwiftUI.View {
    public let value: Double
    public let total: Double
    public let label: String?
    public let hasValueLabel: Bool

    public var fraction: Double {
        guard total > 0 else { return 0 }
        return min(max(value / total, 0), 1)
    }

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(value: Double, total: Double = 1, label: String? = nil, hasValueLabel: Bool = false) {
        self.total = max(total, 0)
        self.value = min(max(value, 0), max(total, 0))
        self.label = label
        self.hasValueLabel = hasValueLabel
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
            if let label {
                SwiftUI.HStack(alignment: .firstTextBaseline) {
                    SwiftUI.Text(label)
                        .font(theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: .medium))
                    if hasValueLabel {
                        SwiftUI.Spacer(minLength: theme.spacing(.two, fallback: 8))
                        SwiftUI.Text("\(Int((fraction * 100).rounded()))%")
                            .font(theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: .regular))
                            .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                    }
                }
            }
            SwiftUI.GeometryReader { proxy in
                SwiftUI.ZStack(alignment: .leading) {
                    SwiftUI.Capsule().fill(theme.astryftColor("--color-background-muted", fallback: .secondary.opacity(0.2)))
                    SwiftUI.Capsule().fill(theme.astryftColor("--color-accent", fallback: .accentColor))
                        .frame(width: proxy.size.width * fraction)
                }
            }
            .frame(height: theme.astryftSize("--border-width-strong", fallback: 6))
        }
    }
}

public struct Skeleton: SwiftUI.View {
    public let lines: Int
    public let width: CGFloat?
    public let height: CGFloat

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(lines: Int = 1, width: CGFloat? = nil, height: CGFloat = 12) {
        self.lines = max(lines, 1)
        self.width = width
        self.height = max(height, 1)
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
            ForEach(0..<lines, id: \.self) { _ in
                SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-inner", fallback: 6), style: .circular)
                    .fill(theme.astryftColor("--color-background-muted", fallback: .secondary.opacity(0.2)))
                    .frame(width: width, height: height)
            }
        }
    }
}

public struct Spinner: SwiftUI.View {
    public let label: String?
    public let size: AstryftControlSize

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(label: String? = nil, size: AstryftControlSize = .medium) {
        self.label = label
        self.size = size
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(spacing: theme.spacing(.two, fallback: 8)) {
            SwiftUI.ZStack {
                SwiftUI.Circle()
                    .stroke(theme.astryftColor("--color-track", fallback: .secondary.opacity(0.24)), lineWidth: 3)
                SwiftUI.Circle()
                    .trim(from: 0, to: 0.75)
                    .stroke(theme.astryftColor("--color-accent", fallback: .accentColor), style: SwiftUI.StrokeStyle(lineWidth: 3, lineCap: .round))
                    .rotationEffect(.degrees(-90))
            }
            .frame(width: 20, height: 20)
            if let label {
                SwiftUI.Text(label)
                    .font(theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: .bold))
            }
        }
    }
}

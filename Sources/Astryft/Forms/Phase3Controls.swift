import SwiftUI

public struct RadioOption: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String

    public init(id: String, label: String) {
        self.id = id
        self.label = label
    }
}

public struct RadioList: SwiftUI.View {
    public let label: String
    public let options: [RadioOption]
    public let selectedID: String?
    public let isDisabled: Bool

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(label: String, options: [RadioOption], selectedID: String? = nil, isDisabled: Bool = false) {
        self.label = label
        self.options = options
        self.selectedID = selectedID
        self.isDisabled = isDisabled
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.two, fallback: 8)) {
            SwiftUI.Text(label).font(.subheadline.weight(.semibold))
            ForEach(options, id: \.id) { option in
                SwiftUI.HStack {
                    SwiftUI.Circle()
                        .stroke(theme.astryftColor("--color-border", fallback: .secondary.opacity(0.25)), lineWidth: theme.astryftBorderWidth())
                        .overlay {
                            if option.id == selectedID {
                                SwiftUI.Circle()
                                    .fill(theme.astryftColor("--color-accent", fallback: .accentColor))
                                    .padding(4)
                            }
                        }
                        .frame(width: 18, height: 18)
                    SwiftUI.Text(option.label).font(.caption)
                }
            }
        }
        .opacity(isDisabled ? 0.64 : 1)
    }
}

public struct SelectorOption: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String

    public init(id: String, label: String) {
        self.id = id
        self.label = label
    }
}

public struct Selector: SwiftUI.View {
    public let label: String
    public let options: [SelectorOption]
    public let selectedID: String?
    public let placeholder: String?

    public var selectedOption: SelectorOption? {
        options.first { $0.id == selectedID }
    }

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(label: String, options: [SelectorOption], selectedID: String? = nil, placeholder: String? = nil) {
        self.label = label
        self.options = options
        self.selectedID = selectedID
        self.placeholder = placeholder
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
            SwiftUI.Text(label).font(.caption.weight(.semibold))
            SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 4)) {
                SwiftUI.Text(selectedOption?.label ?? placeholder ?? "")
                    .font(.caption.weight(.semibold))
                SwiftUI.Spacer(minLength: 0)
                SwiftUI.Text("⌄")
                    .font(.caption.weight(.semibold))
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .frame(height: 19)
            .padding(.horizontal, 4)
            .background(theme.astryftColor("--color-background-surface", fallback: .white))
        }
    }
}

public struct Slider: SwiftUI.View {
    public let label: String
    public let value: Double
    public let range: ClosedRange<Double>
    public let step: Double

    public var fraction: Double {
        let span = range.upperBound - range.lowerBound
        guard span > 0 else { return 0 }
        return (value - range.lowerBound) / span
    }

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(label: String, value: Double, range: ClosedRange<Double> = 0...1, step: Double = 1) {
        self.label = label
        self.range = range
        self.step = max(step, 0)
        self.value = min(max(value, range.lowerBound), range.upperBound)
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
            SwiftUI.Text(label).font(.caption.weight(.semibold))
            SwiftUI.GeometryReader { proxy in
                let usableWidth = max(proxy.size.width - 20, 0)
                SwiftUI.ZStack(alignment: .leading) {
                    SwiftUI.Capsule()
                        .fill(theme.astryftColor("--color-track", fallback: .secondary.opacity(0.24)))
                        .frame(height: 4)
                    SwiftUI.Capsule()
                        .fill(theme.astryftColor("--color-accent", fallback: .accentColor))
                        .frame(width: usableWidth * fraction, height: 4)
                    SwiftUI.Circle()
                        .fill(theme.astryftColor("--color-accent", fallback: .accentColor))
                        .frame(width: 20, height: 20)
                        .offset(x: usableWidth * fraction)
                }
                .frame(height: 20)
            }
            .frame(height: 20)
        }
    }
}

public struct Switch: SwiftUI.View {
    public let label: String
    public let isOn: Bool
    public let isDisabled: Bool

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(label: String, isOn: Bool, isDisabled: Bool = false) {
        self.label = label
        self.isOn = isOn
        self.isDisabled = isDisabled
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.two, fallback: 8)) {
            SwiftUI.ZStack(alignment: .leading) {
                SwiftUI.Capsule()
                    .fill(isOn ? theme.astryftColor("--color-accent", fallback: .accentColor) : theme.astryftColor("--color-background-gray", fallback: .secondary.opacity(0.2)))
                    .frame(width: 40, height: 24)
                SwiftUI.Circle()
                    .fill(theme.astryftColor("--color-background-surface", fallback: .white))
                    .frame(width: isOn ? 20 : 16, height: isOn ? 20 : 16)
                    .offset(x: isOn ? 14 : 4)
            }
            .frame(width: 40, height: 24)
            SwiftUI.Text(label)
                .font(theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: .regular))
        }
        .opacity(isDisabled ? 0.64 : 1)
    }
}

public struct TextArea: SwiftUI.View {
    public let label: String
    public let value: String
    public let placeholder: String?
    public let rows: Int
    public let maxLength: Int?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(label: String, value: String, placeholder: String? = nil, rows: Int = 3, maxLength: Int? = nil) {
        self.label = label
        self.placeholder = placeholder
        self.rows = max(rows, 1)
        self.maxLength = maxLength
        if let maxLength {
            self.value = String(value.prefix(max(maxLength, 0)))
        } else {
            self.value = value
        }
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
            SwiftUI.Text(label).font(.caption.weight(.semibold))
            SwiftUI.Text(value.isEmpty ? (placeholder ?? "") : value)
                .font(theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: .regular))
                .foregroundStyle(value.isEmpty ? theme.astryftColor("--color-text-secondary", fallback: .secondary) : theme.astryftColor("--color-text-primary", fallback: .primary))
                .frame(maxWidth: .infinity, minHeight: CGFloat(rows) * 20, alignment: .topLeading)
                .padding(theme.spacing(.two, fallback: 8))
                .background(theme.astryftColor("--color-background-surface", fallback: .clear))
                .overlay(
                    SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-element", fallback: 10), style: .circular)
                        .stroke(theme.astryftColor("--color-border", fallback: .secondary.opacity(0.25)), lineWidth: theme.astryftBorderWidth())
                )
            if let maxLength {
                SwiftUI.Text("\(value.count)/\(maxLength)")
                    .font(.caption)
                    .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                    .frame(maxWidth: .infinity, alignment: .trailing)
            }
        }
    }
}

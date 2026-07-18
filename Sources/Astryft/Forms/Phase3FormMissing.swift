import SwiftUI

public struct Calendar: SwiftUI.View {
    public let selectedDate: Date?
    public let visibleMonth: Date

    public init(selectedDate: Date? = nil, visibleMonth: Date = Date()) {
        self.selectedDate = selectedDate
        self.visibleMonth = visibleMonth
    }

    public var body: some SwiftUI.View {
        SwiftUI.Text(visibleMonth, format: .dateTime.year().month())
    }
}

public struct CheckboxListItem: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String
    public let isChecked: Bool

    public init(id: String, label: String, isChecked: Bool = false) {
        self.id = id
        self.label = label
        self.isChecked = isChecked
    }
}

public struct CheckboxList: SwiftUI.View {
    public let label: String
    public let items: [CheckboxListItem]
    public let isDisabled: Bool

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(label: String, items: [CheckboxListItem], isDisabled: Bool = false) {
        self.label = label
        self.items = items
        self.isDisabled = isDisabled
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.two, fallback: 8)) {
            SwiftUI.Text(label).font(.subheadline.weight(.semibold))
            ForEach(items, id: \.id) { item in
                SwiftUI.HStack(spacing: theme.spacing(.two, fallback: 8)) {
                    CheckboxInput(label: item.label, value: item.isChecked ? .checked : .unchecked)
                }
            }
        }
        .opacity(isDisabled ? 0.64 : 1)
    }
}

public struct DateInput: SwiftUI.View {
    public let label: String
    public let value: Date?
    public let placeholder: String

    public init(label: String, value: Date? = nil, placeholder: String = "Select date") {
        self.label = label
        self.value = value
        self.placeholder = placeholder
    }

    public var body: some SwiftUI.View {
        TextInput(label: label, value: .constant(displayValue), placeholder: placeholder)
    }

    public var displayValue: String {
        guard let value else { return "" }
        return value.formatted(.dateTime.year().month().day())
    }
}

public struct DateRangeInput: SwiftUI.View {
    public let label: String
    public let startDate: Date?
    public let endDate: Date?

    public init(label: String, startDate: Date? = nil, endDate: Date? = nil) {
        self.label = label
        self.startDate = startDate
        self.endDate = endDate
    }

    public var body: some SwiftUI.View {
        InputGroup(label: label) {
            DateInput(label: "Start", value: startDate)
            DateInput(label: "End", value: endDate)
        }
    }
}

public struct DateTimeInput: SwiftUI.View {
    public let label: String
    public let value: Date?

    public init(label: String, value: Date? = nil) {
        self.label = label
        self.value = value
    }

    public var body: some SwiftUI.View {
        TextInput(label: label, value: .constant(displayValue), placeholder: "Select date and time")
    }

    public var displayValue: String {
        guard let value else { return "" }
        return value.formatted(.dateTime.year().month().day().hour().minute())
    }
}

public struct InputGroup<Content: SwiftUI.View>: SwiftUI.View {
    public let label: String?
    public let content: Content

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(label: String? = nil, @SwiftUI.ViewBuilder content: () -> Content) {
        self.label = label
        self.content = content()
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
            if let label {
                SwiftUI.Text(label).font(.caption.weight(.semibold))
            }
            SwiftUI.HStack(spacing: 0) {
                content
            }
        }
    }
}

public struct InputGroupText: SwiftUI.View {
    public let text: String

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(_ text: String) {
        self.text = text
    }

    public var body: some SwiftUI.View {
        SwiftUI.Text(text)
            .font(theme.astryftBodyFont(size: theme.astryftSize("--text-body-size", fallback: 16), weight: .medium))
            .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
            .padding(.horizontal, theme.spacing(.two, fallback: 8))
            .frame(minHeight: theme.astryftSize("--size-field", fallback: 44))
            .background(theme.astryftColor("--color-background-muted", fallback: .secondary.opacity(0.12)))
    }
}

public struct FileInput: SwiftUI.View {
    public let label: String
    public let fileName: String?
    public let buttonLabel: String

    public init(label: String, fileName: String? = nil, buttonLabel: String = "Choose file") {
        self.label = label
        self.fileName = fileName
        self.buttonLabel = buttonLabel
    }

    public var body: some SwiftUI.View {
        InputGroup(label: label) {
            InputGroupText(fileName ?? "No file selected")
            Button(label: buttonLabel, variant: .secondary) {}
        }
    }
}

public struct NumberInput: SwiftUI.View {
    public let label: String
    public let value: Double?
    public let step: Double
    public let min: Double?
    public let max: Double?

    public init(label: String, value: Double? = nil, step: Double = 1, min: Double? = nil, max: Double? = nil) {
        self.label = label
        self.step = Swift.max(step, 0)
        self.min = min
        self.max = max
        if let value {
            self.value = Swift.min(Swift.max(value, min ?? value), max ?? value)
        } else {
            self.value = nil
        }
    }

    public var body: some SwiftUI.View {
        TextInput(label: label, value: .constant(displayValue), placeholder: "0")
    }

    public var displayValue: String {
        guard let value else { return "" }
        return value.rounded() == value ? String(Int(value)) : String(value)
    }
}

public struct RadioListItem: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String

    public init(id: String, label: String) {
        self.id = id
        self.label = label
    }
}

public struct ResizeHandle: SwiftUI.View {
    public let axis: Axis

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(axis: Axis = .horizontal) {
        self.axis = axis
    }

    public var body: some SwiftUI.View {
        SwiftUI.RoundedRectangle(cornerRadius: 2, style: .circular)
            .fill(theme.astryftColor("--color-border-emphasized", fallback: .secondary.opacity(0.4)))
            .frame(width: axis == .horizontal ? 4 : 32, height: axis == .horizontal ? 32 : 4)
            .accessibilityLabel("Resize")
    }
}

public final class ResizableState: ObservableObject {
    @Published public var size: CGFloat
    public let min: CGFloat
    public let max: CGFloat

    public init(size: CGFloat, min: CGFloat = 0, max: CGFloat = .infinity) {
        self.min = min
        self.max = max
        self.size = Swift.min(Swift.max(size, min), max)
    }

    public func setSize(_ size: CGFloat) {
        self.size = Swift.min(Swift.max(size, min), max)
    }
}

public func useResizable(size: CGFloat, min: CGFloat = 0, max: CGFloat = .infinity) -> ResizableState {
    ResizableState(size: size, min: min, max: max)
}

public struct SegmentedControlItem: Equatable, Hashable, Sendable {
    public let id: String
    public let label: String

    public init(id: String, label: String) {
        self.id = id
        self.label = label
    }
}

public struct SegmentedControl: SwiftUI.View {
    public let items: [SegmentedControlItem]
    public let selectedID: String?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(items: [SegmentedControlItem], selectedID: String? = nil) {
        self.items = items
        self.selectedID = selectedID
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 4)) {
            ForEach(items, id: \.id) { item in
                SwiftUI.Text(item.label)
                    .font(.caption.weight(item.id == selectedID ? .semibold : .regular))
                    .padding(.horizontal, theme.spacing(.two, fallback: 8))
                    .padding(.vertical, theme.spacing(.one, fallback: 4))
                    .background(item.id == selectedID ? theme.astryftColor("--color-accent-muted", fallback: .accentColor.opacity(0.12)) : .clear)
                    .clipShape(SwiftUI.Capsule(style: .circular))
            }
        }
        .padding(theme.spacing(.half, fallback: 2))
        .background(theme.astryftColor("--color-background-muted", fallback: .secondary.opacity(0.12)))
        .clipShape(SwiftUI.Capsule(style: .circular))
    }
}

public struct MultiSelector: SwiftUI.View {
    public let label: String
    public let options: [SelectorOption]
    public let selectedIDs: Set<String>

    public var selectedOptions: [SelectorOption] {
        options.filter { selectedIDs.contains($0.id) }
    }

    public init(label: String, options: [SelectorOption], selectedIDs: Set<String> = []) {
        self.label = label
        self.options = options
        self.selectedIDs = selectedIDs
    }

    public var body: some SwiftUI.View {
        Selector(label: label, options: options, selectedID: selectedOptions.first?.id, placeholder: selectedOptions.isEmpty ? "Choose" : selectedOptions.map(\.label).joined(separator: ", "))
    }
}

public struct TimeInput: SwiftUI.View {
    public let label: String
    public let value: Date?

    public init(label: String, value: Date? = nil) {
        self.label = label
        self.value = value
    }

    public var body: some SwiftUI.View {
        TextInput(label: label, value: .constant(displayValue), placeholder: "Select time")
    }

    public var displayValue: String {
        guard let value else { return "" }
        return value.formatted(.dateTime.hour().minute())
    }
}

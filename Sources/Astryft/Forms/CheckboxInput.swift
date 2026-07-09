import SwiftUI

public enum CheckboxInputValue: Equatable, Hashable, Sendable {
    case unchecked
    case checked
    case indeterminate

    public init(_ isChecked: Bool) {
        self = isChecked ? .checked : .unchecked
    }

    public var boolValue: Bool {
        self == .checked
    }
}

public enum CheckboxInputSize: String, CaseIterable, Equatable, Hashable, Sendable {
    case sm
    case md

    var lengthToken: String {
        switch self {
        case .sm: "--size-icon-lg"
        case .md: "--size-element-sm"
        }
    }
}

public struct CheckboxInput: SwiftUI.View {
    public let label: String
    public let isLabelHidden: Bool
    public let description: String?
    public let isLoading: Bool
    public let isDisabled: Bool
    public let disabledMessage: String?
    public let isReadOnly: Bool
    public let isOptional: Bool
    public let isRequired: Bool
    public let size: CheckboxInputSize
    public let labelIcon: String?
    public let status: FieldStatusValue?

    @SwiftUI.Binding private var value: CheckboxInputValue
    private let changeAction: ((Bool) -> Void)?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        label: String,
        value: SwiftUI.Binding<CheckboxInputValue>,
        isLabelHidden: Bool = false,
        description: String? = nil,
        isLoading: Bool = false,
        isDisabled: Bool = false,
        disabledMessage: String? = nil,
        isReadOnly: Bool = false,
        isOptional: Bool = false,
        isRequired: Bool = false,
        size: CheckboxInputSize = .md,
        labelIcon: String? = nil,
        status: FieldStatusValue? = nil,
        changeAction: ((Bool) -> Void)? = nil
    ) {
        self.label = label
        self._value = value
        self.isLabelHidden = isLabelHidden
        self.description = description
        self.isLoading = isLoading
        self.isDisabled = isDisabled
        self.disabledMessage = disabledMessage
        self.isReadOnly = isReadOnly
        self.isOptional = isOptional
        self.isRequired = isRequired
        self.size = size
        self.labelIcon = labelIcon
        self.status = status
        self.changeAction = changeAction
    }

    public init(
        label: String,
        value: CheckboxInputValue,
        isLabelHidden: Bool = false,
        description: String? = nil,
        isLoading: Bool = false,
        isDisabled: Bool = false,
        disabledMessage: String? = nil,
        isReadOnly: Bool = false,
        isOptional: Bool = false,
        isRequired: Bool = false,
        size: CheckboxInputSize = .md,
        labelIcon: String? = nil,
        status: FieldStatusValue? = nil,
        changeAction: ((Bool) -> Void)? = nil
    ) {
        self.init(
            label: label,
            value: .constant(value),
            isLabelHidden: isLabelHidden,
            description: description,
            isLoading: isLoading,
            isDisabled: isDisabled,
            disabledMessage: disabledMessage,
            isReadOnly: isReadOnly,
            isOptional: isOptional,
            isRequired: isRequired,
            size: size,
            labelIcon: labelIcon,
            status: status,
            changeAction: changeAction
        )
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.one, fallback: 4)) {
            SwiftUI.Button(action: toggle) {
                SwiftUI.HStack(alignment: .top, spacing: theme.spacing(.two, fallback: 8)) {
                    marker

                    SwiftUI.VStack(alignment: .leading, spacing: theme.spacing(.half, fallback: 2)) {
                        FieldLabel(
                            label: label,
                            inputID: label,
                            isLabelHidden: isLabelHidden,
                            isDisabled: isDisabled,
                            isOptional: isOptional,
                            isRequired: isRequired,
                            labelIcon: labelIcon
                        )

                        if let description {
                            SwiftUI.Text(description)
                                .font(.caption)
                                .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                        }
                    }
                }
            }
            .buttonStyle(.plain)
            .disabled(isDisabled || isLoading || isReadOnly)
            .opacity(isDisabled ? 0.64 : 1)
            .help(disabledMessage ?? "")
            .accessibilityLabel(label)
            .accessibilityAddTraits(value == .checked ? .isSelected : [])

            if let status {
                FieldStatus(status, variant: .detached)
            }
        }
    }

    private var marker: some SwiftUI.View {
        SwiftUI.ZStack {
            SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-inner", fallback: 6), style: .continuous)
                .fill(value == .unchecked ? theme.astryftColor("--color-background-surface", fallback: .clear) : theme.astryftColor("--color-accent", fallback: .accentColor))
                .overlay(
                    SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-inner", fallback: 6), style: .continuous)
                        .stroke(borderColor, lineWidth: theme.astryftBorderWidth())
                )

            if isLoading {
                SwiftUI.ProgressView()
                    .controlSize(.mini)
                    .tint(theme.astryftColor("--color-on-accent", fallback: .white))
            } else if value == .checked {
                Icon(icon: "check", size: .xsm, color: .inherit)
                    .foregroundStyle(theme.astryftColor("--color-on-accent", fallback: .white))
            } else if value == .indeterminate {
                SwiftUI.Rectangle()
                    .fill(theme.astryftColor("--color-on-accent", fallback: .white))
                    .frame(width: markerLength * 0.48, height: theme.astryftBorderWidth(fallback: 2))
            }
        }
        .frame(width: markerLength, height: markerLength)
    }

    private var markerLength: CGFloat {
        switch size {
        case .sm: 18
        case .md: 22
        }
    }

    private var borderColor: SwiftUI.Color {
        if let status {
            return theme.astryftColor(status.type.status.borderToken, fallback: .secondary.opacity(0.25))
        }
        return theme.astryftColor("--color-border", fallback: .secondary.opacity(0.25))
    }

    private func toggle() {
        guard !isDisabled, !isLoading, !isReadOnly else { return }
        let next = value == .checked ? CheckboxInputValue.unchecked : .checked
        value = next
        changeAction?(next.boolValue)
    }
}

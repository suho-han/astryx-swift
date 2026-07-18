import SwiftUI

public enum TextInputType: String, CaseIterable, Equatable, Hashable, Sendable {
    case text
    case password
    case email
}

public struct TextInput: SwiftUI.View {
    public let type: TextInputType
    public let label: String
    public let size: AstryftControlSize
    public let isLabelHidden: Bool
    public let description: String?
    public let isOptional: Bool
    public let isRequired: Bool
    public let isDisabled: Bool
    public let disabledMessage: String?
    public let isLoading: Bool
    public let placeholder: String?
    public let labelTooltip: String?
    public let startIcon: String?
    public let status: FieldStatusValue?
    public let hasClear: Bool
    public let hasAutoFocus: Bool
    public let htmlName: String?
    public let width: CGFloat?

    @SwiftUI.Binding private var value: String
    private let changeAction: ((String) -> Void)?

    @SwiftUI.Environment(\.astryftTheme) private var theme
    @SwiftUI.Environment(\.astryftSnapshotRendering) private var isSnapshotRendering

    public init(
        type: TextInputType = .text,
        label: String,
        value: SwiftUI.Binding<String>,
        size: AstryftControlSize = .medium,
        isLabelHidden: Bool = false,
        description: String? = nil,
        isOptional: Bool = false,
        isRequired: Bool = false,
        isDisabled: Bool = false,
        disabledMessage: String? = nil,
        isLoading: Bool = false,
        placeholder: String? = nil,
        labelTooltip: String? = nil,
        startIcon: String? = nil,
        status: FieldStatusValue? = nil,
        hasClear: Bool = false,
        hasAutoFocus: Bool = false,
        htmlName: String? = nil,
        width: CGFloat? = nil,
        changeAction: ((String) -> Void)? = nil
    ) {
        self.type = type
        self.label = label
        self._value = value
        self.size = size
        self.isLabelHidden = isLabelHidden
        self.description = description
        self.isOptional = isOptional
        self.isRequired = isRequired
        self.isDisabled = isDisabled
        self.disabledMessage = disabledMessage
        self.isLoading = isLoading
        self.placeholder = placeholder
        self.labelTooltip = labelTooltip
        self.startIcon = startIcon
        self.status = status
        self.hasClear = hasClear
        self.hasAutoFocus = hasAutoFocus
        self.htmlName = htmlName
        self.width = width
        self.changeAction = changeAction
    }

    public init(
        type: TextInputType = .text,
        label: String,
        value: String,
        size: AstryftControlSize = .medium,
        isLabelHidden: Bool = false,
        description: String? = nil,
        isOptional: Bool = false,
        isRequired: Bool = false,
        isDisabled: Bool = false,
        disabledMessage: String? = nil,
        isLoading: Bool = false,
        placeholder: String? = nil,
        labelTooltip: String? = nil,
        startIcon: String? = nil,
        status: FieldStatusValue? = nil,
        hasClear: Bool = false,
        hasAutoFocus: Bool = false,
        htmlName: String? = nil,
        width: CGFloat? = nil,
        changeAction: ((String) -> Void)? = nil
    ) {
        self.init(
            type: type,
            label: label,
            value: .constant(value),
            size: size,
            isLabelHidden: isLabelHidden,
            description: description,
            isOptional: isOptional,
            isRequired: isRequired,
            isDisabled: isDisabled,
            disabledMessage: disabledMessage,
            isLoading: isLoading,
            placeholder: placeholder,
            labelTooltip: labelTooltip,
            startIcon: startIcon,
            status: status,
            hasClear: hasClear,
            hasAutoFocus: hasAutoFocus,
            htmlName: htmlName,
            width: width,
            changeAction: changeAction
        )
    }

    public var body: some SwiftUI.View {
        Field(
            label: label,
            inputID: htmlName ?? label,
            isLabelHidden: isLabelHidden,
            isDisabled: isDisabled,
            description: description,
            isOptional: isOptional,
            isRequired: isRequired,
            labelTooltip: labelTooltip,
            status: status,
            statusVariant: .attached,
            width: width
        ) {
            inputShell
        }
    }

    private var inputShell: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.two, fallback: 8)) {
            if let startIcon {
                Icon(icon: startIcon, size: .sm, color: .secondary)
            }

            inputField
                .frame(maxWidth: width == nil ? nil : .infinity, alignment: .leading)

            if isLoading {
                SwiftUI.ProgressView()
                    .controlSize(size.progressControlSize)
            } else if let status {
                Icon(icon: statusIconName(for: status.type), size: .md, color: statusIconColor(for: status.type))
            } else if hasClear, !value.isEmpty {
                SwiftUI.Button(action: clearValue) {
                    Icon(icon: "close", size: .sm, color: .secondary)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("Clear \(label)")
            }
        }
        .padding(.horizontal, theme.astryftSpacing(size.horizontalPaddingToken, fallback: 12))
        .frame(minHeight: theme.astryftSize(size.elementToken, fallback: 32))
        .background(theme.astryftColor("--color-background-surface", fallback: .clear))
        .overlay(
            SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-element", fallback: 10), style: .circular)
                .stroke(borderColor, lineWidth: theme.astryftBorderWidth())
        )
        .clipShape(SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-element", fallback: 10), style: .circular))
        .opacity(isDisabled ? 0.64 : 1)
        .disabled(isDisabled || isLoading)
        .help(disabledMessage ?? "")
    }

    @SwiftUI.ViewBuilder
    private var inputField: some SwiftUI.View {
        if isSnapshotRendering {
            SwiftUI.Text(snapshotText)
                .font(.system(size: theme.astryftSize("--text-body-size", fallback: 14)))
                .foregroundStyle(snapshotTextColor)
                .lineLimit(1)
        } else if type == .password {
            SwiftUI.SecureField(placeholder ?? "", text: $value)
                .textFieldStyle(.plain)
                .onChange(of: value) { _, newValue in changeAction?(newValue) }
        } else {
            SwiftUI.TextField(placeholder ?? "", text: $value)
                .textFieldStyle(.plain)
                .autocorrectionDisabled(type == .email)
                .onChange(of: value) { _, newValue in changeAction?(newValue) }
        }
    }

    private var snapshotText: String {
        if type == .password, !value.isEmpty {
            return String(repeating: "•", count: max(8, value.count))
        }

        return value.isEmpty ? (placeholder ?? "") : value
    }

    private var snapshotTextColor: SwiftUI.Color {
        value.isEmpty
            ? theme.astryftColor("--color-text-secondary", fallback: .secondary)
            : theme.astryftColor("--color-text-primary", fallback: .primary)
    }

    private func statusIconName(for type: FieldStatusType) -> String {
        switch type {
        case .error: "error"
        case .warning: "warning"
        case .success: "success"
        case .info: "info"
        }
    }

    private func statusIconColor(for type: FieldStatusType) -> IconColor {
        switch type {
        case .error: .error
        case .warning: .warning
        case .success: .success
        case .info: .accent
        }
    }

    private var borderColor: SwiftUI.Color {
        guard let status else {
            return theme.astryftColor("--color-border-emphasized", fallback: .secondary.opacity(0.25))
        }

        return statusInputColor(for: status.type)
    }

    private func statusInputColor(for type: FieldStatusType) -> SwiftUI.Color {
        switch theme.astryftThemeFamily {
        case .stone:
            switch type {
            case .success:
                return theme.astryftColor("--color-success", fallback: .secondary.opacity(0.25))
            case .warning:
                return theme.id == .stoneDark
                    ? SwiftUI.Color(red: 187.0 / 255.0, green: 170.0 / 255.0, blue: 129.0 / 255.0)
                    : SwiftUI.Color(red: 159.0 / 255.0, green: 143.0 / 255.0, blue: 104.0 / 255.0)
            case .error:
                return theme.id == .stoneDark
                    ? SwiftUI.Color(red: 192.0 / 255.0, green: 165.0 / 255.0, blue: 161.0 / 255.0)
                    : SwiftUI.Color(red: 165.0 / 255.0, green: 139.0 / 255.0, blue: 134.0 / 255.0)
            case .info:
                return theme.astryftColor("--color-accent", fallback: .secondary.opacity(0.25))
            }
        case .butter:
            switch type {
            case .success:
                return SwiftUI.Color(red: 145.0 / 255.0, green: 209.0 / 255.0, blue: 67.0 / 255.0)
            case .warning:
                return SwiftUI.Color(red: 1, green: 197.0 / 255.0, blue: 2.0 / 255.0)
            case .error:
                return SwiftUI.Color(red: 252.0 / 255.0, green: 71.0 / 255.0, blue: 59.0 / 255.0)
            case .info:
                return theme.astryftColor("--color-accent", fallback: .secondary.opacity(0.25))
            }
        default:
            switch type {
            case .info:
                return theme.astryftColor("--color-accent", fallback: .secondary.opacity(0.25))
            case .warning:
                return theme.astryftColor("--color-warning", fallback: .secondary.opacity(0.25))
            case .error:
                return theme.astryftColor("--color-error", fallback: .secondary.opacity(0.25))
            case .success:
                return theme.astryftColor("--color-success", fallback: .secondary.opacity(0.25))
            }
        }
    }

    private func clearValue() {
        value = ""
        changeAction?(value)
    }
}

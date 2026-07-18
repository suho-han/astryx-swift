import SwiftUI

public enum FieldStatusType: String, CaseIterable, Equatable, Hashable, Sendable {
    case error
    case warning
    case success
    case info

    var status: AstryftStatus {
        switch self {
        case .error: .error
        case .warning: .warning
        case .success: .success
        case .info: .info
        }
    }
}

public enum FieldStatusVariant: String, CaseIterable, Equatable, Hashable, Sendable {
    case attached
    case detached
}

public struct FieldStatusValue: Equatable, Hashable, Sendable {
    public let type: FieldStatusType
    public let message: String?

    public init(type: FieldStatusType, message: String? = nil) {
        self.type = type
        self.message = message
    }
}

public struct FieldStatus: SwiftUI.View {
    public let status: FieldStatusValue
    public let variant: FieldStatusVariant

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(_ status: FieldStatusValue, variant: FieldStatusVariant = .attached) {
        self.status = status
        self.variant = variant
    }

    public var body: some SwiftUI.View {
        if let message = status.message, !message.isEmpty {
            SwiftUI.Text(message)
                .font(.system(size: theme.astryftSize("--text-supporting-size", fallback: 12), weight: .regular))
                .foregroundStyle(statusForegroundColor)
                .padding(.horizontal, theme.spacing(.two, fallback: 8))
                .padding(.vertical, theme.spacing(.two, fallback: 8))
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(statusBackgroundColor)
                .clipShape(statusShape)
                .padding(.top, variant == .detached ? theme.spacing(.one, fallback: 4) : 0)
        }
    }

    private var statusShape: some SwiftUI.Shape {
        if variant == .attached {
            SwiftUI.UnevenRoundedRectangle(
                topLeadingRadius: 0,
                bottomLeadingRadius: theme.astryftRadius("--radius-element", fallback: 10),
                bottomTrailingRadius: theme.astryftRadius("--radius-element", fallback: 10),
                topTrailingRadius: 0,
                style: .continuous
            )
        } else {
            SwiftUI.UnevenRoundedRectangle(
                topLeadingRadius: theme.astryftRadius("--radius-inner", fallback: 6),
                bottomLeadingRadius: theme.astryftRadius("--radius-inner", fallback: 6),
                bottomTrailingRadius: theme.astryftRadius("--radius-inner", fallback: 6),
                topTrailingRadius: theme.astryftRadius("--radius-inner", fallback: 6),
                style: .continuous
            )
        }
    }

    private var statusForegroundColor: SwiftUI.Color {
        switch theme.astryftThemeFamily {
        case .butter:
            switch status.type {
            case .error:
                return .white
            case .warning, .success:
                return SwiftUI.Color(red: 29.0 / 255.0, green: 28.0 / 255.0, blue: 17.0 / 255.0)
            case .info:
                return theme.astryftColor(status.type.status.foregroundToken, fallback: .primary)
            }
        default:
            return theme.astryftColor(status.type.status.foregroundToken, fallback: .primary)
        }
    }

    private var statusBackgroundColor: SwiftUI.Color {
        switch theme.astryftThemeFamily {
        case .stone:
            return themedBackgroundHue(fallback: status.type.status.backgroundToken)
        case .butter:
            return butterStatusBackgroundColor
        default:
            return theme.astryftColor(status.type.status.backgroundToken, fallback: .clear)
        }
    }

    private var statusBorderColor: SwiftUI.Color {
        switch theme.astryftThemeFamily {
        case .butter:
            return butterStatusBackgroundColor
        default:
            return theme.astryftColor(status.type.status.borderToken, fallback: .secondary.opacity(0.25))
        }
    }

    private func themedBackgroundHue(fallback: String) -> SwiftUI.Color {
        switch status.type {
        case .info:
            return theme.astryftColor("--color-background-blue", fallback: theme.astryftColor(fallback, fallback: .clear))
        case .warning:
            return theme.astryftColor("--color-background-yellow", fallback: theme.astryftColor(fallback, fallback: .clear))
        case .error:
            return theme.astryftColor("--color-background-red", fallback: theme.astryftColor(fallback, fallback: .clear))
        case .success:
            return theme.astryftColor("--color-background-green", fallback: theme.astryftColor(fallback, fallback: .clear))
        }
    }

    private var butterStatusBackgroundColor: SwiftUI.Color {
        switch status.type {
        case .info:
            return theme.astryftColor(status.type.status.backgroundToken, fallback: .clear)
        case .success:
            return SwiftUI.Color(red: 145.0 / 255.0, green: 209.0 / 255.0, blue: 67.0 / 255.0)
        case .warning:
            return SwiftUI.Color(red: 1, green: 197.0 / 255.0, blue: 2.0 / 255.0)
        case .error:
            return SwiftUI.Color(red: 252.0 / 255.0, green: 71.0 / 255.0, blue: 59.0 / 255.0)
        }
    }
}

public struct FieldLabel: SwiftUI.View {
    public let label: String
    public let inputID: String
    public let isLabelHidden: Bool
    public let isDisabled: Bool
    public let isOptional: Bool
    public let isRequired: Bool
    public let labelIcon: String?
    public let labelTooltip: String?

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        label: String,
        inputID: String,
        isLabelHidden: Bool = false,
        isDisabled: Bool = false,
        isOptional: Bool = false,
        isRequired: Bool = false,
        labelIcon: String? = nil,
        labelTooltip: String? = nil
    ) {
        self.label = label
        self.inputID = inputID
        self.isLabelHidden = isLabelHidden
        self.isDisabled = isDisabled
        self.isOptional = isOptional
        self.isRequired = isRequired
        self.labelIcon = labelIcon
        self.labelTooltip = labelTooltip
    }

    public var body: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.spacing(.one, fallback: 4)) {
            if let labelIcon {
                Icon(icon: labelIcon, size: .xsm, color: isDisabled ? .disabled : .secondary)
            }

            SwiftUI.Text(label)
                .font(.system(size: theme.astryftSize("--text-label-size", fallback: 14), weight: .medium))

            if isRequired {
                SwiftUI.Text("· Required")
                    .font(.system(size: theme.astryftSize("--text-supporting-size", fallback: 12), weight: .regular))
                    .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
            } else if isOptional {
                SwiftUI.Text("Optional")
                    .font(.system(size: theme.astryftSize("--text-supporting-size", fallback: 12), weight: .regular))
                    .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
            }

            if labelTooltip != nil {
                Icon(icon: "info", size: .xsm, color: .secondary)
            }
        }
        .foregroundStyle(theme.astryftColor(isDisabled ? "--color-text-disabled" : "--color-text-primary", fallback: .primary))
        .frame(maxWidth: .infinity, alignment: .leading)
        .opacity(isLabelHidden ? 0 : 1)
        .accessibilityLabel(label)
    }
}

public struct Field<Content: SwiftUI.View>: SwiftUI.View {
    public let label: String
    public let inputID: String
    public let isLabelHidden: Bool
    public let isDisabled: Bool
    public let description: String?
    public let descriptionID: String?
    public let isOptional: Bool
    public let isRequired: Bool
    public let labelIcon: String?
    public let labelTooltip: String?
    public let status: FieldStatusValue?
    public let statusVariant: FieldStatusVariant
    public let width: CGFloat?

    private let content: Content

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        label: String,
        inputID: String,
        isLabelHidden: Bool = false,
        isDisabled: Bool = false,
        description: String? = nil,
        descriptionID: String? = nil,
        isOptional: Bool = false,
        isRequired: Bool = false,
        labelIcon: String? = nil,
        labelTooltip: String? = nil,
        status: FieldStatusValue? = nil,
        statusVariant: FieldStatusVariant = .attached,
        width: CGFloat? = nil,
        @SwiftUI.ViewBuilder content: () -> Content
    ) {
        self.label = label
        self.inputID = inputID
        self.isLabelHidden = isLabelHidden
        self.isDisabled = isDisabled
        self.description = description
        self.descriptionID = descriptionID
        self.isOptional = isOptional
        self.isRequired = isRequired
        self.labelIcon = labelIcon
        self.labelTooltip = labelTooltip
        self.status = status
        self.statusVariant = statusVariant
        self.width = width
        self.content = content()
    }

    public var body: some SwiftUI.View {
        SwiftUI.VStack(alignment: .leading, spacing: 0) {
            FieldLabel(
                label: label,
                inputID: inputID,
                isLabelHidden: isLabelHidden,
                isDisabled: isDisabled,
                isOptional: isOptional,
                isRequired: isRequired,
                labelIcon: labelIcon,
                labelTooltip: labelTooltip
            )

            if let description {
                SwiftUI.Text(description)
                    .font(.system(size: theme.astryftSize("--text-supporting-size", fallback: 12), weight: .regular))
                    .foregroundStyle(theme.astryftColor("--color-text-secondary", fallback: .secondary))
                    .accessibilityIdentifier(descriptionID ?? "")
                    .padding(.top, theme.spacing(.one, fallback: 4))
            }

            content
                .disabled(isDisabled)
                .padding(.top, theme.spacing(.one, fallback: 4))

            if let status {
                FieldStatus(status, variant: statusVariant)
            }
        }
        .frame(width: width, alignment: .leading)
    }
}

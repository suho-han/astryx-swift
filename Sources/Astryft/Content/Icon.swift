import SwiftUI

public enum IconSize: String, CaseIterable, Equatable, Hashable, Sendable {
    case xsm
    case sm
    case md
    case lg

    var pointSize: CGFloat {
        switch self {
        case .xsm: 12
        case .sm: 14
        case .md: 18
        case .lg: 22
        }
    }
}

public enum IconColor: String, CaseIterable, Equatable, Hashable, Sendable {
    case primary
    case secondary
    case tertiary
    case disabled
    case accent
    case success
    case error
    case warning
    case inherit

    var token: String? {
        switch self {
        case .primary: "--color-icon-primary"
        case .secondary: "--color-icon-secondary"
        case .tertiary: "--color-icon-gray"
        case .disabled: "--color-icon-disabled"
        case .accent: "--color-icon-accent"
        case .success: "--color-success"
        case .error: "--color-error"
        case .warning: "--color-warning"
        case .inherit: nil
        }
    }
}

public struct Icon: SwiftUI.View {
    public let icon: String
    public let color: IconColor
    public let size: IconSize

    @SwiftUI.Environment(\.astryftTheme) private var theme


    public init(icon: String, size: IconSize = .md, color: IconColor = .inherit) {
        self.icon = icon
        self.color = color
        self.size = size
    }

    public var body: some SwiftUI.View {
        SwiftUI.Image(systemName: systemImageName)
            .font(.system(size: size.pointSize, weight: .medium))
            .foregroundStyle(foregroundColor)
            .frame(width: size.pointSize, height: size.pointSize)
            .accessibilityHidden(true)
    }

    private var foregroundColor: SwiftUI.Color {
        guard let token = color.token else {
            return theme.astryftColor("--color-icon-primary", fallback: .primary)
        }
        return theme.astryftColor(token, fallback: .primary)
    }

    private var systemImageName: String {
        switch icon {
        case "close": "xmark"
        case "chevronDown": "chevron.down"
        case "chevronLeft": "chevron.left"
        case "chevronRight": "chevron.right"
        case "check", "success": "checkmark"
        case "error": "xmark.circle.fill"
        case "warning": "exclamationmark.triangle.fill"
        case "info": "info.circle.fill"
        case "calendar": "calendar"
        case "clock": "clock"
        case "externalLink": "arrow.up.right"
        case "menu": "line.3.horizontal"
        case "moreHorizontal": "ellipsis"
        case "search": "magnifyingglass"
        case "arrowUp": "arrow.up"
        case "arrowDown": "arrow.down"
        case "arrowsUpDown": "arrow.up.arrow.down"
        case "funnel": "line.3.horizontal.decrease.circle"
        case "eyeSlash": "eye.slash"
        case "viewColumns": "rectangle.split.3x1"
        case "copy": "doc.on.doc"
        case "checkDouble": "checkmark.seal"
        case "wrench": "wrench"
        case "stop": "stop.circle"
        case "microphone": "mic"
        default: icon
        }
    }
}

import SwiftUI

public enum AstryftStatus: String, CaseIterable, Equatable, Hashable, Sendable {
    case info
    case warning
    case error
    case success

    var foregroundToken: String {
        switch self {
        case .info: "--color-text-blue"
        case .warning: "--color-text-yellow"
        case .error: "--color-text-red"
        case .success: "--color-text-green"
        }
    }

    var backgroundToken: String {
        switch self {
        case .info: "--color-background-blue"
        case .warning: "--color-warning-muted"
        case .error: "--color-error-muted"
        case .success: "--color-success-muted"
        }
    }

    var borderToken: String {
        switch self {
        case .info: "--color-border-blue"
        case .warning: "--color-border-yellow"
        case .error: "--color-border-red"
        case .success: "--color-border-green"
        }
    }
}

public enum AstryftNamedColor: String, CaseIterable, Equatable, Hashable, Sendable {
    case blue
    case cyan
    case gray
    case green
    case orange
    case pink
    case purple
    case red
    case teal
    case yellow

    var backgroundToken: String { "--color-background-\(rawValue)" }
    var textToken: String { "--color-text-\(rawValue)" }
    var iconToken: String { "--color-icon-\(rawValue)" }
    var borderToken: String { "--color-border-\(rawValue)" }
}

extension Theme {
    func astryftBorderWidth(fallback: CGFloat = 1) -> CGFloat {
        astryftSize("--border-width", fallback: fallback)
    }
}
enum AstryftThemeFamily: String, Equatable, Sendable {
    case neutral
    case stone
    case gothic
    case matcha
    case y2k
    case butter
    case chocolate
}


extension Theme {
    var astryftThemeFamily: AstryftThemeFamily {
        switch id {
        case .neutralLight, .neutralDark:
            return .neutral
        case .stoneLight, .stoneDark:
            return .stone
        case .gothicLight, .gothicDark:
            return .gothic
        case .matchaLight, .matchaDark:
            return .matcha
        case .y2kLight, .y2kDark:
            return .y2k
        case .butterLight, .butterDark:
            return .butter
        case .chocolateLight, .chocolateDark:
            return .chocolate
        }
    }
}

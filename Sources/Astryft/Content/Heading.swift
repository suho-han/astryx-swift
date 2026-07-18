import SwiftUI

public enum HeadingType: String, CaseIterable, Equatable, Hashable, Sendable {
    case display1 = "display-1"
    case display2 = "display-2"
    case display3 = "display-3"
}

public enum TextJustify: String, CaseIterable, Equatable, Hashable, Sendable {
    case start
    case center
    case end

    var alignment: SwiftUI.TextAlignment {
        switch self {
        case .start: .leading
        case .center: .center
        case .end: .trailing
        }
    }

    var frameAlignment: SwiftUI.Alignment {
        switch self {
        case .start: .leading
        case .center: .center
        case .end: .trailing
        }
    }
}

public enum TextColor: String, CaseIterable, Equatable, Hashable, Sendable {
    case primary
    case secondary
    case disabled
    case accent
    case success
    case error
    case warning

    var token: String {
        switch self {
        case .primary: "--color-text-primary"
        case .secondary: "--color-text-secondary"
        case .disabled: "--color-text-disabled"
        case .accent: "--color-text-accent"
        case .success: "--color-success"
        case .error: "--color-error"
        case .warning: "--color-warning"
        }
    }
}

public struct Heading: SwiftUI.View {
    public let level: Int
    public let type: HeadingType?
    public let accessibilityLevel: Int?
    public let color: TextColor
    public let maxLines: Int
    public let justify: TextJustify
    public let hasStrikethrough: Bool
    public let text: String

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        _ text: String,
        level: Int,
        type: HeadingType? = nil,
        accessibilityLevel: Int? = nil,
        color: TextColor = .primary,
        maxLines: Int = 0,
        justify: TextJustify = .start,
        hasStrikethrough: Bool = false
    ) {
        self.text = text
        self.level = min(max(level, 1), 6)
        self.type = type
        self.accessibilityLevel = accessibilityLevel.map { min(max($0, 1), 6) }
        self.color = color
        self.maxLines = maxLines
        self.justify = justify
        self.hasStrikethrough = hasStrikethrough
    }

    public var body: some SwiftUI.View {
        SwiftUI.Text(text)
            .font(font)
            .foregroundStyle(theme.astryftColor(color.token, fallback: .primary))
            .multilineTextAlignment(justify.alignment)
            .lineLimit(maxLines > 0 ? maxLines : nil)
            .strikethrough(hasStrikethrough)
            .frame(maxWidth: .infinity, alignment: justify.frameAlignment)
            .accessibilityAddTraits(.isHeader)
            .accessibilityHeading(accessibilityHeadingLevel)
    }

    private var font: SwiftUI.Font {
        switch type {
        case .display1:
            return theme.astryftHeadingFont(size: theme.astryftSize("--text-display-1-size", fallback: 42), weight: .regular)
        case .display2:
            return theme.astryftHeadingFont(size: theme.astryftSize("--text-display-2-size", fallback: 35), weight: .regular)
        case .display3:
            return theme.astryftHeadingFont(size: theme.astryftSize("--text-display-3-size", fallback: 29), weight: .regular)
        case nil:
            let clampedLevel = min(max(level, 1), 6)
            return theme.astryftHeadingFont(
                size: theme.astryftSize("--text-heading-\(clampedLevel)-size", fallback: headingFallbackSize),
                weight: theme.astryftFontWeight("--text-heading-\(clampedLevel)-weight", fallback: .semibold)
            )
        }
    }

    private var headingFallbackSize: CGFloat {
        switch level {
        case 1: 24
        case 2: 20
        case 3: 17
        case 4: 14
        case 5: 12
        default: 10
        }
    }

    private var accessibilityHeadingLevel: SwiftUI.AccessibilityHeadingLevel {
        switch accessibilityLevel ?? level {
        case 1: .h1
        case 2: .h2
        case 3: .h3
        case 4: .h4
        case 5: .h5
        default: .h6
        }
    }
}

extension Theme {
    func astryftHeadingFont(size: CGFloat, weight: SwiftUI.Font.Weight) -> SwiftUI.Font {
        switch astryftThemeFamily {
        case .matcha:
            return .custom("Georgia", size: size).weight(weight)
        case .chocolate:
            return .custom("Times New Roman", size: size).weight(weight)
        default:
            return .system(size: size, weight: weight)
        }
    }

    func astryftBodyFont(size: CGFloat, weight: SwiftUI.Font.Weight) -> SwiftUI.Font {
        .system(size: size, weight: weight)
    }

    func astryftFontWeight(_ key: String, fallback: SwiftUI.Font.Weight) -> SwiftUI.Font.Weight {
        switch tokenValue(key)?.trimmingCharacters(in: .whitespacesAndNewlines) {
        case "400":
            return .regular
        case "500":
            return .medium
        case "600":
            return .semibold
        case "700":
            return .bold
        default:
            return fallback
        }
    }
}

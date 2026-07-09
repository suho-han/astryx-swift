import SwiftUI

public enum AstryftSpacing: String, CaseIterable, Equatable, Sendable {
    case zero = "0"
    case half = "0-5"
    case one = "1"
    case oneAndHalf = "1-5"
    case two = "2"
    case three = "3"
    case four = "4"
    case five = "5"
    case six = "6"
    case eight = "8"
    case ten = "10"

    public var tokenKey: String {
        "--spacing-\(rawValue)"
    }
}

public enum AstryftControlSize: String, CaseIterable, Equatable, Sendable {
    case small = "sm"
    case medium = "md"
    case large = "lg"

    public static let sm = AstryftControlSize.small
    public static let md = AstryftControlSize.medium
    public static let lg = AstryftControlSize.large
}

public extension AstryftControlSize {
    var elementToken: String {
        switch self {
        case .small: "--size-element-sm"
        case .medium: "--size-element-md"
        case .large: "--size-element-lg"
        }
    }

    var horizontalPaddingToken: String {
        switch self {
        case .small: "--spacing-2"
        case .medium: "--spacing-3"
        case .large: "--spacing-4"
        }
    }

    var verticalPaddingToken: String {
        switch self {
        case .small: "--spacing-1"
        case .medium: "--spacing-1-5"
        case .large: "--spacing-2"
        }
    }

    var swiftUIControlSize: SwiftUI.ControlSize {
        switch self {
        case .small: .small
        case .medium: .regular
        case .large: .large
        }
    }

    var progressControlSize: SwiftUI.ControlSize {
        switch self {
        case .small: .mini
        case .medium: .small
        case .large: .regular
        }
    }
}

public extension Theme {
    func tokenValue(_ key: String) -> String? {
        tokens.all[key]
    }

    func spacing(_ step: AstryftSpacing, fallback: CGFloat = 0) -> CGFloat {
        spacingPoint(forKey: step.tokenKey, fallback: fallback)
    }

    func spacingPoint(forKey key: String, fallback: CGFloat = 0) -> CGFloat {
        guard let value = tokens.spacing[key] ?? tokens.all[key] else {
            return fallback
        }

        return Self.astryftPointValue(from: value, fallback: fallback)
    }

    func radiusPoint(forKey key: String, fallback: CGFloat = 0) -> CGFloat {
        guard let value = tokens.radius[key] ?? tokens.all[key] else {
            return fallback
        }

        return Self.astryftPointValue(from: value, fallback: fallback)
    }

    func color(forKey key: String, fallback: SwiftUI.Color) -> SwiftUI.Color {
        guard let value = tokens.colors[key] ?? tokens.all[key] else {
            return fallback
        }

        return Self.astryftColor(from: value, fallback: fallback)
    }

    func astryftSpacing(_ key: String, fallback: CGFloat = 0) -> CGFloat {
        spacingPoint(forKey: key, fallback: fallback)
    }

    func astryftSize(_ key: String, fallback: CGFloat = 0) -> CGFloat {
        guard let value = tokens.all[key] else {
            return fallback
        }

        return Self.astryftPointValue(from: value, fallback: fallback)
    }

    func astryftRadius(_ key: String, fallback: CGFloat = 0) -> CGFloat {
        radiusPoint(forKey: key, fallback: fallback)
    }

    func astryftColor(_ key: String, fallback: SwiftUI.Color) -> SwiftUI.Color {
        color(forKey: key, fallback: fallback)
    }
}

extension Theme {
    static func astryftPointValue(from tokenValue: String, fallback: CGFloat = 0) -> CGFloat {
        let trimmed = tokenValue.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()

        if trimmed.hasSuffix("px") {
            return CGFloat(Double(String(trimmed.dropLast(2))) ?? Double(fallback))
        }

        if trimmed.hasSuffix("rem") {
            return CGFloat((Double(String(trimmed.dropLast(3))) ?? Double(fallback) / 16) * 16)
        }

        return CGFloat(Double(trimmed) ?? Double(fallback))
    }

    static func astryftColor(from tokenValue: String, fallback: SwiftUI.Color) -> SwiftUI.Color {
        let trimmed = tokenValue.trimmingCharacters(in: .whitespacesAndNewlines)

        switch trimmed.lowercased() {
        case "black":
            return .black
        case "white":
            return .white
        case "transparent":
            return .clear
        default:
            break
        }

        guard trimmed.hasPrefix("#") else {
            return fallback
        }

        let hex = String(trimmed.dropFirst())
        let expandedHex: String
        switch hex.count {
        case 3:
            expandedHex = hex.map { "\($0)\($0)" }.joined() + "FF"
        case 6:
            expandedHex = hex + "FF"
        case 8:
            expandedHex = hex
        default:
            return fallback
        }

        guard let value = UInt64(expandedHex, radix: 16) else {
            return fallback
        }

        let red = Double((value & 0xFF00_0000) >> 24) / 255
        let green = Double((value & 0x00FF_0000) >> 16) / 255
        let blue = Double((value & 0x0000_FF00) >> 8) / 255
        let opacity = Double(value & 0x0000_00FF) / 255

        return SwiftUI.Color(red: red, green: green, blue: blue, opacity: opacity)
    }
}

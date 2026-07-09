import SwiftUI
import XCTest
@testable import Astryft

final class ComponentTokenTests: XCTestCase {
    func testSupportedSpacingStepsResolveToTokenBackedPointValues() {
        let theme = Theme.neutralLight

        XCTAssertEqual(AstryftSpacing.allCases.map(\.tokenKey), [
            "--spacing-0",
            "--spacing-0-5",
            "--spacing-1",
            "--spacing-1-5",
            "--spacing-2",
            "--spacing-3",
            "--spacing-4",
            "--spacing-5",
            "--spacing-6",
            "--spacing-8",
            "--spacing-10",
        ])
        XCTAssertEqual(theme.spacing(.zero), 0)
        XCTAssertEqual(theme.spacing(.half), 2)
        XCTAssertEqual(theme.spacing(.three), 12)
        XCTAssertEqual(theme.spacing(.ten), 40)
    }

    func testMissingSpacingUsesFallback() {
        XCTAssertEqual(Theme.neutralLight.spacingPoint(forKey: "--spacing-missing", fallback: 17), 17)
    }

    func testRadiusTokensParsePxAndRemValues() {
        let theme = Theme.neutralLight

        XCTAssertEqual(theme.radiusPoint(forKey: "--radius-chat"), 28)
        XCTAssertEqual(theme.radiusPoint(forKey: "--radius-container"), 12)
        XCTAssertEqual(theme.radiusPoint(forKey: "--radius-inner"), 6)
    }

    func testHexColorCreationSupportsNeutralTokensAndFallbacks() {
        let theme = Theme.neutralLight
        let tokenColor = theme.color(forKey: "--color-text-primary", fallback: .red)
        let shortHexColor = Theme.astryftColor(from: "#abc", fallback: .red)
        let alphaHexColor = Theme.astryftColor(from: "#00000080", fallback: .red)
        let fallbackColor = Theme.astryftColor(from: "black", fallback: .red)

        _ = Text("token").foregroundStyle(tokenColor)
        _ = Text("short").foregroundStyle(shortHexColor)
        _ = Text("alpha").foregroundStyle(alphaHexColor)
        _ = Text("fallback").foregroundStyle(fallbackColor)
    }

    func testPackageDeclaresNoExternalDependencies() throws {
        let packagePath = URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent()
            .deletingLastPathComponent()
            .deletingLastPathComponent()
            .appendingPathComponent("Package.swift")
        let packageContents = try String(contentsOf: packagePath, encoding: .utf8)

        XCTAssertFalse(packageContents.contains(".package("))
    }
}

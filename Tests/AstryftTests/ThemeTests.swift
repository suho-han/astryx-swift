import SwiftUI
import XCTest
@testable import Astryft

final class ThemeTests: XCTestCase {
    func testThemeIdentityOwnsTokenVariantSelection() {
        XCTAssertEqual(Theme.neutralLight.id, .neutralLight)
        XCTAssertEqual(Theme.neutralLight.variant, .neutralLight)
        XCTAssertEqual(Theme.neutralLight.tokens, NeutralTokens.light)

        XCTAssertEqual(Theme.neutralDark.id, .neutralDark)
        XCTAssertEqual(Theme.neutralDark.variant, .neutralDark)
        XCTAssertEqual(Theme.neutralDark.tokens, NeutralTokens.dark)

        XCTAssertEqual(Theme.stoneLight.id, .stoneLight)
        XCTAssertEqual(Theme.stoneLight.variant, .stoneLight)
        XCTAssertEqual(Theme.stoneLight.tokens, StoneTokens.light)

        XCTAssertEqual(Theme.stoneDark.id, .stoneDark)
        XCTAssertEqual(Theme.stoneDark.variant, .stoneDark)
        XCTAssertEqual(Theme.stoneDark.tokens, StoneTokens.dark)
    }

    func testColorTokenKeyResolvesDifferentlyAcrossNeutralThemes() {
        let key = "--color-text-primary"

        XCTAssertNotNil(Theme.neutralLight.tokens.colors[key])
        XCTAssertNotNil(Theme.neutralDark.tokens.colors[key])
        XCTAssertNotEqual(Theme.neutralLight.tokens.colors[key], Theme.neutralDark.tokens.colors[key])
    }

    func testSpacingTokenKeyIsPresentAcrossNeutralThemes() {
        let key = "--spacing-3"

        XCTAssertNotNil(Theme.neutralLight.tokens.spacing[key])
        XCTAssertNotNil(Theme.neutralDark.tokens.spacing[key])
    }

    func testGeneratedNeutralTokensHaveExpectedPinnedCountAndResolvedValues() {
        XCTAssertEqual(Theme.neutralLight.tokens.all.count, 200)
        XCTAssertEqual(Theme.neutralDark.tokens.all.count, 200)

        for value in Array(Theme.neutralLight.tokens.all.values) + Array(Theme.neutralDark.tokens.all.values) {
            XCTAssertFalse(value.contains("var("))
            XCTAssertFalse(value.contains("light-dark("))
        }
    }

    func testValidRenderingPairsExcludeCrossProducts() {
        XCTAssertEqual(Theme.validRenderingPairs.count, 14)
        XCTAssertEqual(Theme.ID.allCases.count, 14)
        XCTAssertEqual(ThemeVariant.allCases.count, 14)

        for id in Theme.ID.allCases {
            let expectedScheme: RenderingScheme = id.rawValue.hasSuffix("Light") ? .light : .dark
            let invalidScheme: RenderingScheme = expectedScheme == .light ? .dark : .light

            XCTAssertTrue(Theme.isValidRenderingPair(themeID: id, renderingScheme: expectedScheme))
            XCTAssertFalse(Theme.isValidRenderingPair(themeID: id, renderingScheme: invalidScheme))
        }
    }

    func testEnvironmentThemeModifierCompiles() {
        _ = Text("Astryft").astryftTheme(.neutralDark)
    }
}

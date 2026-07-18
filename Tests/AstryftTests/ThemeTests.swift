import SwiftUI
import XCTest
@testable import Astryft

final class ThemeTests: XCTestCase {
    private var expectedThemeCases: [
        (
            theme: Theme,
            id: Theme.ID,
            variant: ThemeVariant,
            tokens: AstryftTokenSet,
            scheme: RenderingScheme,
            family: String
        )
    ] {
        [
            (.neutralLight, .neutralLight, .neutralLight, NeutralTokens.light, .light, "neutral"),
            (.neutralDark, .neutralDark, .neutralDark, NeutralTokens.dark, .dark, "neutral"),
            (.stoneLight, .stoneLight, .stoneLight, StoneTokens.light, .light, "stone"),
            (.stoneDark, .stoneDark, .stoneDark, StoneTokens.dark, .dark, "stone"),
            (.gothicLight, .gothicLight, .gothicLight, GothicTokens.light, .light, "gothic"),
            (.gothicDark, .gothicDark, .gothicDark, GothicTokens.dark, .dark, "gothic"),
            (.matchaLight, .matchaLight, .matchaLight, MatchaTokens.light, .light, "matcha"),
            (.matchaDark, .matchaDark, .matchaDark, MatchaTokens.dark, .dark, "matcha"),
            (.y2kLight, .y2kLight, .y2kLight, Y2KTokens.light, .light, "y2k"),
            (.y2kDark, .y2kDark, .y2kDark, Y2KTokens.dark, .dark, "y2k"),
            (.butterLight, .butterLight, .butterLight, ButterTokens.light, .light, "butter"),
            (.butterDark, .butterDark, .butterDark, ButterTokens.dark, .dark, "butter"),
            (.chocolateLight, .chocolateLight, .chocolateLight, ChocolateTokens.light, .light, "chocolate"),
            (.chocolateDark, .chocolateDark, .chocolateDark, ChocolateTokens.dark, .dark, "chocolate")
        ]
    }

    func testThemeIdentityOwnsEveryTokenVariantSelection() {
        for expectedCase in expectedThemeCases {
            XCTAssertEqual(expectedCase.theme.id, expectedCase.id, expectedCase.family)
            XCTAssertEqual(expectedCase.theme.variant, expectedCase.variant, expectedCase.family)
            XCTAssertEqual(expectedCase.theme.tokens, expectedCase.tokens, expectedCase.family)
        }
    }

    func testThemeAndVariantCasesCoverAllGeneratedThemePairsInOrder() {
        XCTAssertEqual(
            Theme.ID.allCases,
            expectedThemeCases.map(\.id)
        )
        XCTAssertEqual(
            ThemeVariant.allCases,
            expectedThemeCases.map(\.variant)
        )
    }

    func testValidRenderingPairsCoverAllCurrentThemeFamiliesWithoutCrossProducts() {
        let expectedPairs = expectedThemeCases.map {
            ThemeRenderingPair(themeID: $0.id, renderingScheme: $0.scheme)
        }

        XCTAssertEqual(Theme.validRenderingPairs, expectedPairs)

        for expectedCase in expectedThemeCases {
            let invalidScheme: RenderingScheme = expectedCase.scheme == .light ? .dark : .light

            XCTAssertTrue(
                Theme.isValidRenderingPair(themeID: expectedCase.id, renderingScheme: expectedCase.scheme),
                expectedCase.family
            )
            XCTAssertFalse(
                Theme.isValidRenderingPair(themeID: expectedCase.id, renderingScheme: invalidScheme),
                expectedCase.family
            )
        }
    }

    func testColorTokenKeyResolvesDifferentlyAcrossNeutralThemes() {
        let key = "--color-text-primary"

        XCTAssertNotNil(Theme.neutralLight.tokens.colors[key])
        XCTAssertNotNil(Theme.neutralDark.tokens.colors[key])
        XCTAssertNotEqual(Theme.neutralLight.tokens.colors[key], Theme.neutralDark.tokens.colors[key])
    }

    func testSpacingTokenKeyIsPresentAcrossEveryThemeCase() {
        let key = "--spacing-3"

        for expectedCase in expectedThemeCases {
            XCTAssertNotNil(expectedCase.theme.tokens.spacing[key], expectedCase.family)
        }
    }

    func testGeneratedThemeTokenFamiliesHaveExpectedPinnedCountAndResolvedValues() {
        let familyTokens: [(family: String, light: AstryftTokenSet, dark: AstryftTokenSet)] = [
            ("neutral", NeutralTokens.light, NeutralTokens.dark),
            ("stone", StoneTokens.light, StoneTokens.dark),
            ("gothic", GothicTokens.light, GothicTokens.dark),
            ("matcha", MatchaTokens.light, MatchaTokens.dark),
            ("y2k", Y2KTokens.light, Y2KTokens.dark),
            ("butter", ButterTokens.light, ButterTokens.dark),
            ("chocolate", ChocolateTokens.light, ChocolateTokens.dark)
        ]

        XCTAssertEqual(familyTokens.map(\.family), ["neutral", "stone", "gothic", "matcha", "y2k", "butter", "chocolate"])

        for family in familyTokens {
            XCTAssertEqual(family.light.all.count, 200, family.family)
            XCTAssertEqual(family.dark.all.count, 200, family.family)
            XCTAssertNotNil(family.light.colors["--color-text-primary"], family.family)
            XCTAssertNotNil(family.dark.colors["--color-text-primary"], family.family)
            XCTAssertNotNil(family.light.spacing["--spacing-3"], family.family)
            XCTAssertNotNil(family.dark.spacing["--spacing-3"], family.family)

            for value in Array(family.light.all.values) + Array(family.dark.all.values) {
                XCTAssertFalse(value.contains("var("), family.family)
                XCTAssertFalse(value.contains("light-dark("), family.family)
            }
        }
    }

    func testEnvironmentThemeModifierCompiles() {
        _ = Text("Astryft").astryftTheme(.neutralDark)
    }
}

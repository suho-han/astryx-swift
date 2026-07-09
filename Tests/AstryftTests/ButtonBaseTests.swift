import XCTest
@testable import Astryft

final class ButtonBaseTests: XCTestCase {
    func testButtonDefaultsMirrorPrimaryMediumActionButton() {
        let button = Button(label: "Save", action: {})

        XCTAssertEqual(button.label, "Save")
        XCTAssertEqual(button.variant, .primary)
        XCTAssertEqual(button.size, .md)
        XCTAssertFalse(button.isLoading)
        XCTAssertFalse(button.isDisabled)
        XCTAssertNil(button.systemImage)
        XCTAssertFalse(button.isFullWidth)
    }

    func testButtonSupportsAllVariants() {
        for variant in ButtonVariant.allCases {
            let button = Button(label: variant.rawValue, variant: variant, action: {})
            XCTAssertEqual(button.variant, variant)
        }
    }

    func testButtonSizesMapToTokenDrivenControlMetrics() {
        let small = AstryftButtonStyle(theme: .neutralLight, variant: .primary, size: .sm, isMuted: false)
        let medium = AstryftButtonStyle(theme: .neutralLight, variant: .primary, size: .md, isMuted: false)
        let large = AstryftButtonStyle(theme: .neutralLight, variant: .primary, size: .lg, isMuted: false)

        XCTAssertEqual(small.controlHeight, 28)
        XCTAssertEqual(medium.controlHeight, 32)
        XCTAssertEqual(large.controlHeight, 36)
        XCTAssertLessThan(small.horizontalPadding, medium.horizontalPadding)
        XCTAssertLessThan(medium.horizontalPadding, large.horizontalPadding)
    }

    func testButtonDisabledAndLoadingAreStoredAsNonInteractiveContracts() {
        let disabled = Button(label: "Disabled", isDisabled: true, action: {})
        let loading = Button(label: "Loading", isLoading: true, isFullWidth: true, action: {})

        XCTAssertTrue(disabled.isDisabled)
        XCTAssertFalse(disabled.isLoading)
        XCTAssertTrue(loading.isLoading)
        XCTAssertFalse(loading.isDisabled)
        XCTAssertTrue(loading.isFullWidth)
    }

    func testButtonSystemImageSlotIsStoredAndRenderable() {
        let button = Button(label: "Add", systemImage: "plus", action: {})

        XCTAssertEqual(button.systemImage, "plus")
    }

    func testIconButtonDefaultsMirrorGhostMediumIconAction() {
        let iconButton = IconButton(label: "Add item", systemImage: "plus", action: {})

        XCTAssertEqual(iconButton.label, "Add item")
        XCTAssertEqual(iconButton.systemImage, "plus")
        XCTAssertEqual(iconButton.variant, .ghost)
        XCTAssertEqual(iconButton.size, .md)
        XCTAssertFalse(iconButton.isLoading)
        XCTAssertFalse(iconButton.isDisabled)
    }

    func testIconButtonSupportsVariantsSizesDisabledAndLoading() {
        for variant in ButtonVariant.allCases {
            for size in AstryftControlSize.allCases {
                let iconButton = IconButton(
                    label: "\(variant.rawValue)-\(size.rawValue)",
                    systemImage: "star",
                    variant: variant,
                    size: size,
                    isLoading: variant == .secondary,
                    isDisabled: variant == .destructive,
                    action: {}
                )

                XCTAssertEqual(iconButton.variant, variant)
                XCTAssertEqual(iconButton.size, size)
            }
        }
    }
}

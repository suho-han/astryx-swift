import SwiftUI
import XCTest
@testable import Astryft

final class SectionDividerTests: XCTestCase {
    func testSectionEnumsMatchDocumentedContracts() {
        XCTAssertEqual(SectionVariant.allCases, [.section, .transparent, .muted])
        XCTAssertEqual(SectionDivider.allCases, [.top, .bottom, .start, .end])
    }

    func testSectionDefaultsAndSizingContracts() {
        let section = Astryft.Section {
            Text("Content")
        }

        XCTAssertEqual(section.variant, .section)
        XCTAssertEqual(section.dividers, [])
        XCTAssertEqual(section.padding, .four)
        XCTAssertNil(section.paddingBlock)
        XCTAssertNil(section.width)
        XCTAssertNil(section.height)
        XCTAssertNil(section.maxWidth)
        XCTAssertNil(section.minHeight)
    }

    func testSectionAcceptsVariantsDividersPaddingAndConstraints() {
        let section = Astryft.Section(
            variant: .muted,
            dividers: [.top, .bottom, .start, .end],
            padding: .three,
            paddingBlock: .two,
            width: 320,
            height: 120,
            maxWidth: 640,
            minHeight: 80
        ) {
            Text("Muted")
        }

        XCTAssertEqual(section.variant, .muted)
        XCTAssertEqual(section.dividers, [.top, .bottom, .start, .end])
        XCTAssertEqual(section.padding, .three)
        XCTAssertEqual(section.paddingBlock, .two)
        XCTAssertEqual(section.width, 320)
        XCTAssertEqual(section.height, 120)
        XCTAssertEqual(section.maxWidth, 640)
        XCTAssertEqual(section.minHeight, 80)
    }

    func testDividerEnumsMatchDocumentedContracts() {
        XCTAssertEqual(DividerOrientation.allCases, [.horizontal, .vertical])
        XCTAssertEqual(DividerVariant.allCases, [.subtle, .strong])
    }

    func testDividerDefaults() {
        let divider = Astryft.Divider()

        XCTAssertEqual(divider.orientation, .horizontal)
        XCTAssertEqual(divider.variant, .subtle)
        XCTAssertFalse(divider.isFullBleed)
    }

    func testDividerAcceptsOrientationsVariantsLabelsAndFullBleed() {
        let vertical = Astryft.Divider(
            orientation: .vertical,
            variant: .strong,
            isFullBleed: true
        ) {
            Text("or")
        }

        XCTAssertEqual(vertical.orientation, .vertical)
        XCTAssertEqual(vertical.variant, .strong)
        XCTAssertTrue(vertical.isFullBleed)

        _ = Astryft.Divider(orientation: .horizontal, variant: .subtle) {
            Text("and")
        }
    }
}

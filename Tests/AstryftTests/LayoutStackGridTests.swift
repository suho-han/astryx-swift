import struct SwiftUI.Text
import XCTest
@testable import Astryft

final class LayoutStackGridTests: XCTestCase {
    func testVStackDefaultAndRepresentativeProps() {
        let defaultStack = VStack {
            Text("Default")
        }
        XCTAssertEqual(defaultStack.gap, .three)
        XCTAssertNil(defaultStack.padding)
        XCTAssertEqual(defaultStack.horizontalAlignment, .leading)

        let customStack = VStack(gap: .four, padding: .two, horizontalAlignment: .center) {
            Text("Custom")
        }
        XCTAssertEqual(customStack.gap, .four)
        XCTAssertEqual(customStack.padding, .two)
        XCTAssertEqual(customStack.horizontalAlignment, .center)
    }

    func testHStackDefaultAndRepresentativeProps() {
        let defaultStack = HStack {
            Text("Default")
        }
        XCTAssertEqual(defaultStack.gap, .three)
        XCTAssertNil(defaultStack.padding)
        XCTAssertEqual(defaultStack.horizontalAlignment, .leading)
        XCTAssertEqual(defaultStack.verticalAlignment, .center)

        let customStack = HStack(
            gap: .six,
            padding: .one,
            horizontalAlignment: .trailing,
            verticalAlignment: .bottom
        ) {
            Text("Custom")
        }
        XCTAssertEqual(customStack.gap, .six)
        XCTAssertEqual(customStack.padding, .one)
        XCTAssertEqual(customStack.horizontalAlignment, .trailing)
        XCTAssertEqual(customStack.verticalAlignment, .bottom)
    }

    func testGridDefaultClampingAndRepresentativeProps() {
        let defaultGrid = Grid {
            Text("A")
            Text("B")
        }
        XCTAssertEqual(defaultGrid.columns, 2)
        XCTAssertEqual(defaultGrid.gap, .three)
        XCTAssertEqual(defaultGrid.alignment, .leading)

        let customGrid = Grid(columns: 4, gap: .two, alignment: .center) {
            Text("A")
            Text("B")
        }
        XCTAssertEqual(customGrid.columns, 4)
        XCTAssertEqual(customGrid.gap, .two)
        XCTAssertEqual(customGrid.alignment, .center)

        let clampedGrid = Grid(columns: 0) {
            Text("A")
        }
        XCTAssertEqual(clampedGrid.columns, 1)
    }

    func testCenterDefaultAndRepresentativeProps() {
        let defaultCenter = Center {
            Text("Default")
        }
        XCTAssertEqual(defaultCenter.axis, .both)
        XCTAssertFalse(defaultCenter.isInline)
        XCTAssertNil(defaultCenter.width)
        XCTAssertNil(defaultCenter.height)

        let customCenter = Center(
            axis: .horizontal,
            isInline: true,
            width: 120,
            height: 40,
            minWidth: 80,
            maxWidth: 240,
            minHeight: 24,
            maxHeight: 96
        ) {
            Text("Custom")
        }
        XCTAssertEqual(customCenter.axis, .horizontal)
        XCTAssertTrue(customCenter.isInline)
        XCTAssertEqual(customCenter.width, 120)
        XCTAssertEqual(customCenter.height, 40)
        XCTAssertEqual(customCenter.minWidth, 80)
        XCTAssertEqual(customCenter.maxWidth, 240)
        XCTAssertEqual(customCenter.minHeight, 24)
        XCTAssertEqual(customCenter.maxHeight, 96)
    }

    func testLayoutEnumsExposeExpectedCases() {
        XCTAssertEqual(AstryftHorizontalAlignment.allCases, [.leading, .center, .trailing])
        XCTAssertEqual(
            AstryftVerticalAlignment.allCases,
            [.top, .center, .bottom, .firstTextBaseline, .lastTextBaseline]
        )
        XCTAssertEqual(CenterAxis.allCases, [.both, .horizontal, .vertical])
    }
}

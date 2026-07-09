import SwiftUI
import XCTest
@testable import Astryft

final class ButtonGroupToggleTests: XCTestCase {
    func testButtonGroupDefaultsToHorizontalMediumEnabled() {
        let group = ButtonGroup("Formatting") {
            Text("Bold")
            Text("Italic")
        }

        XCTAssertEqual(group.label, "Formatting")
        XCTAssertEqual(group.orientation, .horizontal)
        XCTAssertEqual(group.size, .medium)
        XCTAssertFalse(group.isDisabled)
    }

    func testButtonGroupAcceptsVerticalOrientationAndDisabledState() {
        let group = ButtonGroup(
            "Alignment",
            orientation: .vertical,
            size: .large,
            isDisabled: true
        ) {
            Text("Left")
            Text("Right")
        }

        XCTAssertEqual(group.orientation, .vertical)
        XCTAssertEqual(group.size, .large)
        XCTAssertTrue(group.isDisabled)
    }

    func testToggleButtonBoolPressedInitializerStoresPublicContract() {
        let toggle = ToggleButton(
            "Pinned",
            isPressed: true,
            variant: .accent,
            size: .small,
            isDisabled: true,
            isLoading: false,
            icon: Image(systemName: "pin")
        )

        XCTAssertEqual(toggle.label, "Pinned")
        XCTAssertEqual(toggle.variant, .accent)
        XCTAssertEqual(toggle.size, .small)
        XCTAssertTrue(toggle.isDisabled)
        XCTAssertFalse(toggle.isLoading)
        XCTAssertNotNil(toggle.icon)
    }

    func testToggleButtonBindingPressedInitializerStoresPublicContract() {
        var pressed = false
        let binding = Binding<Bool>(
            get: { pressed },
            set: { pressed = $0 }
        )

        let toggle = ToggleButton(
            "Selected",
            isPressed: binding,
            variant: .ghost,
            size: .large,
            isLoading: true
        )

        XCTAssertEqual(toggle.label, "Selected")
        XCTAssertEqual(toggle.variant, .ghost)
        XCTAssertEqual(toggle.size, .large)
        XCTAssertFalse(toggle.isDisabled)
        XCTAssertTrue(toggle.isLoading)
    }

    func testButtonGroupAndToggleButtonInstantiateTogether() {
        let view = ButtonGroup("View mode", size: .medium) {
            ToggleButton("List", isPressed: true, icon: Image(systemName: "list.bullet"))
            ToggleButton("Grid", isPressed: false, icon: Image(systemName: "square.grid.2x2"))
        }
        .astryftTheme(.neutralLight)

        XCTAssertNotNil(view)
    }
}

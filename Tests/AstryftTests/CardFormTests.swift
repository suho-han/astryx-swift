import SwiftUI
import XCTest
@testable import Astryft

final class CardFormTests: XCTestCase {
    func testCardStoresVariantsAndSizingContracts() {
        let card = Card(variant: .purple, padding: .six, width: 240, height: 120, maxWidth: 480, minHeight: 80) {
            Text("Card")
        }

        XCTAssertEqual(card.variant, .purple)
        XCTAssertEqual(card.padding, .six)
        XCTAssertEqual(card.width, 240)
        XCTAssertEqual(card.height, 120)
        XCTAssertEqual(card.maxWidth, 480)
        XCTAssertEqual(card.minHeight, 80)
        XCTAssertEqual(CardVariant.allCases.count, 12)
    }

    func testCardSubpartsInstantiate() {
        _ = CardHeader { Text("Header") }
        _ = CardBody { Text("Body") }
        _ = CardFooter { Text("Footer") }
    }

    func testFieldLabelAndStatusContracts() {
        let label = FieldLabel(
            label: "Email",
            inputID: "email",
            isLabelHidden: true,
            isDisabled: true,
            isOptional: true,
            labelIcon: "info",
            labelTooltip: "Why"
        )
        XCTAssertEqual(label.label, "Email")
        XCTAssertEqual(label.inputID, "email")
        XCTAssertTrue(label.isLabelHidden)
        XCTAssertTrue(label.isDisabled)
        XCTAssertTrue(label.isOptional)
        XCTAssertFalse(label.isRequired)
        XCTAssertEqual(label.labelIcon, "info")
        XCTAssertEqual(label.labelTooltip, "Why")

        let status = FieldStatusValue(type: .warning, message: "Check this")
        XCTAssertEqual(status.type, .warning)
        XCTAssertEqual(status.message, "Check this")
        _ = FieldStatus(status, variant: .detached)
    }

    func testFieldStoresWrapperContracts() {
        let field = Field(
            label: "Confidence",
            inputID: "confidence",
            isDisabled: true,
            description: "Choose a value",
            descriptionID: "confidence-help",
            isRequired: true,
            status: FieldStatusValue(type: .success, message: "OK"),
            statusVariant: .detached,
            width: 320
        ) {
            Text("Control")
        }

        XCTAssertEqual(field.label, "Confidence")
        XCTAssertEqual(field.inputID, "confidence")
        XCTAssertTrue(field.isDisabled)
        XCTAssertEqual(field.description, "Choose a value")
        XCTAssertEqual(field.descriptionID, "confidence-help")
        XCTAssertTrue(field.isRequired)
        XCTAssertEqual(field.status?.type, .success)
        XCTAssertEqual(field.statusVariant, .detached)
        XCTAssertEqual(field.width, 320)
    }

    func testTextInputStoresBindingAndMetadataContracts() {
        var text = "suho"
        let binding = Binding<String>(get: { text }, set: { text = $0 })
        let input = TextInput(
            type: .email,
            label: "Email",
            value: binding,
            size: .large,
            isLabelHidden: true,
            description: "Work email",
            isOptional: true,
            isDisabled: true,
            disabledMessage: "Locked",
            isLoading: true,
            placeholder: "you@example.com",
            labelTooltip: "Use work email",
            startIcon: "search",
            status: FieldStatusValue(type: .error, message: "Invalid"),
            hasClear: true,
            hasAutoFocus: true,
            htmlName: "email",
            width: 240
        )

        XCTAssertEqual(input.type, .email)
        XCTAssertEqual(input.label, "Email")
        XCTAssertEqual(input.size, .large)
        XCTAssertTrue(input.isLabelHidden)
        XCTAssertEqual(input.description, "Work email")
        XCTAssertTrue(input.isOptional)
        XCTAssertTrue(input.isDisabled)
        XCTAssertEqual(input.disabledMessage, "Locked")
        XCTAssertTrue(input.isLoading)
        XCTAssertEqual(input.placeholder, "you@example.com")
        XCTAssertEqual(input.labelTooltip, "Use work email")
        XCTAssertEqual(input.startIcon, "search")
        XCTAssertEqual(input.status?.type, .error)
        XCTAssertTrue(input.hasClear)
        XCTAssertTrue(input.hasAutoFocus)
        XCTAssertEqual(input.htmlName, "email")
        XCTAssertEqual(input.width, 240)
    }

    func testCheckboxInputStoresTriStateContracts() {
        let checkbox = CheckboxInput(
            label: "Share usage",
            value: .indeterminate,
            isLabelHidden: true,
            description: "Help improve product",
            isLoading: true,
            isDisabled: true,
            disabledMessage: "Policy locked",
            isReadOnly: true,
            isOptional: true,
            size: .sm,
            labelIcon: "info",
            status: FieldStatusValue(type: .info, message: "Optional")
        )

        XCTAssertEqual(checkbox.label, "Share usage")
        XCTAssertTrue(checkbox.isLabelHidden)
        XCTAssertEqual(checkbox.description, "Help improve product")
        XCTAssertTrue(checkbox.isLoading)
        XCTAssertTrue(checkbox.isDisabled)
        XCTAssertEqual(checkbox.disabledMessage, "Policy locked")
        XCTAssertTrue(checkbox.isReadOnly)
        XCTAssertTrue(checkbox.isOptional)
        XCTAssertEqual(checkbox.size, .sm)
        XCTAssertEqual(checkbox.labelIcon, "info")
        XCTAssertEqual(checkbox.status?.type, .info)
        XCTAssertFalse(CheckboxInputValue.unchecked.boolValue)
        XCTAssertTrue(CheckboxInputValue.checked.boolValue)
    }
}

import XCTest
@testable import Astryft

final class TemplateTests: XCTestCase {
    func testLoginCardStoresTemplateContracts() {
        let template = LoginCard(
            title: "Welcome",
            subtitle: "Continue",
            email: "user@example.com",
            password: "secret",
            submitLabel: "Log in",
            forgotPasswordHref: "https://example.com/reset",
            isLoading: true,
            isDisabled: true
        )

        XCTAssertEqual(template.title, "Welcome")
        XCTAssertEqual(template.subtitle, "Continue")
        XCTAssertEqual(template.email, "user@example.com")
        XCTAssertEqual(template.password, "secret")
        XCTAssertEqual(template.submitLabel, "Log in")
        XCTAssertEqual(template.forgotPasswordHref, "https://example.com/reset")
        XCTAssertTrue(template.isLoading)
        XCTAssertTrue(template.isDisabled)
    }

    func testSettingsFormStoresTemplateContracts() {
        let template = SettingsForm(
            title: "Preferences",
            email: "user@example.com",
            displayName: "Suho",
            notificationsEnabled: .checked,
            marketingEnabled: .indeterminate,
            saveLabel: "Apply",
            isSaving: true
        )

        XCTAssertEqual(template.title, "Preferences")
        XCTAssertEqual(template.email, "user@example.com")
        XCTAssertEqual(template.displayName, "Suho")
        XCTAssertEqual(template.notificationsEnabled, .checked)
        XCTAssertEqual(template.marketingEnabled, .indeterminate)
        XCTAssertEqual(template.saveLabel, "Apply")
        XCTAssertTrue(template.isSaving)
    }

    func testTwoColumnFormStoresTemplateContracts() {
        let template = TwoColumnForm(
            title: "Profile",
            description: "Keep updated",
            firstName: "Suho",
            lastName: "Han",
            email: "suho@example.com",
            organization: "Astryft",
            submitLabel: "Save"
        )

        XCTAssertEqual(template.title, "Profile")
        XCTAssertEqual(template.description, "Keep updated")
        XCTAssertEqual(template.firstName, "Suho")
        XCTAssertEqual(template.lastName, "Han")
        XCTAssertEqual(template.email, "suho@example.com")
        XCTAssertEqual(template.organization, "Astryft")
        XCTAssertEqual(template.submitLabel, "Save")
    }

    func testTemplatesInstantiateWithTheme() {
        _ = LoginCard().astryftTheme(.neutralLight)
        _ = SettingsForm().astryftTheme(.neutralDark)
        _ = TwoColumnForm().astryftTheme(.neutralLight)
    }
}

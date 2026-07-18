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
        XCTAssertEqual(LoginCard.cardWidth, 220)
        XCTAssertEqual(LoginCard.inputWidth, 194)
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

    func testPhase4PublicSiteTemplateMappingsInstantiate() {
        _ = AIChatTemplate().astryftTheme(.neutralLight)
        _ = AIChatLandingTemplate().astryftTheme(.neutralLight)
        _ = DashboardTemplate().astryftTheme(.neutralLight)
        _ = LoginTemplate().astryftTheme(.neutralLight)
        _ = LibraryTemplate().astryftTheme(.neutralLight)
        _ = CenteredHeroTemplate().astryftTheme(.neutralLight)
        _ = PaymentFormTemplate().astryftTheme(.neutralLight)
        _ = ClassicGalleryTemplate().astryftTheme(.neutralLight)
        _ = ContactFormTemplate().astryftTheme(.neutralLight)
        _ = DocumentationTemplate().astryftTheme(.neutralLight)
        _ = DocumentationDesignTemplate().astryftTheme(.neutralLight)
        _ = DocumentationTechnicalTemplate().astryftTheme(.neutralLight)
        _ = FileExplorerTemplate().astryftTheme(.neutralLight)
        _ = GalleryHeroTemplate().astryftTheme(.neutralLight)
        _ = TableGroupedTemplate().astryftTheme(.neutralLight)
        _ = IDETemplate().astryftTheme(.neutralLight)
        _ = IncidentConsoleTemplate().astryftTheme(.neutralLight)
        _ = KanbanBoardTemplate().astryftTheme(.neutralLight)
        _ = LoginSplitTemplate().astryftTheme(.neutralLight)
        _ = LoginSSOTemplate().astryftTheme(.neutralLight)
        _ = TablePageChartTemplate().astryftTheme(.neutralLight)
        _ = MessagingShellTemplate().astryftTheme(.neutralLight)
        _ = MixedGalleryTemplate().astryftTheme(.neutralLight)
        _ = DetailPageTemplate().astryftTheme(.neutralLight)
        _ = TablePageHeatmapStatusTemplate().astryftTheme(.neutralLight)
        _ = EditorTemplate().astryftTheme(.neutralLight)
        _ = DashboardPortfolioTemplate().astryftTheme(.neutralLight)
        _ = ProductDetailTemplate().astryftTheme(.neutralLight)
        _ = ProductGalleryTemplate().astryftTheme(.neutralLight)
        _ = TablePageTemplate().astryftTheme(.neutralLight)
        _ = SettingsDialogTemplate().astryftTheme(.neutralLight)
        _ = SettingsSidebarTemplate().astryftTheme(.neutralLight)
        _ = ShellNavTemplate().astryftTheme(.neutralLight)
        _ = TablePageShoeStoreHeatmapTemplate().astryftTheme(.neutralLight)
        _ = SideGalleryTemplate().astryftTheme(.neutralLight)
        _ = ShellSideNavTemplate().astryftTheme(.neutralLight)
        _ = TableTemplate().astryftTheme(.neutralLight)
        _ = ThemeShowcaseTemplate().astryftTheme(.neutralLight)
        _ = ShellTopNavTemplate().astryftTheme(.neutralLight)

        XCTAssertEqual(AIChatTemplate().messages.count, 3)
        XCTAssertEqual(KanbanBoardTemplate().columns, ["Todo", "Doing", "Done"])
        XCTAssertEqual(ThemeShowcaseTemplate().swatches.count, 7)
    }
}

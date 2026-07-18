import SwiftUI

public struct LoginCard: SwiftUI.View {
    public static let cardWidth: CGFloat = 220
    public static let inputWidth: CGFloat = 194

    public let title: String
    public let subtitle: String?
    public let email: String
    public let password: String
    public let submitLabel: String
    public let forgotPasswordHref: String?
    public let isLoading: Bool
    public let isDisabled: Bool

    private let submitAction: () -> Void

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        title: String = "Sign in",
        subtitle: String? = "Use your account to continue.",
        email: String = "",
        password: String = "",
        submitLabel: String = "Sign in",
        forgotPasswordHref: String? = nil,
        isLoading: Bool = false,
        isDisabled: Bool = false,
        submitAction: @escaping () -> Void = {}
    ) {
        self.title = title
        self.subtitle = subtitle
        self.email = email
        self.password = password
        self.submitLabel = submitLabel
        self.forgotPasswordHref = forgotPasswordHref
        self.isLoading = isLoading
        self.isDisabled = isDisabled
        self.submitAction = submitAction
    }

    public var body: some SwiftUI.View {
        Card(width: themedCardWidth) {
            VStack(gap: .four) {
                VStack(gap: .one) {
                    Heading(title, level: 2)
                    if let subtitle {
                        SwiftUI.Text(subtitle)
                            .font(.system(size: theme.astryftSize("--text-body-size", fallback: 14)))
                    }
                }

                VStack(gap: .three) {
                    TextInput(type: .email, label: "Email", value: email, placeholder: "you@example.com", width: themedInputWidth)
                    TextInput(type: .password, label: "Password", value: password, placeholder: "Password", width: themedInputWidth)
                }

                Button(label: submitLabel, variant: .primary, size: .lg, isLoading: isLoading, isDisabled: isDisabled, isFullWidth: true, action: submitAction)
                    .frame(width: themedInputWidth)

                if let forgotPasswordHref {
                    Astryft.Link("Forgot password?", href: forgotPasswordHref, isStandalone: true)
                }
            }
        }
    }
    private var themedCardWidth: CGFloat {
        switch theme.id {
        case .matchaLight, .matchaDark, .y2kLight, .y2kDark:
            return 256
        case .gothicLight, .gothicDark:
            return 244
        case .butterLight, .butterDark:
            return 228
        case .neutralLight, .neutralDark, .stoneLight, .stoneDark, .chocolateLight, .chocolateDark:
            return Self.cardWidth
        }
    }

    private var themedInputWidth: CGFloat {
        switch theme.id {
        case .gothicLight, .gothicDark, .matchaLight, .matchaDark, .y2kLight, .y2kDark:
            return 218
        case .neutralLight, .neutralDark, .stoneLight, .stoneDark, .butterLight, .butterDark, .chocolateLight, .chocolateDark:
            return Self.inputWidth
        }
    }
}

public struct SettingsForm: SwiftUI.View {
    public let title: String
    public let email: String
    public let displayName: String
    public let notificationsEnabled: CheckboxInputValue
    public let marketingEnabled: CheckboxInputValue
    public let saveLabel: String
    public let isSaving: Bool

    private let saveAction: () -> Void

    public init(
        title: String = "Settings",
        email: String = "",
        displayName: String = "",
        notificationsEnabled: CheckboxInputValue = .checked,
        marketingEnabled: CheckboxInputValue = .unchecked,
        saveLabel: String = "Save changes",
        isSaving: Bool = false,
        saveAction: @escaping () -> Void = {}
    ) {
        self.title = title
        self.email = email
        self.displayName = displayName
        self.notificationsEnabled = notificationsEnabled
        self.marketingEnabled = marketingEnabled
        self.saveLabel = saveLabel
        self.isSaving = isSaving
        self.saveAction = saveAction
    }

    public var body: some SwiftUI.View {
        Section(variant: .section, dividers: [.bottom]) {
            VStack(gap: .four) {
                Heading(title, level: 2)

                VStack(gap: .three) {
                    TextInput(label: "Display name", value: displayName, placeholder: "Your name")
                    TextInput(type: .email, label: "Email", value: email, isRequired: true, placeholder: "you@example.com")
                    CheckboxInput(label: "Enable notifications", value: notificationsEnabled, description: "Send product and security updates.")
                    CheckboxInput(label: "Marketing emails", value: marketingEnabled, isOptional: true)
                }

                HStack(horizontalAlignment: .trailing) {
                    Button(label: saveLabel, variant: .primary, isLoading: isSaving, action: saveAction)
                }
            }
        }
    }
}

public struct TwoColumnForm: SwiftUI.View {
    public let title: String
    public let description: String?
    public let firstName: String
    public let lastName: String
    public let email: String
    public let organization: String
    public let submitLabel: String

    private let submitAction: () -> Void

    public init(
        title: String = "Profile",
        description: String? = "Keep your profile information up to date.",
        firstName: String = "",
        lastName: String = "",
        email: String = "",
        organization: String = "",
        submitLabel: String = "Submit",
        submitAction: @escaping () -> Void = {}
    ) {
        self.title = title
        self.description = description
        self.firstName = firstName
        self.lastName = lastName
        self.email = email
        self.organization = organization
        self.submitLabel = submitLabel
        self.submitAction = submitAction
    }

    public var body: some SwiftUI.View {
        Card {
            VStack(gap: .four) {
                VStack(gap: .one) {
                    Heading(title, level: 2)
                    if let description {
                        SwiftUI.Text(description)
                    }
                }

                Grid(columns: 2, gap: .three) {
                    TextInput(label: "First name", value: firstName, isRequired: true)
                    TextInput(label: "Last name", value: lastName, isRequired: true)
                    TextInput(type: .email, label: "Email", value: email, isRequired: true)
                    TextInput(label: "Organization", value: organization, isOptional: true)
                }

                Divider()

                HStack(horizontalAlignment: .trailing) {
                    Button(label: submitLabel, variant: .primary, action: submitAction)
                }
            }
        }
    }
}

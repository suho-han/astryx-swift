import SwiftUI

public enum ToggleButtonVariant: String, CaseIterable, Equatable, Sendable {
    case neutral
    case accent
    case ghost
}

public struct ToggleButton: SwiftUI.View {
    public let label: String
    public let variant: ToggleButtonVariant
    public let size: AstryftControlSize
    public let isDisabled: Bool
    public let isLoading: Bool
    public let icon: SwiftUI.Image?

    @SwiftUI.Binding private var isPressed: Bool
    @SwiftUI.State private var localIsPressed: Bool

    private let usesExternalBinding: Bool
    private let pressedChangeAction: ((Bool) -> Void)?

    public init(
        _ label: String,
        isPressed: SwiftUI.Binding<Bool>,
        variant: ToggleButtonVariant = .neutral,
        size: AstryftControlSize = .medium,
        isDisabled: Bool = false,
        isLoading: Bool = false,
        icon: SwiftUI.Image? = nil,
        pressedChangeAction: ((Bool) -> Void)? = nil
    ) {
        self.label = label
        self.variant = variant
        self.size = size
        self.isDisabled = isDisabled
        self.isLoading = isLoading
        self.icon = icon
        self._isPressed = isPressed
        self._localIsPressed = SwiftUI.State(initialValue: isPressed.wrappedValue)
        self.usesExternalBinding = true
        self.pressedChangeAction = pressedChangeAction
    }

    public init(
        _ label: String,
        isPressed: Bool = false,
        variant: ToggleButtonVariant = .neutral,
        size: AstryftControlSize = .medium,
        isDisabled: Bool = false,
        isLoading: Bool = false,
        icon: SwiftUI.Image? = nil,
        pressedChangeAction: ((Bool) -> Void)? = nil
    ) {
        self.label = label
        self.variant = variant
        self.size = size
        self.isDisabled = isDisabled
        self.isLoading = isLoading
        self.icon = icon
        self._isPressed = SwiftUI.Binding.constant(isPressed)
        self._localIsPressed = SwiftUI.State(initialValue: isPressed)
        self.usesExternalBinding = false
        self.pressedChangeAction = pressedChangeAction
    }

    public var body: some SwiftUI.View {
        SwiftUI.Button(action: togglePressed) {
            labelContent
                .frame(minHeight: theme.astryftSize(size.elementToken, fallback: fallbackHeight))
                .padding(.horizontal, theme.astryftSpacing(size.horizontalPaddingToken, fallback: fallbackHorizontalPadding))
                .padding(.vertical, theme.astryftSpacing(size.verticalPaddingToken, fallback: fallbackVerticalPadding))
                .foregroundStyle(foregroundColor)
                .background(backgroundColor)
                .overlay(
                    SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-element", fallback: 10))
                        .stroke(borderColor, lineWidth: theme.astryftSize("--border-width", fallback: 1))
                )
                .clipShape(SwiftUI.RoundedRectangle(cornerRadius: theme.astryftRadius("--radius-element", fallback: 10)))
                .opacity(isDisabled ? 0.55 : 1)
        }
        .buttonStyle(.plain)
        .controlSize(size.swiftUIControlSize)
        .disabled(isDisabled || isLoading)
        .accessibilityLabel(label)
        .accessibilityAddTraits(currentIsPressed ? .isSelected : [])
    }

    @SwiftUI.Environment(\.astryftTheme) private var theme

    private var currentIsPressed: Bool {
        usesExternalBinding ? isPressed : localIsPressed
    }

    private var fallbackHeight: CGFloat {
        switch size {
        case .small: 28
        case .medium: 32
        case .large: 36
        }
    }

    private var fallbackHorizontalPadding: CGFloat {
        switch size {
        case .small: 8
        case .medium: 12
        case .large: 16
        }
    }

    private var fallbackVerticalPadding: CGFloat {
        switch size {
        case .small: 4
        case .medium: 6
        case .large: 8
        }
    }

    private var backgroundColor: SwiftUI.Color {
        if currentIsPressed {
            switch variant {
            case .neutral:
                return theme.astryftColor("--color-accent-muted", fallback: .secondary.opacity(0.18))
            case .accent:
                return theme.astryftColor("--color-accent", fallback: .accentColor)
            case .ghost:
                return theme.astryftColor("--color-overlay-pressed", fallback: .primary.opacity(0.10))
            }
        }

        switch variant {
        case .neutral:
            return theme.astryftColor("--color-background-surface", fallback: .clear)
        case .accent:
            return theme.astryftColor("--color-accent-muted", fallback: .accentColor.opacity(0.14))
        case .ghost:
            return .clear
        }
    }

    private var foregroundColor: SwiftUI.Color {
        if isDisabled {
            return theme.astryftColor("--color-text-disabled", fallback: .secondary)
        }
        if currentIsPressed, variant == .accent {
            return theme.astryftColor("--color-on-accent", fallback: .white)
        }
        return theme.astryftColor("--color-text-primary", fallback: .primary)
    }

    private var borderColor: SwiftUI.Color {
        if currentIsPressed {
            return theme.astryftColor("--color-border-emphasized", fallback: .primary.opacity(0.25))
        }
        return theme.astryftColor("--color-border", fallback: .secondary.opacity(0.25))
    }

    @SwiftUI.ViewBuilder
    private var labelContent: some SwiftUI.View {
        SwiftUI.HStack(spacing: theme.astryftSpacing("--spacing-2", fallback: 8)) {
            if isLoading {
                SwiftUI.ProgressView()
                    .controlSize(size == .large ? .regular : .small)
            } else if let icon {
                icon
                    .imageScale(size == .large ? .medium : .small)
            }

            SwiftUI.Text(label)
                .font(.system(size: fontSize, weight: .medium))
        }
    }

    private var fontSize: CGFloat {
        switch size {
        case .small: 12
        case .medium: 14
        case .large: 17
        }
    }

    private func togglePressed() {
        guard !isDisabled, !isLoading else {
            return
        }

        let newValue = !currentIsPressed
        if usesExternalBinding {
            isPressed = newValue
        } else {
            localIsPressed = newValue
        }
        pressedChangeAction?(newValue)
    }
}

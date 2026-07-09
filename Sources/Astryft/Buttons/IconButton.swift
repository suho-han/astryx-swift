import SwiftUI

public struct IconButton: SwiftUI.View {
    public let label: String
    public let variant: ButtonVariant
    public let size: AstryftControlSize
    public let isLoading: Bool
    public let isDisabled: Bool
    public let systemImage: String?

    private let icon: SwiftUI.AnyView?
    private let action: () -> Void

    @SwiftUI.Environment(\.astryftTheme) private var theme

    public init(
        label: String,
        systemImage: String,
        variant: ButtonVariant = .ghost,
        size: AstryftControlSize = .md,
        isLoading: Bool = false,
        isDisabled: Bool = false,
        action: @escaping () -> Void
    ) {
        self.label = label
        self.variant = variant
        self.size = size
        self.isLoading = isLoading
        self.isDisabled = isDisabled
        self.systemImage = systemImage
        self.icon = nil
        self.action = action
    }

    public init<Icon: SwiftUI.View>(
        label: String,
        variant: ButtonVariant = .ghost,
        size: AstryftControlSize = .md,
        isLoading: Bool = false,
        isDisabled: Bool = false,
        @SwiftUI.ViewBuilder icon: () -> Icon,
        action: @escaping () -> Void
    ) {
        self.label = label
        self.variant = variant
        self.size = size
        self.isLoading = isLoading
        self.isDisabled = isDisabled
        self.systemImage = nil
        self.icon = SwiftUI.AnyView(icon())
        self.action = action
    }

    public var body: some SwiftUI.View {
        let style = AstryftButtonStyle(theme: theme, variant: variant, size: size, isMuted: isDisabled || isLoading)

        SwiftUI.Button(action: action) {
            SwiftUI.ZStack {
                if isLoading {
                    SwiftUI.ProgressView()
                        .progressViewStyle(.circular)
                        .controlSize(size.progressControlSize)
                        .tint(style.foregroundColor)
                } else if let systemImage {
                    SwiftUI.Image(systemName: systemImage)
                        .font(style.iconFont)
                } else if let icon {
                    icon
                }
            }
            .foregroundStyle(style.foregroundColor)
            .frame(width: style.iconButtonLength, height: style.iconButtonLength)
            .background(style.backgroundColor)
            .overlay(
                SwiftUI.RoundedRectangle(cornerRadius: style.cornerRadius, style: .continuous)
                    .stroke(style.borderColor, lineWidth: style.borderWidth)
            )
            .clipShape(SwiftUI.RoundedRectangle(cornerRadius: style.cornerRadius, style: .continuous))
            .opacity(style.opacity)
        }
        .buttonStyle(.plain)
        .disabled(isDisabled || isLoading)
        .accessibilityLabel(label)
    }
}

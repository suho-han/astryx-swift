import SwiftUI

private struct AstryftThemeKey: EnvironmentKey {
    static let defaultValue: Theme = .neutralLight
}

private struct AstryftSnapshotRenderingKey: EnvironmentKey {
    static let defaultValue = false
}

public extension EnvironmentValues {
    var astryftTheme: Theme {
        get { self[AstryftThemeKey.self] }
        set { self[AstryftThemeKey.self] = newValue }
    }

    var astryftSnapshotRendering: Bool {
        get { self[AstryftSnapshotRenderingKey.self] }
        set { self[AstryftSnapshotRenderingKey.self] = newValue }
    }
}

public extension View {
    func astryftTheme(_ theme: Theme) -> some View {
        environment(\.astryftTheme, theme)
    }
}

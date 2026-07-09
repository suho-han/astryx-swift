import AppKit
import Astryft
import SwiftUI

struct SnapshotManifest: Decodable {
    let schemaVersion: Int
    let examples: [SnapshotExample]
}

struct SnapshotExample: Decodable {
    let id: String
    let component: String
    let category: String
    let variantTags: [String]
    let stateTags: [String]
    let supportedPairs: [SnapshotPair]
    let expectedSnapshot: String
}

struct SnapshotPair: Decodable, Hashable {
    let themeVariant: String
    let scheme: String
}

struct RenderParams: Decodable {
    struct Size: Decodable {
        let width: CGFloat
        let height: CGFloat
    }

    let schemaVersion: Int
    let scale: CGFloat
    let size: Size
    let locale: String
    let dynamicTypeSize: String
    let fontAssumptions: String
    let filenameContract: String
}

struct SnapshotSchema: Decodable {
    let title: String
}

enum SnapshotError: Error, CustomStringConvertible {
    case invalidManifest(String)
    case unsupportedExample(String)
    case renderFailed(String)

    var description: String {
        switch self {
        case .invalidManifest(let message): "Invalid manifest: \(message)"
        case .unsupportedExample(let id): "Unsupported snapshot example: \(id)"
        case .renderFailed(let id): "Failed to render snapshot: \(id)"
        }
    }
}

@main
struct AstryftSnapshotGen {
    @MainActor
    static func main() throws {
        let root = URL(fileURLWithPath: FileManager.default.currentDirectoryPath)
        let manifestURL = root.appending(path: "snapshots/manifest/examples.json")
        let schemaURL = root.appending(path: "snapshots/manifest/examples.schema.json")
        let renderParamsURL = root.appending(path: "snapshots/manifest/render-params.json")
        let outputURL = root.appending(path: "snapshots/out", directoryHint: .isDirectory)

        let decoder = JSONDecoder()
        let schema = try decoder.decode(SnapshotSchema.self, from: Data(contentsOf: schemaURL))
        guard schema.title == "Astryft snapshot examples" else {
            throw SnapshotError.invalidManifest("examples.schema.json title mismatch")
        }

        let manifest = try decoder.decode(SnapshotManifest.self, from: Data(contentsOf: manifestURL))
        let renderParams = try decoder.decode(RenderParams.self, from: Data(contentsOf: renderParamsURL))
        try validate(manifest: manifest, renderParams: renderParams)

        try FileManager.default.createDirectory(at: outputURL, withIntermediateDirectories: true)

        var renderedCount = 0
        for example in manifest.examples {
            for pair in example.supportedPairs {
                let theme = try theme(for: pair.themeVariant)
                let scheme = try colorScheme(for: pair.scheme)
                let fileName = snapshotFileName(for: example, pair: pair, contract: renderParams.filenameContract)
                let destination = outputURL.appending(path: fileName)
                let view = try exampleView(for: example)
                    .astryftTheme(theme)
                    .environment(\.colorScheme, scheme)
                    .environment(\.locale, Locale(identifier: renderParams.locale))
                    .dynamicTypeSize(dynamicTypeSize(renderParams.dynamicTypeSize))
                    .environment(\.astryftSnapshotRendering, true)
                    .frame(width: renderParams.size.width, height: renderParams.size.height)
                    .background(theme.astryftColor("--color-background-body", fallback: scheme == .dark ? .black : .white))

                try render(view: SwiftUI.AnyView(view), scale: renderParams.scale, destination: destination, id: example.id)
                renderedCount += 1
            }
        }

        print("Rendered \(renderedCount) snapshots to \(outputURL.path).")
    }

    @MainActor
    static func validate(manifest: SnapshotManifest, renderParams: RenderParams) throws {
        guard manifest.schemaVersion == 1 else {
            throw SnapshotError.invalidManifest("schemaVersion must be 1")
        }
        guard renderParams.schemaVersion == 1 else {
            throw SnapshotError.invalidManifest("render params schemaVersion must be 1")
        }
        guard renderParams.scale > 0, renderParams.size.width > 0, renderParams.size.height > 0 else {
            throw SnapshotError.invalidManifest("render params scale and size must be positive")
        }
        guard renderParams.filenameContract == "<id>__<themeVariant>__<scheme>.png" else {
            throw SnapshotError.invalidManifest("filename contract mismatch")
        }
        guard !manifest.examples.isEmpty else {
            throw SnapshotError.invalidManifest("at least one example is required")
        }

        var ids = Set<String>()
        for example in manifest.examples {
            guard ids.insert(example.id).inserted else {
                throw SnapshotError.invalidManifest("duplicate example id \(example.id)")
            }
            guard example.expectedSnapshot == renderParams.filenameContract else {
                throw SnapshotError.invalidManifest("\(example.id) expectedSnapshot does not match render params")
            }
            guard !example.component.isEmpty, !example.category.isEmpty, !example.supportedPairs.isEmpty else {
                throw SnapshotError.invalidManifest("\(example.id) has missing component/category/supportedPairs")
            }
            _ = try exampleView(for: example)
            for pair in example.supportedPairs {
                guard let themeID = Theme.ID(rawValue: pair.themeVariant), let renderingScheme = RenderingScheme(rawValue: pair.scheme) else {
                    throw SnapshotError.invalidManifest("\(example.id) references unknown pair \(pair.themeVariant)/\(pair.scheme)")
                }
                guard Theme.isValidRenderingPair(themeID: themeID, renderingScheme: renderingScheme) else {
                    throw SnapshotError.invalidManifest("\(example.id) references invalid pair \(pair.themeVariant)/\(pair.scheme)")
                }
            }
        }
    }

    @MainActor
    static func render(view: SwiftUI.AnyView, scale: CGFloat, destination: URL, id: String) throws {
        let renderer = SwiftUI.ImageRenderer(content: view)
        renderer.scale = scale
        guard let image = renderer.nsImage,
              let tiff = image.tiffRepresentation,
              let bitmap = NSBitmapImageRep(data: tiff),
              let png = bitmap.representation(using: .png, properties: [:]) else {
            throw SnapshotError.renderFailed(id)
        }
        try png.write(to: destination, options: .atomic)
    }

    @MainActor
    static func exampleView(for example: SnapshotExample) throws -> SwiftUI.AnyView {
        switch example.id {
        case "button-primary":
            return SwiftUI.AnyView(Button(label: "Continue", variant: .primary, action: {}))
        case "badge-warning":
            return SwiftUI.AnyView(Badge(label: "Degraded", variant: .warning))
        case "text-input-error":
            return SwiftUI.AnyView(TextInput(type: .email, label: "Email", value: "not-an-email", isRequired: true, placeholder: "you@example.com", status: FieldStatusValue(type: .error, message: "Email must include @"), width: 200))
        case "login-card-basic":
            return SwiftUI.AnyView(LoginCard(email: "user@example.com", forgotPasswordHref: "https://example.com/reset"))
        default:
            throw SnapshotError.unsupportedExample(example.id)
        }
    }

    static func theme(for id: String) throws -> Theme {
        switch Theme.ID(rawValue: id) {
        case .neutralLight:
            return .neutralLight
        case .neutralDark:
            return .neutralDark
        case .stoneLight:
            return .stoneLight
        case .stoneDark:
            return .stoneDark
        case .gothicLight:
            return .gothicLight
        case .gothicDark:
            return .gothicDark
        case .matchaLight:
            return .matchaLight
        case .matchaDark:
            return .matchaDark
        case .y2kLight:
            return .y2kLight
        case .y2kDark:
            return .y2kDark
        case .butterLight:
            return .butterLight
        case .butterDark:
            return .butterDark
        case .chocolateLight:
            return .chocolateLight
        case .chocolateDark:
            return .chocolateDark
        case nil:
            throw SnapshotError.invalidManifest("unknown theme \(id)")
        }
    }

    static func colorScheme(for scheme: String) throws -> SwiftUI.ColorScheme {
        switch scheme {
        case RenderingScheme.light.rawValue:
            return .light
        case RenderingScheme.dark.rawValue:
            return .dark
        default:
            throw SnapshotError.invalidManifest("unknown rendering scheme \(scheme)")
        }
    }

    static func dynamicTypeSize(_ value: String) -> DynamicTypeSize {
        switch value {
        case "xSmall": .xSmall
        case "small": .small
        case "medium": .medium
        case "large": .large
        case "xLarge": .xLarge
        case "xxLarge": .xxLarge
        case "xxxLarge": .xxxLarge
        case "accessibility1": .accessibility1
        case "accessibility2": .accessibility2
        case "accessibility3": .accessibility3
        case "accessibility4": .accessibility4
        case "accessibility5": .accessibility5
        default: .medium
        }
    }

    static func snapshotFileName(for example: SnapshotExample, pair: SnapshotPair, contract: String) -> String {
        contract
            .replacingOccurrences(of: "<id>", with: example.id)
            .replacingOccurrences(of: "<themeVariant>", with: pair.themeVariant)
            .replacingOccurrences(of: "<scheme>", with: pair.scheme)
    }
}

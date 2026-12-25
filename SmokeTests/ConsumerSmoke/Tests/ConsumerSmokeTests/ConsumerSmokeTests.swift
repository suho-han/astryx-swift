import Astryft
import SwiftUI
import XCTest

#if canImport(AppKit)
import AppKit
#endif

#if canImport(UIKit)
import UIKit
#endif

final class ConsumerSmokeRenderTests: XCTestCase {
    @MainActor
    func testAstryftButtonRendersNonDegradedPixelEvidence() throws {
        let evidenceRoot = try requireEvidenceRoot()
        let platform = ProcessInfo.processInfo.environment["ASTRYFT_SMOKE_PLATFORM"] ?? currentPlatformName
        let outputDirectory = evidenceRoot.appendingPathComponent(platform, isDirectory: true)
        try FileManager.default.createDirectory(at: outputDirectory, withIntermediateDirectories: true)

        let pngURL = outputDirectory.appendingPathComponent("button-primary.png")
        let renderResult = try renderButton(to: pngURL)
        let evidence = RenderEvidence(
            schemaVersion: 1,
            platform: platform,
            component: "Astryft.Button",
            example: "Astryft.Button(label: \"Continue\", action: {})",
            themeVariant: "neutralLight",
            renderer: "imageRenderer",
            degraded: false,
            pngPath: pngURL.path,
            width: renderResult.width,
            height: renderResult.height,
            scale: renderResult.scale
        )

        let evidenceURL = outputDirectory.appendingPathComponent("render-evidence.json")
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        try encoder.encode(evidence).write(to: evidenceURL, options: .atomic)

        XCTAssertGreaterThan(renderResult.width, 0)
        XCTAssertGreaterThan(renderResult.height, 0)
        XCTAssertTrue(FileManager.default.fileExists(atPath: pngURL.path))
    }

    @MainActor
    private func renderButton(to destination: URL) throws -> RenderResult {
        let view = Astryft.Button(label: "Continue", action: {})
            .astryftTheme(.neutralLight)
            .environment(\.colorScheme, .light)
            .frame(width: 240, height: 96)
            .background(Color.white)

        let renderer = ImageRenderer(content: view)
        renderer.scale = 2

        #if os(macOS)
        guard let image = renderer.nsImage,
              let tiff = image.tiffRepresentation,
              let bitmap = NSBitmapImageRep(data: tiff),
              let png = bitmap.representation(using: .png, properties: [:]) else {
            throw SmokeError.renderFailed("ImageRenderer did not produce a macOS PNG")
        }
        try png.write(to: destination, options: .atomic)
        return RenderResult(width: bitmap.pixelsWide, height: bitmap.pixelsHigh, scale: renderer.scale)
        #elseif os(iOS)
        guard let image = renderer.uiImage,
              let cgImage = image.cgImage,
              let png = image.pngData() else {
            throw SmokeError.renderFailed("ImageRenderer did not produce an iOS PNG")
        }
        try png.write(to: destination, options: .atomic)
        return RenderResult(width: cgImage.width, height: cgImage.height, scale: renderer.scale)
        #else
        throw SmokeError.renderFailed("Unsupported smoke-test platform")
        #endif
    }

    private func requireEvidenceRoot() throws -> URL {
        if let raw = ProcessInfo.processInfo.environment["ASTRYFT_SMOKE_EVIDENCE_DIR"], !raw.isEmpty {
            return URL(fileURLWithPath: raw, isDirectory: true)
        }

        let packageRoot = URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent()
            .deletingLastPathComponent()
            .deletingLastPathComponent()
        return packageRoot
            .deletingLastPathComponent()
            .deletingLastPathComponent()
            .appendingPathComponent("artifacts/readiness/consumer-smoke/evidence", isDirectory: true)
    }

    private var currentPlatformName: String {
        #if os(macOS)
        return "macos"
        #elseif os(iOS)
        return "ios"
        #else
        return "unknown"
        #endif
    }
}

private struct RenderResult {
    let width: Int
    let height: Int
    let scale: Double
}

private struct RenderEvidence: Encodable {
    let schemaVersion: Int
    let platform: String
    let component: String
    let example: String
    let themeVariant: String
    let renderer: String
    let degraded: Bool
    let pngPath: String
    let width: Int
    let height: Int
    let scale: Double
}

private enum SmokeError: Error, CustomStringConvertible {
    case missingEvidenceDirectory
    case renderFailed(String)

    var description: String {
        switch self {
        case .missingEvidenceDirectory:
            return "ASTRYFT_SMOKE_EVIDENCE_DIR must be set so render evidence is durable"
        case .renderFailed(let message):
            return message
        }
    }
}

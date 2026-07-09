import XCTest
@testable import Astryft

final class SnapshotManifestTests: XCTestCase {
    func testSnapshotManifestFilesUseValidThemePairsAndFilenameContract() throws {
        let root = URL(fileURLWithPath: #filePath)
            .deletingLastPathComponent()
            .deletingLastPathComponent()
            .deletingLastPathComponent()
        let manifestURL = root.appendingPathComponent("snapshots/manifest/examples.json")
        let renderParamsURL = root.appendingPathComponent("snapshots/manifest/render-params.json")
        let themePairsURL = root.appendingPathComponent("snapshots/manifest/theme-pairs.json")

        let manifestData = try Data(contentsOf: manifestURL)
        let renderParamsData = try Data(contentsOf: renderParamsURL)
        let themePairsData = try Data(contentsOf: themePairsURL)
        let manifest = try JSONSerialization.jsonObject(with: manifestData) as? [String: Any]
        let renderParams = try JSONSerialization.jsonObject(with: renderParamsData) as? [String: Any]
        let themePairs = try JSONSerialization.jsonObject(with: themePairsData) as? [String: Any]
        let filenameContract = try XCTUnwrap(renderParams?["filenameContract"] as? String)
        let examples = try XCTUnwrap(manifest?["examples"] as? [[String: Any]])

        XCTAssertEqual(manifest?["schemaVersion"] as? Int, 1)
        XCTAssertEqual(renderParams?["schemaVersion"] as? Int, 1)
        XCTAssertEqual(filenameContract, "<id>__<themeVariant>__<scheme>.png")
        XCTAssertFalse(examples.isEmpty)
        let validPairs = try XCTUnwrap(themePairs?["pairs"] as? [[String: Any]])
        XCTAssertEqual(validPairs.count, 14)
        let validPairKeys = Set(validPairs.map { pair in
            "\(pair["theme"] as? String ?? pair["themeID"] as? String ?? ""):\(pair["renderingScheme"] as? String ?? "")"
        })
        XCTAssertEqual(validPairKeys.count, 14)


        var ids = Set<String>()
        for example in examples {
            let id = try XCTUnwrap(example["id"] as? String)
            XCTAssertTrue(ids.insert(id).inserted)
            XCTAssertEqual(example["expectedSnapshot"] as? String, filenameContract)
            let pairs = try XCTUnwrap(example["supportedPairs"] as? [[String: String]])
            XCTAssertEqual(pairs.count, validPairKeys.count)
            for pair in pairs {
                let themeVariant = try XCTUnwrap(pair["themeVariant"])
                let schemeValue = try XCTUnwrap(pair["scheme"])
                let themeID = try XCTUnwrap(Theme.ID(rawValue: themeVariant))
                let scheme = try XCTUnwrap(RenderingScheme(rawValue: schemeValue))
                XCTAssertTrue(validPairKeys.contains("\(themeVariant):\(schemeValue)"))
                XCTAssertTrue(Theme.isValidRenderingPair(themeID: themeID, renderingScheme: scheme))
            }
        }
    }
}

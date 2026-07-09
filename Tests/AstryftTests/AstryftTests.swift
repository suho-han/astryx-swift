import XCTest
import Astryft

final class AstryftTests: XCTestCase {
    func testMarkerExposesModuleIdentityAndVersionMetadata() {
        XCTAssertEqual(AstryftMetadata.moduleName, "Astryft")
        XCTAssertEqual(AstryftMetadata.version, "0.0.0")
    }
}

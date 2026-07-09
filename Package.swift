// swift-tools-version: 5.9

import PackageDescription

let package = Package(
    name: "Astryft",
    platforms: [
        .iOS(.v17),
        .macOS(.v14),
    ],
    products: [
        .library(
            name: "Astryft",
            targets: ["Astryft"]
        ),
        .executable(
            name: "AstryftSnapshotGen",
            targets: ["AstryftSnapshotGen"]
        ),
    ],
    targets: [
        .target(
            name: "Astryft"
        ),
        .executableTarget(
            name: "AstryftSnapshotGen",
            dependencies: ["Astryft"]
        ),
        .testTarget(
            name: "AstryftTests",
            dependencies: ["Astryft"]
        ),
    ]
)

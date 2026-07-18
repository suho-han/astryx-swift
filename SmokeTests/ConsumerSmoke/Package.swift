// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "ConsumerSmoke",
    platforms: [
        .iOS(.v17),
        .macOS(.v14),
    ],
    dependencies: [
        .package(url: "https://github.com/suho-han/astryx-swift.git", branch: "main"),
    ],
    targets: [
        .testTarget(
            name: "ConsumerSmokeTests",
            dependencies: [
                .product(name: "Astryft", package: "astryx-swift"),
            ]
        ),
    ]
)

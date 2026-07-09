import SwiftUI
import XCTest
@testable import Astryft

final class DialogContentTests: XCTestCase {
    func testDialogStoresVisibilityAndLayoutContracts() {
        var open = true
        let binding = Binding<Bool>(get: { open }, set: { open = $0 })
        let dialog = Dialog(
            isOpen: binding,
            width: 520,
            maxHeight: 720,
            position: .top,
            variant: .fullscreen,
            purpose: .form,
            isInline: true
        ) {
            Text("Dialog")
        }

        XCTAssertEqual(dialog.width, 520)
        XCTAssertEqual(dialog.maxHeight, 720)
        XCTAssertEqual(dialog.position, .top)
        XCTAssertEqual(dialog.variant, .fullscreen)
        XCTAssertEqual(dialog.purpose, .form)
        XCTAssertTrue(dialog.isInline)
    }

    func testDialogSubpartsInstantiate() {
        _ = DialogHeader(title: "Delete item", subtitle: "This cannot be undone")
        _ = DialogContent { Text("Body") }
        _ = DialogActions { Button(label: "Save", action: {}) }
        XCTAssertEqual(DialogVariant.allCases, [.standard, .fullscreen])
        XCTAssertEqual(DialogPurpose.allCases, [.required, .form, .info])
    }

    func testIconHeadingAndLinkContracts() {
        let icon = Icon(icon: "search", size: .lg, color: .accent)
        XCTAssertEqual(icon.icon, "search")
        XCTAssertEqual(icon.size, .lg)
        XCTAssertEqual(icon.color, .accent)

        let heading = Heading("Revenue", level: 8, type: .display2, accessibilityLevel: 0, color: .secondary, maxLines: 2, justify: .center, hasStrikethrough: true)
        XCTAssertEqual(heading.text, "Revenue")
        XCTAssertEqual(heading.level, 6)
        XCTAssertEqual(heading.type, .display2)
        XCTAssertEqual(heading.accessibilityLevel, 1)
        XCTAssertEqual(heading.color, .secondary)
        XCTAssertEqual(heading.maxLines, 2)
        XCTAssertEqual(heading.justify, .center)
        XCTAssertTrue(heading.hasStrikethrough)

        let link = Astryft.Link("Docs", href: "https://example.com", isExternalLink: true, target: "_blank", rel: "noopener", tooltip: "Open docs", isStandalone: true)
        XCTAssertEqual(link.href, "https://example.com")
        XCTAssertEqual(link.label, "Docs")
        XCTAssertTrue(link.isExternalLink)
        XCTAssertEqual(link.target, "_blank")
        XCTAssertEqual(link.rel, "noopener")
        XCTAssertEqual(link.tooltip, "Open docs")
        XCTAssertTrue(link.isStandalone)
    }

    func testBadgeBannerAndAvatarContracts() {
        let badge = Badge(label: "Degraded", variant: .warning, icon: "warning")
        XCTAssertEqual(badge.label, "Degraded")
        XCTAssertEqual(badge.variant, .warning)
        XCTAssertEqual(badge.icon, "warning")
        XCTAssertEqual(BadgeVariant.allCases.count, 14)

        let banner = Banner(status: .error, title: "Payment failed", description: "Retry the charge", icon: "error", isDismissable: true, container: .section)
        XCTAssertEqual(banner.status, .error)
        XCTAssertEqual(banner.title, "Payment failed")
        XCTAssertEqual(banner.description, "Retry the charge")
        XCTAssertEqual(banner.icon, "error")
        XCTAssertTrue(banner.isDismissable)
        XCTAssertEqual(banner.container, .section)

        let avatar = Avatar(name: "Suho Han", alt: "Suho", size: .large)
        XCTAssertNil(avatar.src)
        XCTAssertNil(avatar.fallbackSrc)
        XCTAssertEqual(avatar.name, "Suho Han")
        XCTAssertEqual(avatar.alt, "Suho")
        XCTAssertEqual(avatar.size, .large)
        XCTAssertEqual(AvatarStatusVariant.allCases, [.online, .away, .busy, .offline])
        _ = AvatarStatusDot(variant: .online)
    }
}

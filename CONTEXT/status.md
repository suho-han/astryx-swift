# Astryft readiness checkpoint

Date: 2026-07-16
Team task: Lane C — Deployment config, integration, and verification

## Status

Overall readiness: **UNVERIFIED**.

Astryft must remain FAIL/UNVERIFIED until both required consumer smoke lanes pass with build success, canonical remote SHA, and non-degraded pixel evidence on:

- iOS 17.x XCTest-host render smoke
- macOS 14 XCTest-host render smoke

Layout-only, missing-image, degraded, missing-PNG, or zero-dimension render evidence is diagnostics only and cannot make readiness pass.

## Deployment boundary

GitHub Pages deployment is configuration-only. The prepared workflow is manual `workflow_dispatch` only, builds the viewer with `VITE_PUBLIC_BASE=/astryx-swift/`, copies `index.html` to `404.html`, and uploads a Pages artifact. It intentionally does not call `actions/deploy-pages`; no public publish/deploy has been run or approved.

## Base URL

Viewer production artifact base: `/astryx-swift/`.

## XCTest host assumption

The checked-in consumer smoke harness is expected to exercise the public SwiftPM consumer path with XCTest-host rendering. XCTest-host output is treated as app-equivalent for this milestone only when it produces non-degraded pixel evidence with positive image dimensions and a recorded canonical remote SHA.

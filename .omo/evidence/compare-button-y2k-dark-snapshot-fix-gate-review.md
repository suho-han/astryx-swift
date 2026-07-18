# Compare Button Y2K Dark Snapshot Fix — Final Gate Review

- recommendation: APPROVE
- requestedVerdict: PASS
- confidence: HIGH
- goalId: compare-button-y2k-dark-snapshot-fix
- attemptDir: fallback `.omo/evidence` because `omo ulw-loop status --json` returned `ULW_LOOP_PLAN_MISSING`
- reviewType: design-system and functional integrity
- reviewMode: read-only except for this mandated report artifact
- blockers: []

## Original Intent

Verify the fix for the compare viewer error:

`Missing generated Swift snapshot: button-primary__y2kDark__dark.png`

The user expected the exact `/compare` state for `button-primary` and `y2kDark / dark` to show the real generated Swift snapshot after the compare-page unification work, without breaking the filename/path contract or the desktop/mobile compare UI.

## Desired Outcome

- FI1: the reported missing-snapshot error is absent for `button-primary` + `y2kDark / dark`.
- FI2: the right pane renders the genuine generated Swift PNG, not a pasted page screenshot, unrelated static image, or hidden fallback.
- FI3: the manifest → Swift generator → filename → Vite import → compare `<img>` path contract remains intact.
- FI4: supplied captures are current and valid, and the compare UI remains coherent at desktop and mobile sizes without horizontal overflow.

## User Outcome Review

FI1–FI4 pass.

The live page at `http://100.73.225.85:4173/compare` was driven to the exact requested state in a fresh Chromium session. The selected buttons were `button-primary` and `y2kDark / dark`; the metadata displayed `button-primary__y2kDark__dark.png`; the missing-snapshot text count was `0`; and the Swift pane contained one complete 1280×960 image.

The image source was `/assets/button-primary__y2kDark__dark-4yaiEHh4.png`. A direct request returned HTTP 200, `image/png`, and 28,013 bytes. Its SHA-256 was:

`3b9783150f27f5ccefca529d3fbd67579606c22f50b73200b44dfbb8b40bc3b5`

That hash exactly matched:

- `snapshots/out/button-primary__y2kDark__dark.png`
- `viewer/dist/assets/button-primary__y2kDark__dark-4yaiEHh4.png`
- the independently reproduced temporary production build asset
- the independently regenerated temporary Swift snapshot

This byte identity proves the compare pane is serving the intended generated artifact rather than a substitute.

At 1440×900 and 390×844 viewports, the document reported no horizontal overflow. Fresh full-page browser captures were directly inspected during this gate: the desktop layout retained the control sidebar and two comparison panes; the mobile layout stacked controls and panes cleanly. No missing-state text, clipping, black compositor gaps, or incoherent state was visible.

## Generated Snapshot Path Contract

The current source preserves one consistent contract end to end:

1. `snapshots/manifest/examples.json` declares `button-primary` support for `{ "themeVariant": "y2kDark", "scheme": "dark" }`.
2. `snapshots/manifest/render-params.json` defines `<id>__<themeVariant>__<scheme>.png`.
3. `Sources/AstryftSnapshotGen/main.swift:81-96` iterates each supported pair, resolves the theme/scheme, computes the filename, renders the real SwiftUI view with `SwiftUI.ImageRenderer`, and writes the PNG.
4. `Sources/AstryftSnapshotGen/main.swift:238-243` substitutes the same three contract fields, producing `button-primary__y2kDark__dark.png`.
5. `viewer/src/manifest.js:111-115` computes the same filename from the same manifest inputs.
6. `viewer/src/compare.jsx:6-14` imports actual files from `snapshots/out/*.png` as Vite asset URLs and resolves the selected filename.
7. `viewer/src/compare.jsx:46-49,79-87` renders the resolved URL in an `<img>` and uses `MissingSnapshot` only when no imported asset exists.

The fix is therefore genuine regeneration through the intended pipeline. It does not suppress the error, hardcode a special-case URL, or replace the compare UI with a screenshot.

## Reproduced Evidence

### Runtime

- Exact `/compare` URL: HTTP 200.
- Selected state: `button-primary`; `y2kDark / dark`.
- Missing generated snapshot count: `0`.
- Rendered asset: `/assets/button-primary__y2kDark__dark-4yaiEHh4.png`.
- Image state: complete, natural size 1280×960.
- Browser resource entry: 28,013 decoded bytes.
- Direct asset response: HTTP 200, `image/png`, 28,013 bytes.
- Desktop overflow: false at 1440×900.
- Mobile overflow: false at 390×844; `scrollWidth === clientWidth === 390`.
- Browser console errors: none.
- Browser page errors: none.

### Build and generation

- `npm run manifest:validate`: PASS for 4 examples.
- `cd viewer && npm run validate`: PASS for 4 examples.
- Temporary out-of-tree Vite build: PASS; emitted `button-primary__y2kDark__dark-4yaiEHh4.png`.
- Isolated temporary-copy `swift run AstryftSnapshotGen`: PASS; rendered 56 snapshots.
- Isolated regenerated target: valid 1280×960 RGBA PNG, 28,013 bytes, exact expected SHA-256.
- Isolated `swift test`: PASS, 50 tests, 0 failures.
- `git diff --check`: PASS.

The generator and production build were reproduced outside the workspace so verification did not rewrite the intentionally dirty source tree or its generated snapshot directory.

## Capture Freshness and Hygiene

Supplied evidence:

- `artifacts/visual-qa/snapshot-missing-fix/compare-button-y2k-dark-desktop.png`
  - valid RGB PNG
  - 1440×1362
  - modified 2026-07-17 18:32:58 +0900
- `artifacts/visual-qa/snapshot-missing-fix/compare-button-y2k-dark-mobile.png`
  - valid RGB PNG
  - 780×5420
  - modified 2026-07-17 18:33:16 +0900

Both captures are newer than:

- `viewer/src/compare.jsx` — 17:09:23 +0900
- `viewer/src/manifest.js` — 16:41:44 +0900
- `Sources/AstryftSnapshotGen/main.swift` — 16:41:44 +0900
- `snapshots/manifest/examples.json` — 16:41:44 +0900
- generated target PNG — 18:29:58 +0900

Direct inspection found both supplied captures fully composited and consistent with the fresh live-browser state. The displayed target content matches the separately opened generated PNG. The evidence is not stale or defective.

## Direct Remove-AI-Slops / Overfit Pass

- Excessive or useless tests: none added for this fix.
- Deletion-only or requested-removal tests: none.
- Tests that merely assert the missing text was removed: none.
- Tautological tests: none.
- Implementation-mirroring tests: none.
- Prompt/prose pinning tests: none.
- Unnecessary production extraction, parsing, or normalization: none introduced.
- Fake guard or special-case asset mapping: none.
- Obvious comments, broad catches, debug logging, vague TODOs, commented-out code, and speculative dependencies: none in the scoped production path.
- Oversized scoped production modules: none.
  - `viewer/src/compare.jsx`: 144 pure LOC.
  - `viewer/src/manifest.js`: 134 pure LOC.
  - `Sources/AstryftSnapshotGen/main.swift`: 221 pure LOC.

The fix is the smallest truthful rung: execute the existing generator so the already-declared manifest pair has its real output. No false-confidence test or unnecessary production layer was added.

## Programming / Maintenance Pass

- The filename is derived independently by Swift and JavaScript from one manifest contract and checked by both manifest/viewer validators.
- The generator uses atomic PNG writes and fails explicitly on unsupported examples, unknown themes/schemes, invalid pairs, or failed image rendering.
- The viewer displays an explicit fallback only when the import is genuinely absent.
- Source files remain below the 250 pure-LOC ceiling and have identifiable responsibilities.
- The scoped implementation contains no unsafe HTML injection, untyped escape hatch, broad error suppression, or hidden runtime rewrite.

NOTE: `Sources/AstryftSnapshotGen/main.swift` is in the 200–250 warning band at 221 pure LOC. This is a maintenance note only; it does not violate FI1–FI4.

## Code-Review Report Coverage

The existing `.omo/evidence/compare-unification-gate-review.md` explicitly contains Remove-AI-Slops/overfit and Programming/Maintenance sections, including useless/deletion-only/tautological/implementation-mirroring tests, unnecessary normalization, file-size checks, build evidence, and evidence gaps.

That report predates this fix and described missing snapshots as accepted debt, so it was not used to prove the current outcome. This gate independently performed the same skill-perspective checks over the current production path, tests, generated artifact, build, runtime, and captures.

No separate post-fix executor code-review report was supplied. Direct gate coverage supports completion; this is an evidence NOTE rather than a criterion failure.

## Findings

- [product] PASS: the exact missing-snapshot error no longer exists for the requested state.
- [product] PASS: the right pane displays the real generated Swift PNG.
- [product] PASS: desktop and mobile compare layouts remain coherent and free of horizontal overflow.
- [evidence] PASS: supplied captures are valid, fresh, fully composited, and consistent with newly reproduced live state.
- [evidence] PASS: generated source, built asset, temporary rebuild asset, and live response are byte-identical.
- [maintenance] NOTE: the generated `snapshots/out` and `viewer/dist` artifacts are intentionally ignored; README documents that regeneration precedes viewer validation/build.

## Blocking

None.

## Checked Artifact Paths

- `viewer/src/compare.jsx`
- `viewer/src/manifest.js`
- `viewer/src/compare.css`
- `viewer/src/main.jsx`
- `viewer/src/styles.css`
- `viewer/scripts/validate-viewer.mjs`
- `viewer/package.json`
- `viewer/dist/index.html`
- `viewer/dist/assets/button-primary__y2kDark__dark-4yaiEHh4.png`
- `Sources/AstryftSnapshotGen/main.swift`
- `Tests/AstryftTests/SnapshotManifestTests.swift`
- `snapshots/manifest/examples.json`
- `snapshots/manifest/examples.schema.json`
- `snapshots/manifest/render-params.json`
- `snapshots/manifest/theme-pairs.json`
- `snapshots/manifest/validate-manifest.mjs`
- `snapshots/tokens/themes.json`
- `snapshots/out/button-primary__y2kDark__dark.png`
- `artifacts/visual-qa/snapshot-missing-fix/compare-button-y2k-dark-desktop.png`
- `artifacts/visual-qa/snapshot-missing-fix/compare-button-y2k-dark-mobile.png`
- `.omo/evidence/compare-unification-gate-review.md`
- `README.md`
- `DESIGN.md`
- current working-tree status/diff
- live `http://100.73.225.85:4173/compare`
- live `http://100.73.225.85:4173/assets/button-primary__y2kDark__dark-4yaiEHh4.png`
- isolated temporary generator output and temporary Vite build output

## Exact Evidence Gaps

- No ulw-loop plan or attempt directory exists; the mandated fallback report path is used.
- No separate post-fix executor report, code-review report, manual-QA matrix, or notepad path was supplied or found.
- Capture files do not embed a revision/build identifier; freshness is established by timestamps, valid signatures/dimensions, matching visible state, and byte-identical source/build/live artifacts.
- The in-app Browser plugin exposed no browser backend. The exact URL was instead driven with the installed real-Chromium `agent-browser` fallback.
- No independent subagent surface was exposed for an additional dual-reviewer visual pass. This final gate directly inspected the captures, source, runtime DOM/state, generated output, and live asset.

None of these gaps violates FI1–FI4.

## Final Recommendation

APPROVE. The runtime fix is genuine, the generated snapshot contract is intact, the supplied evidence is fresh and valid, and the compare UI remains functionally coherent.

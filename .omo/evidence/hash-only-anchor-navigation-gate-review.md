# Final Gate Review: Hash-Only Anchor Navigation

- recommendation: **APPROVE**
- confidence: **HIGH**
- reviewed state: working-tree diff on `0350cc66794c342d6d4e9c765b8af95d6e88b0bd`
- review type: design-system and functional integrity, read-only
- blockers: `[]`

## Original Intent

Resolve the selected PR #1 accessibility feedback without widening scope: hash-only same-page links in the React/Vite viewer must retain native browser anchor behavior instead of being intercepted by the SPA route handler.

## Desired Outcome

1. `href="#landing-main"` is not passed through `preventDefault()` or `history.pushState()`.
2. Activating the landing-page skip link updates the URL hash and moves the target to the top while the route remains `landing`.
3. Same-origin `/compare` links continue to use the SPA navigation path.
4. No blocking functional or accessibility regression is introduced by the exact three-line diff.

## Success-Criterion Review

### C1: Address only the selected feedback

**PASS.** The only source change is a three-line early-return guard at `viewer/src/main.jsx:55`:

```jsx
if (link.getAttribute('href')?.startsWith('#')) {
  return;
}
```

It is placed immediately before route parsing and `preventDefault()`. It changes only authored href values beginning with `#`; external-link handling and the existing `/` and `/compare` SPA route allowlist are unchanged. Diff size is 3 additions, 0 deletions.

### C2: Restore native hash navigation and preserve `/compare` SPA navigation

**PASS.** Fresh production-build browser execution observed:

```json
{
  "focusedText": "Skip to main content",
  "afterSkip": {
    "href": "http://127.0.0.1:4176/#landing-main",
    "hash": "#landing-main",
    "y": 78,
    "route": "landing",
    "targetTop": 0,
    "click": {
      "href": "#landing-main",
      "defaultPrevented": false
    }
  },
  "afterCompare": {
    "href": "http://127.0.0.1:4176/compare",
    "hash": "",
    "route": "compare",
    "heading": "React original vs Swift snapshot",
    "click": {
      "href": "/compare",
      "defaultPrevented": true
    }
  },
  "failed": [],
  "notFound": [],
  "consoleErrors": []
}
```

This directly distinguishes native hash behavior from SPA interception. The landing source has the skip link at `viewer/src/landing.jsx:19` and the matching main target at `viewer/src/landing.jsx:21`.

### C3: No blocking issue introduced by this diff

**PASS.** The fresh production build and viewer validator both exited 0. The browser run had no failed requests, 404 responses, or console errors. `git diff --check` exited 0.

## User Outcome Review

The shipped behavior matches the user-visible accessibility outcome. A keyboard user can Tab to “Skip to main content” and activate it through the browser’s native same-page-anchor path. The application stays on the landing route and positions `#landing-main` at the viewport top. Opening the comparison viewer still performs the intended client-side route transition.

## Direct `remove-ai-slops` / Overfit Pass

- The production guard is necessary and uses the platform’s native anchor behavior by declining interception.
- No helper, abstraction, parser, normalization layer, dependency, comment, compatibility shim, logging, or unrelated branch was added.
- No test files changed. Therefore the diff contains no deletion-only tests, requested-removal assertions, tautological assertions, implementation-mirroring tests, excessive fixtures, or useless test volume.
- `viewer/src/main.jsx` measures 75 pure LOC, below the 250-LOC ceiling.
- The authored attribute is the correct check: `link.getAttribute('href')` preserves the leading `#`, unlike the resolved absolute `link.href`.
- No slop or maintenance-burden finding violates C1-C3.

## Direct `programming` Pass

- Minimal root-seam change in the single document click handler.
- Existing guard-clause style is preserved.
- No new type escape hatch, exception path, parameter, mutable state, variant chain, logging, public API, or dependency.
- No scope drift or speculative hardening.
- Automated regression coverage is absent, but C1-C3 do not require a new test and the user-visible boundary was independently exercised against the production build. This is a NOTE, not a blocker.

## Existing Report Coverage

No current-attempt code-review report, manual QA matrix, or notepad was found. The evidence directory was inspected before judgment. The two existing reports concern unrelated compare-viewer work and were not used to approve this change.

Because no applicable report exists, it cannot explicitly demonstrate the required `remove-ai-slops` and `programming` perspectives. The direct passes above cover those perspectives and found no criterion violation.

## Checked Artifact Paths

- `viewer/src/main.jsx`
- `viewer/src/landing.jsx`
- `viewer/src/shared.jsx`
- `viewer/package.json`
- `DESIGN.md`
- `/tmp/astryx-viewer-playwright/landing-after-skip.png`
- `/tmp/astryx-viewer-playwright/skip-link-after.png`
- `.omo/evidence/compare-button-y2k-dark-snapshot-fix-gate-review.md` (inspected for relevance; unrelated)
- `.omo/evidence/compare-unification-gate-review.md` (inspected for relevance; unrelated)

## Reproduced Commands

- `npm run build` — PASS
- `npm run validate` — PASS (`Viewer validation passed for 4 examples.`)
- Vite production preview plus real Chromium/Playwright keyboard and click execution — PASS
- `git diff --check` — PASS

## Exact Evidence Gaps

- No ulw-loop plan exists, so the required fallback report path is used.
- No current-attempt code-review report exists.
- No current-attempt manual QA matrix exists.
- No current-attempt notepad path exists.
- No automated regression test covers `handleDocumentClick`.

None of these gaps is required by C1-C3, and direct source/build/browser evidence proves the requested observable outcome.

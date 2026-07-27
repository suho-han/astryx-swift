# Project Status

## Current execution

- Astryx public-site parity execution is active under the approved plan in `CONTEXT/astryx-site-parity-plan.md`.
- Theme parity is implemented for the seven pinned built-in Astryx packages and 14 valid rendering pairs.
- Docs parity is implemented for the 21 public docs routes as Swift/Astryft-specific mirrors under `docs/`.
- Template parity is implemented for the 42 public template routes under the locked Swift API, focused visual QA, responsive visual QA, and fixture behavior evidence contract.
- Component parity is implemented for all 198 public `/components/*` routes under the locked route contract.

## Current component parity state

- `snapshots/manifest/component-parity-contract.json` records 198 implemented component routes, 0 partial routes, and 0 current Swift API mappings.
- `snapshots/manifest/component-promotion-evidence.json` records 198/198 passed component routes:
  - 57 fixture interaction transcripts.
  - 98 static no-control attestations.
  - 40 Swift API/behavior attestations for behavior-only hooks/providers.
  - 3 non-renderable API attestations for utility routes.
- Renderable component routes retain React-vs-Swift visual QA evidence and fixture transcript/static attestation validation.
- Behavior-only and non-renderable routes use source-backed Swift API evidence: exact Swift public API mapping, source declaration path/proof pattern/source hash, implementation evidence, parity verification evidence, and `swift test --filter AstryftPhase3ContractTests` verification command evidence.

## Phase 7H behavior-only/non-renderable component promotion checkpoint

- Extended `snapshots/manifest/generate-component-promotion-evidence.mjs` so implemented behavior-only hooks/providers and non-renderable utilities emit deterministic non-visual promotion evidence with `swift-api-behavior-attestation` or `non-renderable-api-attestation`, `supportedPairs: 0`, exact Swift public API evidence, source-backed Swift declaration references, implementation evidence, parity verification evidence, behavior/API verification command evidence, and explicit no-visual attestations.
- Extended `snapshots/manifest/validate-site-inventory.mjs` so renderable implemented component routes still require visual report evidence and fixture transcripts/static attestations, while behavior-only/non-renderable implemented routes require strict API/behavior attestations, source declaration hashes/proof patterns, behavior/API verification command evidence, and no fake visual report fields. The validator also re-hashes referenced component visual QA reports and checks every visual route has 14 passing React/Swift PNG rows at the expected dimensions.
- Promoted the final 43 partial `/components/*` rows to `implemented`: 40 behavior-only hook/provider rows and 3 non-renderable utility rows.
- Regenerated `snapshots/manifest/component-promotion-evidence.json`: 198/198 component routes passed, with 57 interactive fixture transcripts, 98 static no-control attestations, 40 Swift API/behavior attestations, and 3 non-renderable API attestations.
- Updated `snapshots/manifest/component-parity-contract.json` to zero remaining partial mappings: `/components` parity now records 198 implemented, 0 partial, 0 missing, and 155 renderable visual QA examples.
- Verification passed: `npm run manifest:validate`, `npm run component-promotion:evidence -- --no-build`, `npm --prefix viewer run validate`, `swift test --filter AstryftPhase3ContractTests`, `node --check snapshots/manifest/generate-component-promotion-evidence.mjs`, `node --check snapshots/manifest/validate-site-inventory.mjs`, `npm run site-inventory:validate`, and scoped `git diff --check` on the changed promotion/status/artifact files.
- Boundary: component parity is implemented for the locked public route contract through either renderable visual/fixture evidence or non-visual Swift API/behavior evidence; this still does not claim arbitrary live Astryx site JavaScript internals outside the pinned public component route contract.

## Durable evidence for active Ultragoal G001

- Cleanup report: `artifacts/ultragoal/G001/component-zero-partial-cleaner-report.json`.
- Verification report: `artifacts/ultragoal/G001/component-zero-partial-verification-report.json`.
- Review request: `artifacts/ultragoal/G001/component-zero-partial-review-request.md`.
- Architect review artifact: `artifacts/ultragoal/G001/component-zero-partial-architect-review.json`.
- Executor QA/red-team artifact: `artifacts/ultragoal/G001/component-zero-partial-qa-report.json`.

## Notes

- Historical public-site parity checkpoints before Phase 7H are summarized here rather than expanded line-by-line. The authoritative contracts and generated evidence are the JSON manifests under `snapshots/manifest/` and the visual QA artifacts under `artifacts/visual-qa/`.
- The implementation remains scoped to the pinned public route contracts and local Swift/Astryft parity artifacts.

## Astryft readiness intro checkpoint

- Readiness execution for the approved ralplan plan is integrated under team run `execute-the-approved-ralplan-p-a21979f9`.
- Overall readiness is **PASSED** for the current macOS-only gate: public remote `main` matches local HEAD (`d6cc3667fb47ccaf1f111bf72127841e211e5157`), and the required smoke host is the current macOS 26.x environment.
- macOS 26.6 consumer smoke builds/tests successfully against the canonical public remote SHA and produces non-degraded `Astryft.Button(label: "Continue", action: {})` pixel evidence through `imageRenderer`; see `artifacts/readiness/consumer-smoke/report.json`. iOS simulator coverage is intentionally no longer part of the readiness gate.
- GitHub Pages deployment is enabled through `.github/workflows/deploy-viewer.yml` with base `/astryx-swift/`; the workflow now uploads the Pages artifact and publishes it via `actions/deploy-pages@v4`.

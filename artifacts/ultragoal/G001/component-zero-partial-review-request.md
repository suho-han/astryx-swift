# Component zero-partial review request

Review target files:
- `snapshots/manifest/generate-component-promotion-evidence.mjs`
- `snapshots/manifest/validate-site-inventory.mjs`
- `snapshots/manifest/component-promotion-evidence.json`
- `snapshots/manifest/component-parity-contract.json`
- `snapshots/manifest/site-inventory.json`
- `CONTEXT/status.md`
- `artifacts/ultragoal/G001/component-zero-partial-cleaner-report.json`
- `artifacts/ultragoal/G001/component-zero-partial-verification-report.json`
- `artifacts/ultragoal/G001/component-zero-partial-architect-review.json`
- `artifacts/ultragoal/G001/component-zero-partial-qa-report.json`

Claim: all 196 public `/components/*` routes are implemented under the locked route contract. Renderable routes retain visual/fixture evidence; behaviorOnly/nonRenderable routes use source-backed Swift API/behavior attestations. Non-visual evidence includes exact Swift public API, Swift source declaration path/proofPattern/sourceSha256, implementation evidence, parity verification, and `swift test --filter AstryftPhase3ContractTests` verification command evidence.

Known verification after final fix:
- `npm run manifest:validate` passed for 198 examples.
- `npm run component-promotion:evidence -- --no-build` generated 196 passed: 57 interactive, 98 static, 38 Swift API/behavior, 3 non-renderable API.
- `npm --prefix viewer run validate` passed for 198 examples.
- `swift test --filter AstryftPhase3ContractTests` passed 8 tests.
- `node --check` passed for generator and validator.
- `npm run site-inventory:validate` passed.
- `git diff --check` passed on changed promotion/status/artifact files.
- Direct audit shows `component-parity-contract.json` has 196 implemented, `currentSwiftApiMappings.length === 0`, `remainingPartialRoutes === 0`, and all 41 nonvisual evidence rows have sourceReferences plus verificationCommands.

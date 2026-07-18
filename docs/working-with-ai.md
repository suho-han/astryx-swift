# Working with AI

Source route: https://astryx.atmeta.com/docs/working-with-ai

## Swift/Astryft scope

The public Astryx route explains how to give AI coding tools the right React design-system context through the Astryx CLI, generated agent docs, dense output, and MCP. Astryft does not currently ship that CLI or MCP integration for Swift. The Swift mirror is therefore a repository-context checklist for agents working in this SwiftUI port.

AI-assisted changes should inspect the Swift declarations, tests, manifests, and current status before editing. Do not infer Swift APIs from public React examples unless the matching Swift type exists in `Sources/Astryft`.

## Current implementation status

- Phase 0 inventory locked the public site scope and records that docs/components/templates/themes parity is incomplete.
- Phase 1 covers the built-in theme registry/token/rendering-pair contract only.
- Phase 2 docs mirrors translate public route intent into Swift-specific guidance; they do not create CLI, MCP, template, or component parity.
- The current verified baseline is representative visual QA, not full public-site coverage.

## AI workflow for this repo

1. Read `CONTEXT/status.md` and `CONTEXT/astryx-site-parity-plan.md` for phase boundaries.
2. Inspect the target Swift files under `Sources/Astryft/` and the focused tests under `Tests/AstryftTests/` before proposing APIs.
3. Prefer existing component and token patterns; keep diffs small and avoid new dependencies.
4. Use `.astryftTheme(_:)`, `Theme`, `ThemeVariant`, and token-backed components rather than hardcoded design values.
5. Update directly affected tests/docs when behavior changes. Do not update inventory, validator, or status files unless that is explicitly assigned.
6. For visual changes, use the snapshot/visual QA path described in `docs/getting-started.md` and narrow the run to the affected example where possible.

## Key APIs and files

- `CONTEXT/status.md` — current execution facts, phase boundaries, and verification evidence.
- `CONTEXT/astryx-site-parity-plan.md` — approved public-site parity plan and route list.
- `docs/getting-started.md` and `docs/architecture.md` — package usage and repository architecture.
- `Sources/Astryft/` — actual Swift public API surface.
- `Tests/AstryftTests/` — focused behavior and contract examples.
- `snapshots/manifest/site-inventory.json` — locked public site route inventory.
- `snapshots/manifest/theme-parity-contract.json`, `snapshots/tokens/themes.json`, and `snapshots/manifest/theme-pairs.json` — Phase 1 theme contract sources.
- `viewer/` and `viewer/scripts/capture-react-fixtures.mjs` — React comparison tooling for visual evidence.

## Verification guidance

- For docs-only changes, read back the changed docs and confirm each required route/source/scope/status/API/verification/boundary section is present.
- For source changes made by an AI agent, run the most focused Swift test or visual QA scenario that covers the change.
- Do not use broad project gates as a substitute for checking the user-facing route or API that changed.
- Record exact commands and observed outputs when handing work back to another agent.

## Boundaries versus the web docs

- `npx astryx init --features agents`, `--dense`, generated Cursor/Codex/Claude rules, and the public MCP server are Astryx web tooling, not current Astryft Swift tooling.
- The public route's React knowledge checks, import paths, and component prop questions do not validate SwiftUI correctness.
- AI agents must not invent Swift ports for public components, templates, hooks, or providers that are still missing or deferred.
- This document is guidance for repository work; it does not claim that Astryft has public-site AI tooling parity.

This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.

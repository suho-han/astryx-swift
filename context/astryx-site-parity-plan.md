# Astryx Public Site Parity Plan

Status: approved for Ultragoal execution
Date: 2026-07-14
Approved ralplan artifact: `.gjc/_session-019f5fbc-921f-7000-8e69-ec39e90b225f/plans/ralplan/019f5fbc-921f-7000-8e69-ec39e90b225f/pending-approval.md`
Execution scope: Phase 0 inventory lock first; broader implementation requires explicit decomposition and verification.

## Objective

Bring Astryft from the current representative SwiftUI port and 350-row visual QA baseline to scoped parity with the public Astryx site surfaces at `https://astryx.atmeta.com/`: docs, components, templates, and themes.

This is not a claim that the current repository is ready for full parity. The current approved baseline covers 25 representative examples across 14 valid theme/rendering pairs. Full site parity requires a locked inventory, route-to-API mapping, additional implementation batches, behavior/accessibility gates, and expanded QA.

## Current baseline

- Themes: seven registered theme families are present in the repo token registry: Neutral, Stone, Gothic, Matcha, Y2K, Butter, Chocolate. Current snapshot policy covers 14 valid theme/render pairs.
- Visual QA: deterministic React-vs-Swift capture is implemented and approved for 25 examples × 14 pairs = 350 rows.
- Public site inventory observed so far:
  - Docs: 20 `/docs/*` routes.
  - Components/hooks/providers/utilities: 196 `/components/*` routes.
  - Templates: sitemap reports 42 `/templates/*` routes; the templates page also contains multiple playground-backed examples. Phase 0 must reconcile route count, cards, categories, and playground payloads before implementation.
  - Themes: site theme presentation must be pinned and reconciled against the repo registry rather than inferred from a live mutable page.

## Principles

1. Inventory before implementation: parity must be measured against a pinned, reproducible public-site snapshot, not rough live-site counts.
2. SwiftUI-native semantics with Astryx naming: mirror Astryx component names and concepts where they make sense; document Swift-native equivalents or non-applicability for web-only hooks/providers.
3. No fake parity: `partial` and `deferred` entries do not satisfy parity closeout. A route is complete, explicitly non-applicable with rationale and approval, or still open.
4. Separate evidence by surface type: renderable UI uses visual QA; hooks/providers use API/behavior tests and docs; templates require reusable Swift templates or clearly marked fixture-only examples.
5. Preserve the approved baseline: the current 350-row approved state must be checkpointed before expanding manifests, render sizes, or QA expectations.

## Decision drivers

1. Breadth: the public site is much larger than the current Swift subset: 20 docs routes, 196 component routes, and 42 template routes in the sitemap.
2. Reproducibility: a live website can drift independently from pinned package versions; parity must record source revision, retrieval time, canonical URLs, and content hashes.
3. Verification quality: static PNG comparison alone cannot prove behavior, accessibility, keyboard/focus support, platform support, or Swift API completeness.

## Recommended decision

Use coverage-first incremental parity: create a pinned inventory and route-to-API contract first, then execute implementation in batches with batch-level gates and approvals.

## Phase 0 — Inventory lock and coverage contract

Create a reproducible inventory artifact and validator before new parity implementation.

Proposed artifact: `snapshots/manifest/site-inventory.json`.

Required schema fields: source metadata, route, kind, Swift mapping, coverage state, owner batch, renderability, platforms, evidence, non-applicability rationale.

Acceptance: sitemap and live navigation reconciled; template route/card/playground counts resolved; every route has owner and state; validator fails on unmapped/unowned/undocumented deferred routes; current 350-row baseline checkpointed with report path/hash.

## Phase 1 — Theme parity contract

Reconcile public site themes with repo registry themes; decide built-in token scope versus custom theme/override/provider scope; validate theme pairs; add typed-token completeness checks.

## Phase 2 — Docs parity

Mirror 20 public docs routes with Swift-specific content: getting-started, browser-support, layout, migration, principles, styling, styling-libraries, theme, working-with-ai, tokens, color, elevation, icons, illustrations, motion, shape, spacing, typography, cli, core.

## Phase 3 — Component parity batches

Batch 3A: foundation/action/content/layout. Batch 3B: forms/feedback/navigation/overlay/data display. Batch 3C: complex surfaces and web-only APIs such as AppShell, command palette, menus, table, chat, typeahead, tree, providers/hooks.

## Phase 4 — Template parity

Inventory sitemap template routes, page cards, categories, and playground payloads. Count reusable Swift templates separately from fixture-only examples. Add per-example viewport/render support for full-page and shell templates.

## Phase 5 — QA expansion

Extend deterministic QA with per-example render parameters, route ownership, capture metrics, threshold or human-approval policy, and behavior/API/docs gates for non-renderable surfaces.

## Phase 6 — Closeout

No missing, partial, or deferred rows remain for the approved parity milestone. Non-applicable rows have rationale and approval. Final evidence is recorded in docs/checklists and CONTEXT/status.

## Verification plan

Run inventory validator, manifest validator, zero-dep check, Swift tests, snapshot generation, visual QA, viewer validation, docs review, iOS/macOS build coverage, dynamic type/accessibility review, keyboard/focus behavior checks, and typed token/API completeness checks.

## ADR

Decision: adopt coverage-first incremental parity with a pinned public-site inventory and route-to-API contract before implementation.

Alternatives rejected: big-bang full parity, docs/templates-first parity as the primary path, and components-only parity.

Intent reconciliation: the user clarified the target is the public Astryx site docs, components, templates, and themes, not only the current 25-example visual QA set.

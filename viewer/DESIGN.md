# Viewer Design System

## 1. Product Context

The viewer is an operational comparison tool for reviewing a live React original beside a generated Swift snapshot. Its first-screen purpose is selection, provenance, and visual comparison; it is not a product landing page or an editorial surface. New review controls must remain compact, local to the comparison workflow, and visually subordinate to the selected example and the two render panes.

The existing surface is deliberately neutral: a soft gray application background, white controls and panels, charcoal text, and a red-only exception state. This document extracts the pre-G004 viewer language before approval UI is added. The design decision is to preserve this comparison-tool grammar: compact header, a left-hand review/control rail, metadata pills, and a right-hand render comparison area with restrained borders and shadow.

## 2. Foundations

### Color

| Token | Value | Use |
| --- | --- | --- |
| `--viewer-page` | `#f1f1f1` | Page background and default light render surface fallback. |
| `--viewer-surface` | `#ffffff` | Selects, metadata pills, and pane bodies. |
| `--viewer-text` | `#171717` | Primary text and pane titles. |
| `--viewer-muted` | `#525252` | Supporting text and metadata labels. |
| `--viewer-border` | `#d4d4d4` | Controls, pills, and pane perimeter. |
| `--viewer-divider` | `#e5e5e5` | Pane title divider. |
| `--viewer-dark-surface` | `#1b1b1b` | Explicit dark-scheme render surfaces. |
| `--viewer-danger-border` | `#e33f4a` | Fatal or missing-state outline. |
| `--viewer-danger-surface` | `#facecb` | Fatal or missing-state fill. |
| `--viewer-danger-text` | `#89001a` | Fatal or missing-state text. |

The approval controls use these existing neutral tokens. Action emphasis is expressed through native button state and the documented danger token for Deny, never a new theme or decorative color system.

### Typography

- Family: `Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
- Primary page title: 28px, normal letter spacing, bold weight through the browser/default heading treatment.
- Body copy: inherited 16px system scale.
- Compact review section heading: 16px, bold weight.
- Labels, eyebrow, and metadata: 12px; labels and eyebrow use bold weight.
- Eyebrow: 12px, 0.08em tracking, uppercase.
- Metadata uses muted text with `strong` for values.

### Spacing and Shape

- Base increment: 4px. Existing spacing steps are 4, 6, 8, 9, 10, 12, 16, 20, 24, and 32px.
- Page inset: 32px desktop, 20px at widths at or below 900px.
- Header and comparison gap: 24px and 20px respectively.
- Compact controls: 6px to 10px label gap; 7px to 10px compact filter padding; 8px by 10px selection-button padding; minimum selection target height 46px.
- Metadata pills: 6px by 10px padding and 999px radius.
- Pane: 16px radius, 1px border, and `0 8px 24px rgb(0 0 0 / 6%)` shadow.
- Conventional controls are compact with 10px radius; exceptions use 12px radius.

## 3. Layout and Responsive Behavior

- The viewer uses a full-height document shell with no centered marketing container.
- Header is a left-aligned title/provenance block.
- The main workspace is a two-column grid: a 340-360px left review rail for Example, Theme pair, metadata, and Phase 3 review; a flexible right area for render comparison.
- Example selection is a scrollable button list with a compact filter input. Theme selection is a two-column button group; unsupported pairs are visibly disabled rather than hidden.
- Theme selection includes a full-width `all` choice spanning both theme columns. It is a review-scope affordance; the render preview and writer request still use a concrete selected pair to preserve the snapshot and checklist contract.
- Metadata sits in the left rail as a wrapping, scan-friendly set of pills below selection.
- Comparison is a two-column `minmax(0, 1fr)` grid with equal panes and a 20px gap when there is enough width. Medium widths keep the left rail and stack render panes vertically to preserve inspection size.
- Each pane owns a label band and a stable, minimum 480px render surface. React originals render inside a 640x480 comparison viewport with 32px internal fixture padding, matching the manifest snapshot viewport. Swift snapshot images render at the manifest's 640px logical width, capped to the pane width, so generated PNGs are compared at their intended visual scale instead of being enlarged to fill the pane.
- At 900px and below, the header and comparison grid become single-column grids; controls retain wrapping behavior and the shell inset decreases to 20px.
- At narrow viewports, the workspace becomes a single column: selection, metadata, review, then render panes. This preserves the requested left/right desktop model without forcing horizontal scrolling on phones.
- At phone widths, static React fixtures may scale down inside their render surface so wide examples remain inspectable without causing page overflow or pane clipping. Swift snapshot images keep their generated proportions.

## 4. Accessibility and Interaction

- Every form control has a visible text label. Selection controls are real buttons with `aria-selected` or `aria-pressed`; the example filter remains a native text input.
- Approval reviewer identity defaults to `Phase 3 visual review` and remains editable. A single note field is optional for Approve and required for Deny. Approve writes the fixed opinion `Visual pass.` so the review flow stays compact while preserving structured checklist rows.
- Successful Approve or Deny responses leave a compact check mark on the active Example and Theme pair blocks, plus a small status badge in the review panel. Rejected submissions do not mark blocks.
- Approve and Deny are real `<button>` controls with focus-visible outlines and disabled/busy states. Native controls retain semantic keyboard operation.
- UI success or failure messaging is an `aria-live="polite"` status region. It reports the structured server response, including whether an equivalent approval was already recorded, and resets when the current example or pair changes so stale review feedback is not presented as another example's state.
- The changed-path display is plain text and fixed to `docs/checklists/approval.md`; it is not editable.
- No new decorative animation is introduced. State changes use immediate text and control-state updates to preserve the existing utilitarian interaction language.

## 5. Reusable Primitives and States

| Primitive | Anatomy | States |
| --- | --- | --- |
| Header controls | Bold compact heading, optional filter input, real selection buttons, and a full-width `all` theme button. | Default, selected, keyboard focus, disabled unavailable pair, reviewed check mark, scrollable overflow. |
| Metadata pill | White compact chip, gray border, muted label, strong value. | Default and wrapping layout. |
| Comparison pane | White bordered 16px panel, title divider, centered render surface. | Light/dark render surface, missing artifact error. |
| React original fixture | Semantic component sample inside the fixed 640x480 comparison viewport. | Static representative only; it mirrors the manifest fixture content and makes no live-interaction-parity claim. |
| Approval panel | Full-width compact review section below metadata; reviewer input, one note input, fixed changed-path text, action row, status line. | Idle, incomplete reviewer, submitting, accepted, idempotent accepted, rejected input, request failure. |
| Approval action | Native button within the panel action row. | Default, hover, focus-visible, disabled, submitting. Approve remains neutral-dark; Deny uses the existing danger palette only for the destructive action. |
| Error callout | Existing red border, pale-red fill, dark-red text. | Missing example, missing snapshot, manifest fatal, writer rejection. |

## 6. Implementation Rules

- Preserve the existing CSS-file approach and React component structure; do not introduce a new UI framework, new package, theme, hero treatment, cards-within-cards, gradients, or illustrations.
- New CSS values must use the foundation tokens or documented spacing/shape scale above.
- The approval panel is an operational section, not a floating card: it is bounded by the viewer's existing layout and does not duplicate pane framing.
- The only permitted local write target is the fixed checklist path. The UI does not accept a filename or path input and does not expose the session token in visible content.
- React originals are static render representatives only. The viewer makes no live-interaction-parity claim.

## 7. Accepted Constraints and Validation

- The existing global component CSS imports provide theme activation inside each React render surface. The shell remains neutral so reviewers can compare all pair variants consistently.
- The original viewer had only four React registrations while the current manifest has 25 examples. G004 adds static semantic representatives for the manifest IDs; snapshot comparison remains the validation purpose.
- Pre-change characterization: `curl http://127.0.0.1:4173/` returned HTTP 200. `npm run validate` failed solely with 21 missing React registrations after the manifest expansion; that expected RED state is retained in `.omo/evidence/g004-design-baseline.txt`.
- Browser availability: the required in-app browser connection had no available `iab` runtime during the pre-change capture. G004 records this in evidence and will retry the requested browser QA after implementation; no unrelated browser backend is substituted for the specified browser evidence.

# Astryft Viewer Design System

## 1. Atmosphere & Identity

A warm, direct Swift package presentation paired with a precise visual review workspace. The signature is parchment-toned product documentation that carries into the comparison tool through shared navigation, rounded translucent panels, and black-ink primary actions.

## 2. Color

### Palette

| Role | Token | Light | Dark | Usage |
|------|-------|-------|------|-------|
| Surface/page | --viewer-page | #fffaf2 | #111112 | Landing and compare background base |
| Surface/page-muted | --viewer-page-muted | #f1eee7 | #1b1b1b | Background gradient stop and dark render wells |
| Surface/panel | --viewer-panel | #ffffffc2 | #1f1f22 | Cards, sidebars, comparison panes |
| Surface/control | --viewer-control | #ffffffb3 | #28292c | Inputs and secondary actions |
| Text/primary | --viewer-text | #171717 | #dfe2e5 | Headlines, labels, primary copy |
| Text/secondary | --viewer-muted | #525252 | #aaafb5 | Descriptions and metadata |
| Text/soft | --viewer-soft | #3f3f3f | #aaafb5 | Landing summary copy |
| Border/default | --viewer-border | #1717171f | #f2f4f619 | Panels and controls |
| Border/strong | --viewer-border-strong | #171717 | #dfe2e5 | Primary buttons |
| Accent/red | --viewer-accent | #89001a | #facecb | Kicker, focus, error surfaces |
| Accent/focus | --viewer-focus | #c73a46 | #facecb | Keyboard focus outline |
| Error/background | --viewer-error-bg | #facecb | #3a0f16 | Missing and fatal states |
| Error/border | --viewer-error-border | #e33f4a | #e33f4a | Missing and fatal states |

### Rules

- Compare and landing pages share the same page gradient and warm panel treatment.
- Black-ink buttons and active choices are reserved for primary navigation or selected states.
- Component render surfaces may use Astryx theme variables inside the pane; route chrome uses viewer tokens.

## 3. Typography

### Scale

| Level | Size | Weight | Line Height | Tracking | Usage |
|-------|------|--------|-------------|----------|-------|
| Display | clamp(44px, 8vw, 88px) | 800 | 0.9 | 0 | Landing hero |
| Page title | clamp(34px, 5vw, 56px) | 800 | 0.95 | 0 | Compare page title |
| H2 | 18px | 800 | 1.25 | 0 | Cards and section headings |
| Label | 13px | 800 | 1.2 | 0 | Control group headings |
| Body/lg | 20px | 400 | 1.55 | 0 | Landing summary |
| Body | 16px | 400 | 1.5 | 0 | Page copy |
| Body/sm | 12px | 700 | 1.2 | 0 | Choice labels and chips |
| Overline | 13px | 800 | 1.2 | 0 | Kicker and eyebrow |

### Font Stack

- Primary: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
- Mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace

### Rules

- All route chrome uses zero letter spacing to avoid browser- and font-dependent clipping.
- Metadata, code, and numeric snapshot filenames use the mono stack only inside `code` or `pre`.

## 4. Spacing & Layout

### Base Unit

All spacing derives from a base of 4px.

| Token | Value | Usage |
|-------|-------|-------|
| --space-2 | 8px | Compact button and metadata gaps |
| --space-3 | 12px | Button gaps and control padding |
| --space-4 | 16px | Card grid gap and code padding |
| --space-5 | 20px | Mobile page gutter |
| --space-6 | 24px | Header gaps, cards, panels |
| --space-7 | 28px | Landing section rhythm |
| --space-8 | 32px | Compare shell padding |
| --space-10 | 40px | Landing lower rhythm |
| --space-14 | 56px | Landing top rhythm |

### Sizing

| Token | Value | Usage |
|-------|-------|-------|
| --content-width | 1120px | Landing and shared header max width |
| --workspace-width | 1440px | Compare workspace max width |
| --hero-width | 820px | Landing hero copy width |
| --summary-width | 680px | Landing summary width |
| --compare-header-width | 760px | Compare page heading width |
| --sidebar-width | 360px | Compare control sidebar |
| --filter-width | 180px | Example filter input |
| --choice-list-height | 220px | Scrollable example list height |
| --button-height | 44px | CTA minimum height |
| --filter-height | 34px | Filter minimum height |
| --choice-height | 46px | Choice button minimum height |
| --render-height | 480px | Desktop render pane height |
| --render-height-mobile | 380px | Mobile render pane height |
| --snapshot-width | 640px | Swift snapshot image width cap |

### Radius

| Token | Value | Usage |
|-------|-------|-------|
| --radius-control | 10px | Inputs and choice buttons |
| --radius-message | 12px | Missing/error messages |
| --radius-code | 16px | Code blocks |
| --radius-panel | 24px | Cards, sidebars, panes |
| --radius-pill | 999px | Pills and rounded CTAs |

### Stroke

| Token | Value | Usage |
|-------|-------|-------|
| --border-width | 1px | Panel and control borders |
| --focus-width | 3px | Keyboard focus outline |

### Grid

- Max content width: 1120px.
- Landing uses a constrained document flow.
- Compare uses the same constrained header plus a two-column workspace: sticky control sidebar and flexible comparison grid.
- Breakpoints: 980px collapses the compare workspace; 760px collapses landing cards and header nav.

### Rules

- Use `min-height: 100dvh` for page shells.
- Primary content width is `min(1120px, 100% - 40px)`; compare may expand to `min(1440px, 100% - 40px)` for side-by-side panes.

## 5. Components

### Shared Route Header
- **Structure**: `header.landing-header` with brand link and `nav.landing-nav`.
- **Variants**: landing and compare active link.
- **Spacing**: `--space-6` gap, `--space-6` vertical padding.
- **States**: hover inherits underline, focus-visible uses `--viewer-focus`.
- **Accessibility**: semantic navigation with `aria-label="Primary"`.
- **Motion**: focus skip link translates into view.
- **Layout**: constrained cluster.

### Landing Button
- **Structure**: anchor with `landing-button` plus primary or secondary modifier.
- **Variants**: primary black fill, secondary translucent panel fill.
- **Spacing**: `--space-3` block and `--type-title` inline.
- **States**: focus-visible outline.
- **Accessibility**: link text states the destination.
- **Motion**: none.
- **Layout**: inline cluster.

### Panel Card
- **Structure**: rounded translucent surface with border and soft shadow.
- **Variants**: landing card, link card, footer, compare sidebar, pane.
- **Spacing**: `--space-6`.
- **States**: static.
- **Accessibility**: section or article landmark when content is meaningful.
- **Motion**: none.
- **Layout**: grid or flow content.

### Code Block
- **Structure**: `pre` containing `code`.
- **Variants**: landing install snippet and usage snippet.
- **Spacing**: `--space-4`.
- **States**: static.
- **Accessibility**: visible text wraps inside its card at mobile widths.
- **Motion**: none.
- **Layout**: flow content with preserved line breaks and long-token wrapping.

### Choice Button
- **Structure**: button containing strong label and small metadata.
- **Variants**: example choice and theme choice.
- **Spacing**: `--space-2` and `--space-3`.
- **States**: default, selected/pressed, disabled, focus-visible.
- **Accessibility**: examples and theme choices are native buttons with `aria-pressed`; no custom listbox role is used.
- **Motion**: none.
- **Layout**: grid item inside scrollable control panel.

### Comparison Pane
- **Structure**: article with title bar and render surface.
- **Variants**: React live render and Swift snapshot.
- **Spacing**: title bar `--space-3`/`--space-4`; render surface uses intrinsic centering.
- **States**: missing snapshot/error state.
- **Accessibility**: pane title is visible; Swift image has descriptive alt text.
- **Motion**: none.
- **Layout**: two-column responsive grid.

## 6. Motion & Interaction

### Timing

| Type | Duration | Easing | Usage |
|------|----------|--------|-------|
| Micro | 120ms | ease-out | Focus skip-link reveal |
| Standard | 200ms | ease-in-out | Reserved for future panel state changes |

### Rules

- Do not animate layout properties.
- Every interactive control must expose a visible focus state.
- No decorative motion is used in the viewer chrome.

## 7. Depth & Surface

### Strategy

Mixed: warm tonal page gradient plus translucent panels, thin borders, and a single soft shadow layer.

| Level | Value | Usage |
|-------|-------|-------|
| Panel | 0 18px 60px #17171714 | Landing cards, compare sidebars, panes |
| Render pane | 0 8px 24px #0000000f | Comparison pane fallback |
| Border | 1px solid var(--viewer-border) | Panels and controls |

## 8. Accessibility Constraints & Accepted Debt

### Constraints

- WCAG target: 2.2 AA for route chrome.
- All links, controls, inputs, and choice buttons require visible focus.
- Main content is reachable by skip link on the landing page.
- Compare controls keep labels visible and do not rely on color alone for disabled or selected state.
- Code samples wrap long tokens instead of clipping or requiring horizontal scroll on mobile.

### Accepted Debt

| Item | Location | Why accepted | Owner / Exit |
|------|----------|--------------|--------------|
| Generated Swift snapshots are intentionally untracked | `snapshots/out` | PNG artifacts are ignored by git except `.gitkeep`, so a fresh checkout must regenerate them before viewer validation/build. | Run `swift run AstryftSnapshotGen` before release validation. |

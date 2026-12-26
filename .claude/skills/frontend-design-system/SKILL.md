---
name: frontend-design-system
description: >-
  Unified frontend design & visual verification skill synthesizing Apple HIG,
  Google Material Design 3, Microsoft Fluent 2, and IBM Carbon Design System.
  Use before creating or modifying any frontend UI, layout, CSS, or page:
  selects the optimal design system for the project, enforces unified Design
  Tokens in DESIGN.md, and runs an automated render -> screenshot -> visual
  audit -> auto-fix loop across desktop, tablet, and mobile viewports.
---

# Frontend Design System & Visual Verification Skill

This skill turns four official industry design specifications (**Apple HIG**, **Google Material Design 3**, **Microsoft Fluent 2**, **IBM Carbon**) into a repeatable **Design -> Develop -> Render -> Screenshot -> Visual Audit -> Auto-Fix** engineering workflow.

> **Mandatory Invariant**: Before writing or editing any frontend page, stylesheet, or component, read the project's `DESIGN.md` (or create one first using Phase 1–2 below). After every edit, render the real pages in a headless browser, inspect Desktop, Tablet, and Mobile screenshots + DOM geometry, fix any defect, and re-verify until all gates pass.

---

## Phase 1: Project Profiling & Design System Selection

Read [references/four-design-systems.md](./references/four-design-systems.md) when selecting or tuning a system. Evaluate the current repository's **product positioning**, **target users**, and **tech stack**, then pick a **Primary System** + **Supporting Augmentations**:

| Project Archetype | Primary System | Augmentations | Core Priorities |
| :--- | :--- | :--- | :--- |
| **Gallery, Portfolio, Brand Landing, Consumer Media, macOS/iOS-feel Web** | **Apple HIG** | M3 Breakpoints + Fluent 4px spacing | Deference to content, generous negative space, `env(safe-area-inset-*)`, `44×44px` touch targets, minimal chrome, semantic light/dark |
| **Cross-Platform Web App, Consumer SaaS, Mobile-First PWA** | **Material Design 3** | Fluent 4px spacing + HIG safe areas | 5 Window Size Classes (`<600`, `600`, `840`, `1200`, `1600`), tonal surface hierarchy, `48×48px` targets, 40–60ch line length |
| **Productivity Workspace, Collaborative Editor, Rich Component Suite** | **Microsoft Fluent 2** | M3 contrast + HIG safe areas | Strict `4px` spacing ramp, `@container` responsive components, `4px/8px/12px` radii, dual-layer shadows, 5-state controls |
| **Enterprise Console, Analytics Dashboard, Data-Dense Admin / DevOps** | **IBM Carbon v11** | Fluent 5-state + M3 responsive panes | 16-column `2x Grid` (`8px` mini-unit), `spacing-01..13`, `$layer-01..03` surface stacking, productive `14px/16px` type, crisp `0px/2px` edges |

---

## Phase 2: `DESIGN.md` & Unified Design Tokens Contract

If `DESIGN.md` does not exist at the project root, create it first. If it exists, **read it completely before editing code**. Every `DESIGN.md` must unify these 8 token categories as CSS custom properties (or framework theme tokens):

1. **Typography**: Font stacks (`--font-sans`, `--font-mono`), fluid or breakpoint type scale (`--text-caption`, `--text-footnote`, `--text-body`, `--text-title`), line heights, letter spacing.
2. **Color**: Semantic light/dark tokens (`--bg`, `--surface-*`, `--text`, `--text-muted`, `--border-subtle`, `--accent`, `--pill`) via CSS `light-dark()` + `<meta name="color-scheme" content="light dark">`, guaranteeing **WCAG AA >= 4.5:1** text contrast.
3. **Spacing**: Base `4px` / `8px` ramp (`--space-xxs: 2px`, `--space-xs: 4px`, `--space-s: 8px`, `--space-m: 12px`, `--space-l: 16px`, `--space-xl: 20px`, `--space-2xl: 24px`, `--space-3xl: 32px`, `--space-4xl: 48px`) plus safe-area inset tokens.
4. **Grid & Breakpoints**: Unified M3/Carbon responsive boundaries (`Compact < 600px`, `Medium 600–839px`, `Expanded 840–1199px`, `Large 1200–1599px`, `Extra-large >= 1600px`) and container query thresholds where components nest.
5. **Corner Radius**: `--radius-sm (4px)`, `--radius-md (8px)`, `--radius-lg (12px)`, `--radius-pill (999px)` (or `0px/2px` under Carbon).
6. **Shadows / Elevation**: Tonal layering (`--surface-*`) and/or Fluent dual-layer key+ambient shadows (`--shadow-sm/md/lg`).
7. **Component Sizes**: `--target-min: 44px` (or `48px` for M3), icon hit boxes vs optical icon sizes, toolbar/header heights.
8. **Motion & Accessibility**: `--duration-fast`, `--duration-ui`, `--duration-theme`, `--ease-standard`, `@media (prefers-reduced-motion: reduce)`, and `@media (forced-colors: active)`.

---

## Phase 3: Implementation Rules

1. **Modern Web Guidance First**: Before writing modern HTML/CSS/JS patterns (dark-mode toggles, dialogs/popovers, container queries, responsive tables, safe areas, forms), check `modern-web-guidance` if available.
2. **Token Discipline**: Reference CSS variables from `DESIGN.md`—avoid un-tokenized magic numbers for colors, spacing, radii, or font sizes.
3. **5-State Interactive Contract**: Every interactive button/link/control must define `rest`, `hover`, `active`, `focus-visible`, and `disabled`/`toggled` states.
4. **No Layout Shortcuts**:
   - Do not hide horizontal overflow with `overflow-x: hidden` to mask overflowing elements (full-bleed non-scrolling canvas views excluded, where all HUD elements must still fit inside `100vw`).
   - Do not truncate headings or critical instructions with `text-overflow: ellipsis`—wrap cleanly or tighten copy.
   - Pad small icon buttons to `>= 44×44px` hit boxes.

---

## Phase 4: Render, Screenshot & Visual Audit Workflow

After creating or modifying any frontend file, **you MUST run actual browser rendering and visual verification**:

1. **Run the automated visual audit script**:
   ```bash
   python3 .agents/skills/frontend-design-system/scripts/visual_audit.py \
     --root . \
     --pages index.html 404.html \
     --out /tmp/visual-audit
   ```
   *(Adjust `--pages` to match the project's routes or pass `--url http://localhost:PORT` for framework dev servers.)*

2. **Matrix Tested Automatically**:
   - **Desktop**: `1440×900` (Light & Dark)
   - **Tablet**: `768×1024` (Light & Dark)
   - **Mobile**: `390×844` (Light & Dark) + `320×568` narrow stress check + `844×390` landscape short-viewport check

3. **Automated Checks Evaluated**:
   - Horizontal overflow (`scrollWidth <= innerWidth`)
   - Element overlap / collision between HUD, nav, headers, footers, cards, and interactive controls
   - Text clipping / unwanted truncation (`scrollWidth > clientWidth` with ellipsis)
   - Interactive target minimum size (`>= 44×44px` on buttons/links/controls)
   - Color contrast & computed theme adaptation (Light vs Dark background/text change)
   - Console errors, uncaught page exceptions, and failed local resource loads

4. **Visual Inspection**:
   Open and visually inspect the generated screenshots (`desktop_light.png`, `desktop_dark.png`, `tablet_light.png`, `mobile_light.png`, `mobile_dark.png`, `mobile_320_light.png`) using your image-viewing tool to catch subtle **whitespace imbalance, weak visual hierarchy, awkward wrapping, or alignment drift** that DOM metrics alone miss.

---

## Phase 5: Auto-Fix & Re-Verify Loop

If **any** automated check fails OR visual inspection reveals an issue (element misalignment, cramped/unbalanced whitespace, unclear visual hierarchy, clipped/overflowing text, undersized tap targets):

1. Diagnose root cause against `DESIGN.md` tokens and the selected design system rules.
2. Fix the CSS/HTML/JS cleanly using tokens (not brittle viewport-specific hacks).
3. Re-run `visual_audit.py` and re-inspect the updated screenshots.
4. Repeat until **every viewport and theme passes with 0 defects**.

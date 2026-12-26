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

> Canonical packaged skill lives at [`.agents/skills/frontend-design-system/SKILL.md`](./.agents/skills/frontend-design-system/SKILL.md) (and mirrored for Claude Code at [`.claude/skills/frontend-design-system/SKILL.md`](./.claude/skills/frontend-design-system/SKILL.md)).

This skill turns four official industry design specifications (**Apple HIG**, **Google Material Design 3**, **Microsoft Fluent 2**, **IBM Carbon**) into a repeatable **Design -> Develop -> Render -> Screenshot -> Visual Audit -> Auto-Fix** engineering workflow.

> **Mandatory Invariant**: Before writing or editing any frontend page, stylesheet, or component, read [`DESIGN.md`](./DESIGN.md) (or create one first using Phase 1–2 below). After every edit, render the real pages in a headless browser, inspect Desktop, Tablet, and Mobile screenshots + DOM geometry, fix any defect, and re-verify until all gates pass.

---

## Phase 1: Project Profiling & Design System Selection

Read [`.agents/skills/frontend-design-system/references/four-design-systems.md`](./.agents/skills/frontend-design-system/references/four-design-systems.md) when selecting or tuning a system. Evaluate the repository's **product positioning**, **target users**, and **tech stack**, then select a **Primary System** + **Supporting Augmentations**:

| Project Archetype | Primary System | Augmentations | Core Priorities |
| :--- | :--- | :--- | :--- |
| **Gallery, Portfolio, Brand Landing, Consumer Media, macOS/iOS-feel Web** | **Apple HIG** | M3 Breakpoints + Fluent 4px spacing | Deference to content, generous negative space, `env(safe-area-inset-*)`, `44×44px` touch targets, minimal chrome, semantic light/dark |
| **Cross-Platform Web App, Consumer SaaS, Mobile-First PWA** | **Material Design 3** | Fluent 4px spacing + HIG safe areas | 5 Window Size Classes (`<600`, `600`, `840`, `1200`, `1600`), tonal surface hierarchy, `48×48px` targets, 40–60ch line length |
| **Productivity Workspace, Collaborative Editor, Rich Component Suite** | **Microsoft Fluent 2** | M3 contrast + HIG safe areas | Strict `4px` spacing ramp, `@container` responsive components, `4px/8px/12px` radii, dual-layer shadows, 5-state controls |
| **Enterprise Console, Analytics Dashboard, Data-Dense Admin / DevOps** | **IBM Carbon v11** | Fluent 5-state + M3 responsive panes | 16-column `2x Grid` (`8px` mini-unit), `spacing-01..13`, `$layer-01..03` surface stacking, productive `14px/16px` type, crisp `0px/2px` edges |

---

## Phase 2: `DESIGN.md` & Unified Design Tokens Contract

Every `DESIGN.md` must unify these 8 token categories as CSS custom properties (or framework theme tokens):

1. **Typography**: Font stacks (`--font-sans`, `--font-mono`), fluid or breakpoint type scale (`--text-caption`, `--text-footnote`, `--text-body`, `--text-title`), line heights, letter spacing.
2. **Color**: Semantic light/dark tokens (`--bg`, `--surface-*`, `--text`, `--text-muted`, `--border-subtle`, `--accent`, `--pill`) via CSS `light-dark()` + `<meta name="color-scheme" content="light dark">`, guaranteeing **WCAG AA >= 4.5:1** text contrast.
3. **Spacing**: Base `4px` / `8px` ramp (`--space-xxs: 2px`, `--space-xs: 4px`, `--space-s: 8px`, `--space-m: 12px`, `--space-l: 16px`, `--space-xl: 20px`, `--space-2xl: 24px`, `--space-3xl: 32px`, `--space-4xl: 48px`) plus safe-area inset tokens.
4. **Grid & Breakpoints**: Unified M3/Carbon responsive boundaries (`Compact < 600px`, `Medium 600–839px`, `Expanded 840–1199px`, `Large 1200–1599px`, `Extra-large >= 1600px`) and container query thresholds.
5. **Corner Radius**: `--radius-sm (4px)`, `--radius-md (8px)`, `--radius-lg (12px)`, `--radius-pill (999px)` (or `0px/2px` under Carbon).
6. **Shadows / Elevation**: Tonal layering (`--surface-*`) and/or Fluent dual-layer key+ambient shadows (`--shadow-sm/md/lg`).
7. **Component Sizes**: `--target-min: 44px` (or `48px` for M3), icon hit boxes vs optical icon sizes, toolbar/header heights.
8. **Motion & Accessibility**: `--duration-fast`, `--duration-ui`, `--duration-theme`, `--ease-standard`, `@media (prefers-reduced-motion: reduce)`, and `@media (forced-colors: active)`.

---

## Phase 3: Implementation Rules

1. **Modern Web Guidance First**: Check `modern-web-guidance` before authoring modern HTML/CSS/JS patterns.
2. **Token Discipline**: Reference CSS variables from `DESIGN.md`—avoid un-tokenized magic numbers.
3. **5-State Interactive Contract**: Style `rest`, `hover`, `active`, `focus-visible`, and `disabled`/`toggled` states.
4. **No Layout Shortcuts**: Never mask overflowing UI with `overflow-x: hidden` or truncate key copy with `text-overflow: ellipsis`. Pad small icon targets to `>= 44×44px`.

---

## Phase 4: Render, Screenshot & Visual Audit Workflow

```bash
python3 .agents/skills/frontend-design-system/scripts/visual_audit.py \
  --root . \
  --pages index.html 404.html \
  --out /tmp/visual-audit
```

Tests **Desktop (`1440×900`)**, **Tablet (`768×1024`)**, **Mobile (`390×844`)**, **Narrow Mobile (`320×568`)**, and **Landscape Phone (`844×390`)** across **Light** and **Dark** color schemes, then requires visual inspection of the generated PNG screenshots.

---

## Phase 5: Auto-Fix & Re-Verify Loop

On any automated check failure or visual defect (misalignment, unbalanced whitespace, weak visual hierarchy, overflow/clipping, undersized touch target, low contrast), fix cleanly via `DESIGN.md` tokens and re-run `visual_audit.py` + screenshot inspection until 0 defects remain.

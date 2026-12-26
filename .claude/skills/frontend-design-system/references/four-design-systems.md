# Reference: The 4 Official Design Systems

Deep synthesis of the four industry design specifications encapsulated by `frontend-design-system`.

---

## 01 | Apple Human Interface Guidelines (Apple HIG)

**Source**: `developer.apple.com/design/human-interface-guidelines/`

### Core Principles
- **Clarity**: Text is legible at every size; icons are lucid; adornments are subtle and functional; negative space, typography, and color direct focus.
- **Deference**: Content is paramount; UI chrome recedes behind translucent materials (`backdrop-filter: blur(...)`) and edge-to-edge canvases without heavy boxes or drop shadows.
- **Depth**: Distinct z-layers, physical spring motion, and pointer hover feedback establish spatial hierarchy.

### Layout, Spacing & Safe Areas
- **Size Classes over Device Assumptions**: Design around available space (`Compact` vs `Regular` width/height), not hardcoded device idioms.
- **Safe Areas**: Always inset interactive controls and HUDs from notches, Dynamic Island, rounded corners, and home indicators (`viewport-fit=cover` + `env(safe-area-inset-*)`).
- **8pt/4pt Rhythm & Generous Whitespace**: Standard screen margins `16–20pt`, section gaps `24pt+`, comfortable breathing room so content never feels cramped.
- **Touch Target Invariant**: Minimum **`44 × 44 pt`** (`44×44 CSS px`) hit region on every interactive control (even when the visible icon is `17–24px`, pad the hit box or use `::before`/`::after`). Absolute accessibility floor is `28pt`, never a goal.

### Typography (San Francisco / Dynamic Type Scale)
- Optical split: Text (`< 20pt`, looser tracking) vs Display (`>= 20pt`, tighter tracking).
- Standard scale: `largeTitle (34pt)`, `title1 (28pt)`, `title2 (22pt)`, `title3 (20pt)`, `headline (17pt semibold)`, `body (17pt)`, `callout (16pt)`, `subheadline (15pt)`, `footnote (13pt)`, `caption1 (12pt)`, `caption2 (11pt)`.
- Dynamic Type adaptation: Stack horizontal pairs vertically and allow containers to grow (`min-block-size` instead of fixed `height`) when text scales up.

### Color & Consistency
- Semantic, adaptive color roles (`systemBackground`, `secondarySystemBackground`, `label`, `secondaryLabel`) that respond automatically to Light/Dark mode, Increased Contrast, and Reduced Transparency.
- Minimize font families (1 neutral system stack + optional mono/serif accent).

---

## 02 | Google Material Design 3 (Material 3 / M3)

**Source**: `m3.material.io/foundations/layout/`

### Core Principles
- **Adaptive Scaffolds & Panes**: Layouts compose `1–3` panes (fixed or flexible) driven by window size breakpoints rather than device names.
- **5 Canonical Actions Across Breakpoints**: *Reveal* hidden UI on larger screens, *Divide* into panes, *Resize* cards/feeds, *Reposition* for ergonomics, and *Swap* functionally equivalent navigation (`NavigationBar` <-> `NavigationRail` <-> `NavigationDrawer`).

### Window Size Class Breakpoints
| Breakpoint | Width (`dp` / `CSS px`) | Panes | Typical Context |
| :--- | :--- | :--- | :--- |
| **Compact** | `< 600px` | `1` | Portrait phone |
| **Medium** | `600px – 839px` | `1` (rec.) or `2` (low density) | Portrait tablet / unfolded foldable |
| **Expanded** | `840px – 1199px` | `1` or `2` (rec.) | Landscape tablet / small desktop |
| **Large** | `1200px – 1599px` | `1` or `2` (rec.) | Laptop / desktop (`360dp`/`412dp` fixed pane) |
| **Extra-large** | `>= 1600px` | `1–3` (rec.) | Wide desktop / external monitor |

### Color System & Elevation
- **Semantic Color Roles**: `primary` / `onPrimary` / `primaryContainer` / `onPrimaryContainer`, `secondary`, `tertiary`, `error`, `surface`, `surfaceContainerLowest` -> `surfaceContainerHighest`, `onSurface`, `onSurfaceVariant`, `outline`, `outlineVariant`.
- **Rule**: Always pair foregrounds with their matching `on*` role; avoid pure `#000000` in dark themes—use tonal dark surfaces (`#111318` / `#12151e`) + tonal elevation overlays.
- **Line Length & Touch Target**: Keep readable prose to **40–60 characters per line**; default touch target **`48 × 48 dp`** (`CSS px`).

### Type & Shape Scale
- 15-step type scale (`displayLarge 57sp`, `headlineLarge 32sp`, `titleMedium 16sp`, `bodyLarge 16sp`, `bodyMedium 14sp`, `labelLarge 14sp`, `labelSmall 11sp`), plus M3 Expressive weight-only `*Emphasized` twins that preserve line height.
- Shape scale: `extraSmall (4dp)`, `small (8dp)`, `medium (12dp)`, `large (16dp)`, `extraLarge (28dp)`, `full (9999dp)`.

---

## 03 | Microsoft Fluent 2 Design System

**Source**: `fluent2.microsoft.design/layout`

### Core Principles
- **4px Base Spacing System**: Every padding, margin, and gap is a multiple of `4px` (with `2px` micro-step for hairline icon-to-text alignment).
- **Container-Driven Responsiveness**: Components adapt to their own parent container width (`container-type: inline-size`) rather than only global viewport media queries—enabling portable cards/panels across sidebars, modals, and full-width pages.
- **Material & Context Negotiation**: Use subtle translucent surfaces (`Acrylic` / `Mica` / `backdrop-filter`) where supported with clean solid-surface fallbacks.

### 4px Spacing Ramp
| Token | Value | Role |
| :--- | :--- | :--- |
| `spacingHorizontalXXS` / `XXS` | `2px` | Hairline icon-to-text / indicator offset |
| `XS` | `4px` | Compact control padding, tight icon gap |
| `S` | `8px` | Standard sibling gap |
| `M` | `12px` | Card/control inner padding |
| `L` | `16px` | Section gap, compact container padding |
| `XL` | `20px` | Panel margin |
| `XXL` | `24px` | Page margin |
| `XXXL` | `32px` | Major group separation |

### Shapes, Elevation & Interactive States
- **Corner Radius**: `4px` default for rectangles (`2px` when height `< 32px`), `8px–12px` for large cards/flyouts, `9999px` for pills; never round corners between joined split-button edges or flush viewport edges.
- **Dual-Layer Shadows**: Combine a crisp directional *key* shadow with a diffused *ambient* shadow across 6 elevation steps (`shadow2`, `shadow4`, `shadow8`, `shadow16`, `shadow28`, `shadow64`).
- **3-Tier Token Architecture**: `Global` -> `Alias` (semantic theme swap) -> `Component`.
- **5-State Interactive Contract**: Every interactive control explicitly styles `rest`, `hover`, `active/pressed`, `focus-visible`, and `disabled` (or `selected`/`toggled`).

---

## 04 | IBM Carbon Design System (v11)

**Source**: `carbondesignsystem.com/building-blocks/`

### Core Principles
- **2x Grid & 8px Mini Unit**: Built for enterprise clarity, complex data tables, multi-panel dashboards, and high information density without visual chaos.
- **Fluid + Fixed + Hybrid Grids**: Divide space by powers of two (`4` cols on small, `8` cols on medium, `16` cols on large/xlg/max) with `32px` default gutters (`Wide`, `Narrow`, `Condensed` gutter modes).

### Breakpoints & Columns
| Breakpoint | Min Width | Columns | Default Padding / Margin |
| :--- | :--- | :--- | :--- |
| `sm` | `320px` | `4` | `16px` padding |
| `md` | `672px` | `8` | `16px` padding |
| `lg` | `1056px` | `16` | `16px` padding |
| `xlg` | `1312px` | `16` | `16px` padding |
| `max` | `1584px` | `16` | `24px` margin |

### Spacing Scale (`@carbon/layout`)
`spacing-01 (2px)`, `spacing-02 (4px)`, `spacing-03 (8px)`, `spacing-04 (12px)`, `spacing-05 (16px)`, `spacing-06 (24px)`, `spacing-07 (32px)`, `spacing-08 (40px)`, `spacing-09 (48px)`, `spacing-10 (64px)`, `spacing-11 (80px)`, `spacing-12 (96px)`, `spacing-13 (160px)`.

### Layering, Color & Typography
- **4 Core Themes**: Light (`White #ffffff`, `Gray 10 #f4f4f4`) and Dark (`Gray 90 #262626`, `Gray 100 #161616`), with stacked `$layer-01` -> `$layer-02` -> `$layer-03` tokens instead of heavy drop shadows.
- **Typography**: `IBM Plex Sans` / `IBM Plex Mono` split into *Productive* type (fixed sizes for UIs/tables: `body-01 14px/20px`, `body-02 16px/24px`) and *Expressive* type (fluid scaling across breakpoints for editorial/marketing).
- **Corner Philosophy**: Predominantly `0px` (crisp architectural edges for data grids/inputs/buttons) or subtle `2px` where needed—maximizing alignment precision in dense tables and toolbars.

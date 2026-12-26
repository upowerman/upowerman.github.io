# DESIGN.md — yunitytech.top Design System & Unified Tokens

> **Canonical Design Specification** for `upowerman.github.io` (`yunitytech.top`).
> Every frontend creation or modification **must** read this document and follow the workflow in [`SKILL.md`](./SKILL.md) before editing HTML, CSS, or Canvas rendering code.

---

## 1. Product Positioning & Design System Selection

| Dimension | Project Profile (`yunitytech.top`) |
| :--- | :--- |
| **Product Positioning** | Minimalist digital gallery & brand landing placeholder featuring a Calder-style kinetic hanging mobile, ambient pentatonic wind chimes, and a serene 404 fallback page. |
| **Target Users** | Visitors, partners, and design/engineering peers across desktop monitors, tablets, and smartphones (mouse, touch, and keyboard navigation; light/dark preferences; reduced-motion & forced-colors accessibility). |
| **Tech Stack** | Zero-dependency static HTML5, modern CSS (`light-dark()`, `:has()`, `env(safe-area-inset-*)`, `clamp()`, `100dvh`), Canvas 2D physics, Web Audio API, deployed via GitHub Actions (`_site/`). |

### Design System Selection Rationale

Out of the four industry reference specifications (**Apple HIG**, **Google Material Design 3**, **Microsoft Fluent 2**, **IBM Carbon**), this project adopts a **layered hybrid architecture**:

1. **Primary Aesthetic & Interaction System — Apple Human Interface Guidelines (Apple HIG)**
   - **Why**: Apple HIG's three pillars—*Clarity*, *Deference*, and *Depth*—match a contemplative digital gallery. The artwork (kinetic mobile + floor shadows) commands 90%+ of the viewport, while HUD chrome recedes to the corners without heavy cards, borders, or drop shadows.
   - **Adopted Rules**: Safe-area awareness (`viewport-fit=cover` + `env(safe-area-inset-*)`), minimum `44×44px` interactive hit areas, semantic light/dark surfaces, subtle pill hover affordance, optical system typography, and generous negative space.
2. **Responsive Breakpoints & Contrast Discipline — Google Material Design 3 (M3)**
   - **Why**: M3 defines device-agnostic **Window Size Class Breakpoints** (`Compact < 600px`, `Medium 600–839px`, `Expanded 840–1199px`, `Large 1200–1599px`, `Extra-large >= 1600px`), enforces WCAG AA `>= 4.5:1` text contrast across light/dark surfaces, and prohibits pure `#000000` dark backgrounds in favor of rich tonal surfaces.
3. **Spacing Ramp & Interactive State Contract — Microsoft Fluent 2**
   - **Why**: Fluent 2's strict **4px base unit** (`2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64px`) eliminates arbitrary pixel drift across HUD margins, button gaps, and 404 stack spacing, while enforcing a complete interactive state contract (`rest`, `hover`, `active`, `focus-visible`, `toggled`).
4. **Why IBM Carbon is NOT Primary Here**
   - Carbon's 16-column 2x Grid and dense data-table architecture solve enterprise information density—introducing boxed grids or sharp rectangular chrome would fight the gallery's open spatial stillness. (Carbon remains enabled in `SKILL.md` for data-heavy tools/dashboards.)

---

## 2. Unified Design Tokens

All CSS custom properties below are the **Single Source of Truth** shared across [`index.html`](./index.html) and [`404.html`](./404.html). Never introduce raw magic values where a token exists.

### 2.1 Typography Tokens

| Token | Value | Role | Reference |
| :--- | :--- | :--- | :--- |
| `--font-sans` | `ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Helvetica Neue", Arial, sans-serif` | System UI & HUD text | Apple HIG System Font |
| `--font-mono` | `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` | Status codes (`404`) & technical labels | Carbon / Apple Mono |
| `--font-serif-accent` | `Georgia, "Times New Roman", serif` | Poetic canvas annotations (sleeping cat `z`) | Gallery Accent |
| `--text-caption` | `clamp(0.6875rem, 1.3vw, 0.8125rem)` (`11px–13px`) | Bottom hint, 404 label | HIG Caption 1–2 |
| `--text-footnote` | `clamp(0.75rem, 1.4vw, 0.875rem)` (`12px–14px`) | Top-left gallery mark, action buttons | HIG Footnote / Fluent Body1 |
| `--text-body` | `1rem` (`16px`) | Standard readable prose | M3 Body Large |
| `--text-title` | `clamp(1.25rem, 2.5vw, 1.75rem)` (`20px–28px`) | Display / section titles if added | HIG Title 1–3 |
| `--tracking-ui` | `0.03em` | HUD mark & pill action tracking | Gallery Clarity |
| `--tracking-hint` | `0.025em` | Subtle bottom hint tracking | Gallery Clarity |
| `--tracking-code` | `0.2em` | Monospace status code (`404`) | Architectural Spacing |
| `--leading-body` | `1.5` | Comfortable line height (`24px` at `16px`) | M3 / WCAG |

### 2.2 Color Tokens (Semantic Light / Dark via `light-dark()`)

> **Contrast Invariant**: All foreground HUD/body text tokens must maintain **>= 4.5:1** contrast ratio against their surface background in both Light (`#f3efe6` / `#eae5d8`) and Dark (`#12151e` / `#0d1017`) modes.

| Token | Light Mode Value | Dark Mode Value | Role & Contrast Target |
| :--- | :--- | :--- | :--- |
| `--bg-light` / `--bg-dark` | `#f3efe6` (Gallery Paper) | `#12151e` (Sumi Indigo) | Base canvas & page background |
| `--bg` | `light-dark(var(--bg-light), var(--bg-dark))` | — | Active semantic page surface |
| `--surface-edge` | `#eae5d8` | `#0d1017` | Radial vignette edge (Canvas) |
| `--surface-center` | `#f7f4ec` | `#171b26` | Radial gallery spotlight center (Canvas) |
| `--text` | `rgba(48, 44, 39, 0.78)` | `rgba(232, 228, 220, 0.78)` | Primary HUD & muted ink (**>= 5.8:1** on paper/sumi) |
| `--text-hover` | `rgba(34, 31, 27, 0.96)` | `rgba(246, 243, 236, 0.96)` | Interactive hover/active ink (**>= 10:1**) |
| `--text-muted` | `rgba(48, 44, 39, 0.72)` | `rgba(232, 228, 220, 0.72)` | Secondary labels (`404` code, **>= 4.9:1**) |
| `--pill` | `rgba(48, 44, 39, 0.07)` | `rgba(232, 228, 220, 0.10)` | Icon button hover/focus backdrop |
| `--border-subtle` | `rgba(48, 44, 39, 0.22)` | `rgba(232, 228, 220, 0.22)` | Hairline outline for pill links (`404.html`) |
| `--accent` | `#c94c38` (Mineral Vermilion) | `#e26b56` (Warm Cinnabar) | Active indicator dot (unmuted sound) |

### 2.3 Spacing Tokens (Fluent 2 `4px` Base Unit + HIG Margin Guides)

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--space-xxs` | `2px` (`0.125rem`) | Hairline icon/dot offsets |
| `--space-xs` | `4px` (`0.25rem`) | HUD button cluster gap (`gap: var(--space-xs)`) |
| `--space-s` | `8px` (`0.5rem`) | Compact vertical padding, tight element spacing |
| `--space-m` | `12px` (`0.75rem`) | Control inner horizontal padding |
| `--space-l` | `16px` (`1rem`) | Compact screen edge margin, 404 element stack gap |
| `--space-xl` | `20px` (`1.25rem`) | Standard HUD safe-edge inset (`top`/`left` on desktop) |
| `--space-2xl` | `24px` (`1.5rem`) | Page padding (`404.html`), comfortable breathing gap |
| `--space-3xl` | `32px` (`2rem`) | Section separation |
| `--space-4xl` | `48px` (`3rem`) | Major layout whitespace block |
| `--hud-safe-top` | `max(20px, calc(env(safe-area-inset-top, 0px) + 16px))` | Top-left mark safe clearance |
| `--hud-safe-right` | `max(14px, calc(env(safe-area-inset-right, 0px) + 14px))` | Top-right controls safe clearance |
| `--hud-safe-bottom` | `max(18px, calc(env(safe-area-inset-bottom, 0px) + 14px))` | Bottom hint safe clearance |

### 2.4 Grid, Layout & Responsive Breakpoints (M3 Window Size Classes)

| Breakpoint Class | Viewport Width | Layout & Mobile Canvas Behavior |
| :--- | :--- | :--- |
| **Compact** | `< 600px` (`320px–599px`) | Single-pane centered composition; `padX = 28px`, `topMargin = 76px`, `bottomMargin = 72px`, `maxShadowGap = 118px`. Bottom hint wraps cleanly (`text-wrap: balance`) instead of truncating with ellipsis. |
| **Medium** | `600px – 839px` (Tablet Portrait) | Centered artwork with generous vertical slack; `padX = 72px`, `topMargin = 84px`, `bottomMargin = 80px`. |
| **Expanded** | `840px – 1199px` (Tablet Landscape / Small Laptop) | Full-bleed gallery canvas; `padX = 96px`, `topMargin = 86px`, `bottomMargin = 84px`, `maxShadowGap = 96px`. |
| **Large** | `1200px – 1599px` (Desktop) | `viewScale` capped at `1.28` so kinetic mobile preserves museum-scale negative space (`>= 20%` peripheral breathing room). |
| **Extra-large** | `>= 1600px` (Ultra-wide) |Artwork remains optically centered (`vw * 0.5`), never over-scaled or pinned to edges. |

> **Short-Viewport Guard (Landscape Phone e.g. `844×390`)**: When `vh < 500px`, `topMargin` and `bottomMargin` compress smoothly (`60px` / `56px`) and `floorY` clamps safely above `.hud-bottom` so floor shadows never collide with the bottom caption.

### 2.5 Corner Radius, Elevation & Motion Tokens

| Category | Token | Value | Usage |
| :--- | :--- | :--- | :--- |
| **Radius** | `--radius-sm` | `4px` | Subtle rectangular controls (Fluent 2 default) |
| **Radius** | `--radius-md` | `8px` | Cards or sheets (if added) |
| **Radius** | `--radius-lg` | `12px` | Larger overlay containers |
| **Radius** | `--radius-pill` | `999px` | Icon hover halos, `404` return pill button, indicator dot |
| **Elevation** | `--shadow-gallery` | Canvas-rendered radial floor ellipses (`rgba(52,45,36, α)` / `rgba(0,0,0, α)`) | Organic spatial grounding—no harsh CSS box-shadows on HUD chrome |
| **Motion** | `--duration-fast` | `0.15s` | Button press scale (`scale(0.94)`) |
| **Motion** | `--duration-ui` | `0.2s` | Hover color/pill fade |
| **Motion** | `--duration-theme` | `0.45s` | Light/dark background crossfade |
| **Motion** | `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | M3 / HIG natural deceleration |

### 2.6 Component Size Tokens

| Token | Value | Requirement Source |
| :--- | :--- | :--- |
| `--target-min` | `44px` | Apple HIG `44×44pt` touch hit-area invariant (`24px` visual / `44px` hit box minimum, never below `44px` on interactive controls) |
| `--icon-backdrop` | `34px` | Visual pill halo inside the `44×44px` `.icon-btn` hit box |
| `--icon-size` | `17px` | Crisp `24×24` viewBox SVG icon optical size (`stroke-width: 1.6`) |
| `--indicator-dot` | `5px` | Active sound dot on `.sound-btn[data-muted="false"]` |
| `--z-canvas` | `1` | Interactive full-bleed kinetic canvas |
| `--z-hud` | `10` | Corner marks, theme/sound buttons, bottom caption |

---

## 3. Canonical CSS Token Block

Every page (`index.html`, `404.html`, and any future route) should maintain this exact `:root` token foundation:

```css
:root {
  /* Typography */
  --font-sans: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Helvetica Neue", Arial, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  --text-caption: clamp(0.6875rem, 1.3vw, 0.8125rem);
  --text-footnote: clamp(0.75rem, 1.4vw, 0.875rem);

  /* Surface & Ink Palette */
  --bg-light: #f3efe6;
  --bg-dark: #12151e;
  --text-light: rgba(48, 44, 39, 0.78);
  --text-dark: rgba(232, 228, 220, 0.78);
  --text-hover-light: rgba(34, 31, 27, 0.96);
  --text-hover-dark: rgba(246, 243, 236, 0.96);
  --text-muted-light: rgba(48, 44, 39, 0.72);
  --text-muted-dark: rgba(232, 228, 220, 0.72);
  --pill-light: rgba(48, 44, 39, 0.07);
  --pill-dark: rgba(232, 228, 220, 0.1);
  --border-light: rgba(48, 44, 39, 0.22);
  --border-dark: rgba(232, 228, 220, 0.22);
  --accent-light: #c94c38;
  --accent-dark: #e26b56;

  --bg: light-dark(var(--bg-light), var(--bg-dark));
  --text: light-dark(var(--text-light), var(--text-dark));
  --text-hover: light-dark(var(--text-hover-light), var(--text-hover-dark));
  --text-muted: light-dark(var(--text-muted-light), var(--text-muted-dark));
  --pill: light-dark(var(--pill-light), var(--pill-dark));
  --border-subtle: light-dark(var(--border-light), var(--border-dark));
  --accent: light-dark(var(--accent-light), var(--accent-dark));

  /* Spacing (4px Fluent 2 Ramp) */
  --space-xs: 4px;
  --space-s: 8px;
  --space-m: 12px;
  --space-l: 16px;
  --space-xl: 20px;
  --space-2xl: 24px;

  /* Geometry & Targets */
  --radius-pill: 999px;
  --target-min: 44px;
  --icon-backdrop: 34px;
  --icon-size: 17px;

  /* Motion */
  --duration-fast: 0.15s;
  --duration-ui: 0.2s;
  --duration-theme: 0.45s;

  /* Layering */
  --z-hud: 10;

  color-scheme: light dark;
}
```

---

## 4. Accessibility & Verification Gates

Every change must pass automated Playwright + Chromium verification across **Desktop (`1440×900`)**, **Tablet (`768×1024`)**, and **Mobile (`390×844` + `320×568` stress)** in **both Light and Dark modes**:

1. **Zero Horizontal Overflow**: `document.documentElement.scrollWidth <= window.innerWidth`.
2. **Zero Text Truncation / Clipping**: No HUD label or button text clipped (`scrollWidth <= clientWidth` when unwrapped, or cleanly wrapped without colliding with neighbor elements).
3. **Zero Element Overlap**: Bounding boxes of `.hud-top-left`, `.hud-top-right`, `.hud-bottom`, and interactive controls never intersect; minimum `>= 12px` clearance between top-left text and top-right buttons on `320px` screens.
4. **Touch Target Compliance**: Every interactive `<button>` and `<a>` control has rendered hit box `>= 44×44px` (`width >= 44 && height >= 44`).
5. **Contrast & Theme Parity**: `--bg` and `--text` adapt cleanly under `prefers-color-scheme: light`, `dark`, and manual toggle override (`localStorage` + `<meta name="color-scheme">`), plus `@media (forced-colors: active)` and `@media (prefers-reduced-motion: reduce)`.
6. **Zero Console/Page Errors**: No uncaught JS exceptions or failed local asset requests.

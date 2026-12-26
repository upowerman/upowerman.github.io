# Agent Frontend Engineering Rules (Codex / Muse / Antigravity / General Agents)

## Mandatory Frontend Design & Verification Workflow

Whenever you create, edit, restyle, or debug any HTML, CSS, Canvas, SVG, or UI component in this repository:

1. **Read Specifications First (Pre-Edit Gate)**
   - Read [`DESIGN.md`](./DESIGN.md) to load the project's chosen design architecture (**Apple HIG primary** + **Material Design 3 breakpoints/contrast** + **Fluent 2 4px spacing ramp**) and unified CSS Design Tokens.
   - Activate and follow the `frontend-design-system` skill ([`.agents/skills/frontend-design-system/SKILL.md`](./.agents/skills/frontend-design-system/SKILL.md) / [`SKILL.md`](./SKILL.md)).
   - Never introduce hardcoded colors, spacing, font sizes, radii, or breakpoints where a `DESIGN.md` token exists.

2. **Render, Screenshot & Audit (Post-Edit Gate)**
   - Do **not** finish after editing source files without running a live browser render check.
   - Run the visual & DOM geometry audit across **Desktop (`1440×900`)**, **Tablet (`768×1024`)**, and **Mobile (`390×844`, `320×568`, `844×390`)** in both **Light** and **Dark** themes:
     ```bash
     python3 .agents/skills/frontend-design-system/scripts/visual_audit.py \
       --root . --pages index.html 404.html --out /tmp/visual-audit
     ```
   - Visually inspect the generated PNG screenshots in `/tmp/visual-audit/` to verify whitespace balance, visual hierarchy, alignment, and artwork framing.

3. **Auto-Fix & Re-Verify Loop**
   - If any check reports horizontal overflow, text truncation/clipping, element overlap, undersized interactive targets (`< 44×44px`), contrast violations (`< 4.5:1`), or visual hierarchy defects, fix the root cause using `DESIGN.md` tokens and re-run `visual_audit.py` + screenshot inspection until all gates pass.

4. **Deployment Safety**
   - GitHub Pages stages only the static site assets listed in `.github/workflows/deploy.yml`. Keep `DESIGN.md`, `SKILL.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.agents/`, and `.claude/` clean and out of `_site/`.

# Antigravity / Gemini Workspace Rules

Before creating or modifying any frontend page, CSS rule, or UI script:

1. Read [`DESIGN.md`](./DESIGN.md) completely to align with the project's Design Tokens and Apple HIG + M3 + Fluent 2 architecture.
2. Activate the `frontend-design-system` skill ([`.agents/skills/frontend-design-system/SKILL.md`](./.agents/skills/frontend-design-system/SKILL.md)).
3. After every frontend edit, execute:
   ```bash
   python3 .agents/skills/frontend-design-system/scripts/visual_audit.py \
     --root . --pages index.html 404.html --out /tmp/visual-audit
   ```
4. Visually inspect the rendered Desktop, Tablet, and Mobile screenshots, resolve any layout/whitespace/hierarchy/overflow/contrast/touch-target issues, and re-run verification until passing.

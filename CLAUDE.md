# Claude Code Instructions

Before creating or modifying any frontend page, stylesheet, or UI component in this repository:

1. Read [`DESIGN.md`](./DESIGN.md) for the project's unified Design Tokens and architecture (Apple HIG + Material Design 3 + Fluent 2).
2. Load and follow the `frontend-design-system` skill in [`.claude/skills/frontend-design-system/SKILL.md`](./.claude/skills/frontend-design-system/SKILL.md) (also mirrored at [`SKILL.md`](./SKILL.md)).
3. After every frontend change, run the automated render + screenshot + visual audit loop across Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`, `320×568`, `844×390`) in Light and Dark schemes:
   ```bash
   python3 .claude/skills/frontend-design-system/scripts/visual_audit.py \
     --root . --pages index.html 404.html --out /tmp/visual-audit
   ```
4. Inspect the rendered screenshots in `/tmp/visual-audit/`, fix any layout/alignment/whitespace/contrast/overflow/target-size issues, and re-verify until 0 issues remain.

# Repository Rules

- Treat `skills/` as the only source of truth.
- Treat `.agents/skills/` and `.trae/skills/` as generated runtime mirrors.
- Never edit files under `.agents/` or `.trae/` unless the user explicitly asks to inspect or modify runtime mirrors.
- When searching the repo, prefer excluding `.agents/` and `.trae/` to avoid duplicate matches and accidental edits.
- Make changes in `skills/`, then regenerate runtime mirrors with the sync scripts.
- Keep fixed skill test prompts under `skill-tests/prompts/`.
- Put generated test pages and other runtime test artifacts only under `skill-tests/outputs/`.
- When the user asks to generate an example, treat it as a temporary test by default and create only the example output under `skill-tests/outputs/`.
- Do not add a new prompt file under `skill-tests/prompts/` unless the user explicitly asks to keep or preserve that prompt.
- Use a flat structure for test prompts and outputs. Prefer filenames such as `quick-start.md`, `material-diffuse-map.md`, `shader-compile-error.md`, and matching output names such as `quick-start.html`.
- Do not place generated test pages in `skills/`, the repository root, or any other ad hoc directory.

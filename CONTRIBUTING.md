# Contributing

Thanks for helping improve Copy HTML Table to CSV!

## Quick start
1. Clone the repo and `cd Chrome`.
2. Install deps: `npm install`.
3. Build TypeScript: `npm run build`.
4. Run tests: `npm test`.
5. Lint: `npm run lint`.

## Making changes
- Source TypeScript lives in `src/`. The compiled output goes to `dist/` via `npm run build`.
- The extension entry files (`manifest.json`, `background.js`, `contentScript.js`, `options.html/js`, `popup.html/js`) are under the project root.
- For manual testing, use `tests/manual/tableHarness.html` after running `npm run build` (imports from `dist/`).

## Proposing improvements
- Open an issue (bug or feature) using the templates in `.github/ISSUE_TEMPLATE/`.
- Share clear repro steps, a table snippet, and expected vs actual behavior.
- For new features, describe the UX (context menu, popup, options) and any alternatives considered.

## Submitting changes
- Keep changes focused; include tests for table parsing/CSV conversion when relevant.
- Run `npm run build`, `npm test`, and `npm run lint` before submitting.
- Avoid adding new permissions unless necessary; keep the extension privacy-first (no network calls, no analytics).

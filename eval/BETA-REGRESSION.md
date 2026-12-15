# Beta 8.1.0-beta.1 regression results

Run on December 15, 2026 against the final beta build (`index.html`, SHA-256 3ed4c2085e6256d1d76f563704d9ab87a57eaead924012dfff939487d790fd96).

## What changed

Interface only. A Fan-made Beta label, a disclaimer, a version line, an optional feedback form, an owner-only feedback view with CSV and JSON export, and CSS-only touch and small-screen fixes. Files changed are `src/app.html`, `src/lab.js` (one route), the new `src/feedback.js`, `build.js` (inlines the new file) and the test stub `fakeclaude.js`.

## What did not change

| File | SHA-256 | Same as published v8.0.0 (commit c64804d) |
|---|---|---|
| src/engine.js | 14e74e12...cd0f89 | Yes, byte-identical |
| src/evalcases.js | 7d3c7f78...80add | Yes, byte-identical |

The engine still reports version `v8`. Cast metadata, dependency rules, catalog and notes live in `src/engine.js`, so none of them changed. No frozen evaluation file was touched. `eval/r04/MANIFEST.sha256` verifies 28 of 28. `eval/r04-independent/MANIFEST.sha256` verifies 1 of 1.

## Results

| Suite | Result |
|---|---|
| Existing app tests (`node tests.js`) | 1,906 passed, 0 failed |
| MCP server tests (`node mcp/test.js`) | 14 passed, 0 failed |
| Beta tests (`node tests-beta.js`) | 32 passed, 0 failed |
| Development eval scorecard (`node eval/run.js`) | Identical to before, apart from the timestamp |

## Recommendation outputs are unchanged

`tests-beta.js` loads the evaluated build (`eval/benchmark/R03-build.html`, the same build R04 ran on) and the beta build side by side.

- **Engine lists.** Every title (95) at every level (3), both orders (2) and all four TV and Sony, Fox and Netflix filter settings (4). That's 2,280 lists, compared title by title with kind, basis and visibility. **0 differences.**
- **Rendered roadmaps.** Every title at every level with default filters. That's 285 pages, comparing the card markup, the count, time left, the warning and the provisional banner. **0 differences.**

The summary is saved in `eval/beta-output-diff.json`.

## Beta checks covered

The label, disclaimer and version line. The form is closed by default and names the target and mode. The privacy disclosure. The "didn't need" options follow the list on screen. An empty send is blocked. Saved fields are correct, with no name or seen list stored. A second send keeps the first. Storage is capped at 20 per person, dropping the oldest. A refused save shows a copyable fallback. The owner sees all submissions, with markup escaped. CSV has the right header and rows, guards against formulas and quotes, and uses R1, R2 in place of account IDs. JSON export works. Export goes through the viewer's downloads feature, and a cancelled download keeps the copy box. A non-owner sees only their own. Without storage, a clear message and copy fallback appear.

## Needs manual verification

- Export inside the claude.ai viewer uses its downloads feature, which asks the owner to confirm. The stub tests both the accept and cancel paths. The real prompt needs a human check. The copy box is always shown as a backup.
- The test stub imitates the storage rules. The live rules were tested separately on the real database (see BETA-LAUNCH-CHECKLIST.md). A full submission from a second real account still needs a human.
- How the owner view looks with many real submissions.

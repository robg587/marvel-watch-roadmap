# Independent blind evaluation

This folder holds a runner for benchmarks written and scored by someone other than the developer. It records what the frozen app shows and never scores it.

## Rules

- The app under test is the frozen v8.0.0 build (`eval/benchmark/R03-build.html`, sha256 `e06db161…`). No changes to the engine, catalog, metadata or interface during an evaluation.
- The evaluator writes the cases and keeps the expected answers. The developer does not write or see them before the raw outputs are frozen.
- Raw outputs are frozen (read-only plus sha256 manifest) before any answer key is shared.
- Results are not published until the independent evaluation is complete.
- No development work starts until scoring is done.

## Case format

`cases.json` is a list of objects.

```json
{"id":"X-01","category":"...","target":"Exact catalog title","screenshots":true,
 "settings":{"level":"ess","order":"rel","tv":true,"ext":true,"hide":false,"key":false,"seen":[]},
 "steps":[{"do":"record","label":"start"},{"do":"seenFirst","n":2,"type":"movie"},{"do":"hide","value":true},{"do":"record","label":"after"}]}
```

- Settings left out use the defaults shown.
- Steps are `record`, `level` (crash, ess, full), `order` (rel, story), `tv`, `ext`, `hide`, `key` (true or false), `seenTitle` (a title), `seenFirst` (the first n movies, or any titles) and `fit` (minutes, for the time budget panel; added for R05, reported as Unsupported feature on builds without it).
- A case with no steps records one state.

## Run

```bash
node eval/blind/run.js cases.json out eval/benchmark/R03-build.html <commit>
```

```bash
node eval/blind/export.js out
```

**What it records.**
- Each case runs in a new browser context, with empty storage.
- For every recorded state, it saves the full settings, every card in displayed order and the exact text shown.
  - Per card: title, classification, basis, reason, confirmed or inferred line, description, connection and key episodes.
  - Catalog facts per card: release date, type, universe and runtime.
  - Page text: the counter, progress, time left, warnings and banners.
  - Totals for the list and for what is left.
- Optional full-page screenshots.

**Status values.** Successfully executed, Unsupported title, Unsupported feature, Application error, or Test harness error. "Successfully executed" means the case ran. It says nothing about whether the output is correct.

Output files are `raw-results.json` and `raw-results.csv` (one row per title per state). The JSON also records the runner's sha256, the page's sha256, the commit, the browser version and the time.

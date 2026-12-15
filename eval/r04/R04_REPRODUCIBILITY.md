# Reproducing the R04 run

## What was run

| Item | Value |
|---|---|
| Repository | github.com/robg587/marvel-watch-roadmap |
| Commit | `c64804d8c7673e7cf36c0dd6003c944097ef38ed` (tag `v8.0.0` locally; see note below) |
| Page | `eval/benchmark/R03-build.html`, sha256 `e06db16192b6951a200db5bb6862330923d031eb5dc3c38a6d262b6bd480ec99` (identical to `index.html` in that commit) |
| Runner | `eval/blind/run.js`, sha256 `38f27a1158c1a002a524d153ad564c415bdf616c8d717ae3d4dadec40459ff8a` |
| Exporter | `eval/blind/export.js` |
| Report builder | `build-report.js` in this folder (reads the raw JSON, writes the observed-results section) |
| Cases | `R04_CASES.json` in this folder |
| Stub | `fakeclaude.js` from the same commit, loaded before the page for shared storage and the optional assistant |
| Browser | Chromium 158.0.8127.88 through Playwright, headless, `chromium.launch()` with no options |
| Viewport | 1200 by 900, device scale factor 1, desktop (not mobile emulation) |
| Node | v22 |
| Date | December 15, 2026, 01:05 UTC |

The `v8.0.0` tag exists in the local clone. It may not be on GitHub yet, so use the commit hash.

## Steps

Check out the exact commit.

```bash
git clone https://github.com/robg587/marvel-watch-roadmap.git
```

```bash
cd marvel-watch-roadmap && git checkout c64804d8c7673e7cf36c0dd6003c944097ef38ed
```

Confirm the page hash matches the table above.

```bash
sha256sum eval/benchmark/R03-build.html eval/blind/run.js
```

Put `R04_CASES.json` (from this folder) somewhere in the checkout, then run the cases and export the CSV.

```bash
node eval/blind/run.js R04_CASES.json r04-out eval/benchmark/R03-build.html c64804d8c7673e7cf36c0dd6003c944097ef38ed
```

```bash
node eval/blind/export.js r04-out
```

Playwright must be installed with a Chromium build. The runner uses `require('playwright')`.

## Settings used

Every case starts in a new browser context with empty local storage. The runner then sets these through the page's controls unless the case says otherwise.

| Setting | Value | Control |
|---|---|---|
| Viewing level | Essentials | `#m-ess` |
| Order | Release | `#o-rel` |
| TV series and specials | On | `#f-tv` |
| Sony, Fox and Netflix titles | On | `#f-ext` |
| Hide what I've seen | Off | `#f-seen` |
| Key episodes only | Off (the app's own default is on) | `#f-key` |
| Seen titles | None | |

Case-specific steps (level switches, order switches, filters, marking titles seen) are listed in `R04_CASES.json` and repeated under each case in the report.

## What can differ on a re-run

- **The date.** Whether a title counts as "not out yet" is decided from the computer's clock when the page loads. No title in these 25 cases is affected on or after December 15, 2026. Avengers: Doomsday (December 18, 2026) does not appear in any R04 list.
- **Timestamps** in the JSON metadata, and pixel details in screenshots from a different Chromium version or fonts.
- Everything else (titles, order, tags, text, runtimes, counters) comes from deterministic code and data in the commit, and should match exactly.

## Checking the frozen files

```bash
sha256sum -c MANIFEST.sha256
```

# Frozen benchmark and evaluated builds

**Status.** v8.0.0 is frozen as the R03-evaluated version. The recommendation logic will not change until an independent blind evaluation is complete.

## Builds

| Run | Build file here | sha256 | Also at |
|---|---|---|---|
| R02 | `R02-build.html` | `23fe572bc728f446494378aaf24773d3cee05c9d43c921bba2f6700538a21ad6` | `index.html` in tag `v7.0.0` (commit `bc07fd7`) |
| R03 | `R03-build.html` | `e06db16192b6951a200db5bb6862330923d031eb5dc3c38a6d262b6bd480ec99` | `index.html` in tag `v8.0.0` |

## Files

| File | What it is |
|---|---|
| `Marvel_Roadmap_Evaluation-original.xlsx` | The 50-case workbook as received. Unchanged. |
| `golden-v1-frozen.json` | The same 50 cases as JSON (sha256 `20a7c3be…`). Unchanged. |
| `Marvel_Roadmap_Evaluation-R02.xlsx` | R02 results in rows 52 to 101. Unchanged since R02. |
| `Marvel_Roadmap_Evaluation-R03.xlsx` | A copy of the R02 workbook with R03 rows 102 to 151 filled in and scorecard values recalculated. |
| `run-R02.json`, `behavior-R02.json` | R02 raw outputs (engine scorer and behavior script). |
| `ui-R02-verify.json` | The R02 build re-run through the browser harness. It reproduces 32/50. |
| `ui-R03.json`, `run-R03-draft.json` | R03 raw outputs (browser harness and engine scorer). |
| `compare-R02-verify-R03.json` | Side-by-side numbers. |
| `ui-bench.js` | The browser harness. One fresh browser profile per case. |
| `score.js`, `behavior.js`, `compare.js`, `fill-workbook.py` | Engine scorer, R02 behavior script (superseded by `ui-bench.js`), comparison, workbook filler. |
| `R03-REPORT.md` | The R03 report. |
| `DISPUTED.md` | References open to debate, for independent review. |
| `ALL-LISTS-R03.md` | Output for all 95 titles at all three levels. |

Raw outputs and builds are read-only in the working copy, and nothing from R01, R02 or R03 has been overwritten.

## The holdout set is exposed

The 15 holdout cases were seen before the R03 rules were written. **They are not an independent, blind test.** R03's holdout score (14/15) should be read as a second development score. Generalization has to be measured on new cases written and scored by someone else (see `../blind/README.md`).

## The two R03 failures

Neither has a benchmark-specific fix, and neither will get one.

- **MW-06 Ant-Man and the Wasp.** Missing Captain America: Civil War. Scott Lang is support in Civil War under the co-lead rule.
- **MW-35 Hawkeye.** Extra Daredevil. Kingpin is coded as a co-lead of Hawkeye, so the co-star rule adds his last big role. This passed in R02, so it is the one regression (1 of 32).

Both are in `DISPUTED.md`.

## Reproduce

```bash
node eval/benchmark/ui-bench.js R03 eval/benchmark/R03-build.html
```

```bash
node eval/benchmark/ui-bench.js R02-verify eval/benchmark/R02-build.html
```

```bash
node eval/benchmark/compare.js R02-verify R03
```

Each needs Playwright with Chromium. Re-running writes new `ui-<label>.json` files, so pick a new label to keep the frozen outputs untouched.

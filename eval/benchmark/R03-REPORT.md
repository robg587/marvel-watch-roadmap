# R03 evaluation report

**Build.** v8, December 15, 2026. **Compared with.** R02 (v7, live version 1797291793-a786).
**Method.** All 50 frozen cases run through the real page, each in a fresh browser profile (`ui-bench.js`). References come only from `golden-v1-frozen.json`, which is unchanged (sha256 `20a7c3be…`). Re-running the saved R02 build through the same harness reproduces R02 exactly (32/50).

## Headline

| Metric | R02 | R03 |
|---|---|---|
| Strict pass (50 cases) | 32/50 (64%) | 48/50 (96%) |
| Micro precision (44 list cases) | 0.984 | 0.988 |
| Micro recall | 0.698 | 0.988 |
| Micro F1 | 0.816 | 0.988 |
| Mean F1 | 0.879 | 0.988 |
| False positives | 1 | 1 |
| False negatives | 26 | 1 |
| Development pass | 24/35 | 34/35 |
| Development mean F1 | 0.899 | 0.993 |
| Holdout pass | 8/15 | 14/15 |
| Holdout mean F1 | 0.836 | 0.976 |

**Read the holdout number with care.** I saw every reference answer, holdout included, before writing the R03 rules. The holdout is no longer blind, so it is not an independent estimate.

## By category

| Category | R02 pass | R03 pass | R02 mean F1 | R03 mean F1 |
|---|---|---|---|---|
| Direct movie | 15/20 | 19/20 | 0.890 | 0.983 |
| Ensemble / crossover | 3/10 | 10/10 | 0.807 | 1.000 |
| TV / special | 7/8 | 7/8 | 0.958 | 0.975 |
| Other universe | 3/5 | 5/5 | 0.893 | 1.000 |
| App behavior | 4/5 | 5/5 | 0.667 | 1.000 |
| Unreleased | 0/2 | 2/2 | n/a | n/a |

App behavior's F1 covers its one list case, MW-44. Unreleased cases have no list score.

## Changes between runs

- **Newly passing (17).** MW-03, 15, 17, 18, 22, 23, 24, 25, 27, 28, 30, 38, 40, 43, 44, 49, 50.
- **Newly failing (1).** MW-35 Hawkeye. It adds Daredevil because Kingpin is coded as a co-lead.
- **Unresolved (1).** MW-06 Ant-Man and the Wasp. It still misses Civil War, because Scott is support in that film under the co-lead rule.
- **Regression rate.** 1 of 32 previously passing cases, 3.1%.

## Remaining false positives and false negatives

| Case | Split | Type | Title |
|---|---|---|---|
| MW-35 Hawkeye | Dev | False positive | Daredevil |
| MW-06 Ant-Man and the Wasp | Holdout | False negative | Captain America: Civil War |

Neither was patched. A fix for either would be a title-specific exception. Both are in `DISPUTED.md` for independent review, with three passing cases whose references may also be argued.

## What changed in the app

1. **Rules instead of one list.** A cast table and five general rules: plot, own story, recent arc, co-stars, and redundancy. Earlier entries are not auto-included. The average Essentials list across 95 titles went from 1.0 to 1.8 titles, with a largest of 9.
2. **Three levels.** Crash course, Essentials, Full context. They differ for 67 of 95 titles. Mean sizes are 0.9, 1.8 and 4.1.
3. **Uncertainty.** Unreleased targets show a provisional banner with confirmed and unknown parts. Each card is labeled confirmed or inferred with its basis. Unreleased picks are tagged "Not out yet".
4. **Counter.** With seen titles hidden, the counter says "1 left to watch, of 2 recommended".

Full detail is in `CHANGELOG.md`.

## Limits

- The holdout set is exposed (see above). New cases written by someone else are needed for a fair test.
- The cast table is my judgment. Three corrections (Wolverine's X-Men team role, Thor and Bruce in Civil War, co-stars' own films) were found by looking at failing cases. They are general fixes, but they carry some fitting risk.
- 50 cases cover about half the catalog. `ALL-LISTS-R03.md` lists all 95 titles for spot checks.
- The template's scorecard held stale cached zeros for R02. The R03 workbook stores recalculated values, and the R02 workbook was not changed.

## User simulation (separate from accuracy)

See `sim/SIMULATION-METHOD.md`. The bots are scripted, not people, and their results are not satisfaction or feedback.

Results (1,000 bots, seed 4242, same mix as v7). Full detail is in `sim/SIMULATION-REPORT-v8.md`.

- **No breakage.** 0 page errors, 0 failed consistency checks and 0 layout overflow across 7,458 actions.
- **Trade-off.** The default Essentials list grew from 2.4 to 4.1 titles on average (6.3 to 12.3 hours) on the views the bots saw. Must-have coverage against outside guides stayed at 100%, with 0.3 titles per list outside those guides.
- **Crash course.** It covers all of the outside guides' must-haves only 45% of the time. That is expected for a minimum level.
- **Full context.** It averages 10.1 titles, down from 16.7 for v7's Full backstory.
- Whether real people prefer the longer default is not something a simulation can answer.

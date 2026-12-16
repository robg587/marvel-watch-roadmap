# Time budget prototype: results

> **Update, v2.** This report describes v1. v2 removes background filler, shows four groups (recommended, context that didn't fit, optional background, time left) and keeps a context pick with its previous chapter. The method, the 9 plans where story picks changed and the limits are in `METHOD.md`. The 12 cases here are development cases, not an evaluation.

**Status.** Prototype on branch `feature/time-budget`, stacked on `engine/v9`. Not live. It needs your review and the 5-person check from the design before release.

## What it does

A "Fit it to my time" panel under the roadmap. Pick a time (30 minutes to 24 hours, or type any number of hours up to 48). It picks the titles that matter most for the target, never goes over, and groups the result:
- **Watch.** Story titles, with the usual reason.
- **Watch key episodes.** Where a guide exists and it saves time.
- **If you have time left.** Background-only titles that fill leftover time.
- **Skipped for time.** Story titles left out, each with a reason.
- A line when the essentials don't fit, and what 1 or 2 more hours would add.

It respects filters, seen titles and Key Episodes. It works the same on the claude.ai beta build and the public site. Code is in `src/budget.js` (about 70 lines). The engine is unchanged.

## How it picks

Exact multiple-choice knapsack over minutes, in the browser. All 95 titles at 48 hours take about 0.1 seconds together.

| Title's link to the target | Internal weight |
|---|---|
| Crash course pick | 10 |
| Other direct written link | 8 |
| Other Essentials | 5 |
| Full context only | 1, and only fills leftover time |
| Inferred link on an unreleased target | half |
| Key episodes instead of the full show | 80% |

Ties go to fewer titles, then the earlier release. Weights are never shown to the user.

## Changes from the design, and when they were made

1. **Prerequisites aren't forced** (decided before any code). The design said a chosen title's own prerequisite must be chosen too. That would make Civil War drag in Age of Ultron for an Infinity War plan, which goes against how the engine judges titles against the target. Instead a card says "It builds on Age of Ultron, which didn't fit."
2. **Direct links that the crash course drops still count high.** First draft, before any code: every direct written link counted 10. That fixed T12. Once Infinity War is seen, Ant-Man and the Wasp and Captain Marvel matter again. **After run v0:** crash course 10, other direct links 8. Run v0 picked Spider-Man (2002) over Far From Home for No Way Home (T08), because all direct links tied.
3. **Story first, background only fills gaps** (after run v0). In v0 one extra point of background made the Infinity War plan swap Civil War for Ragnarok plus The Dark World (T01).

Changes 2 and 3 came after seeing results on my own cases. They are general rules, not title exceptions, and the cases were not edited. But it means the 12 cases are no longer an unbiased test. The human check is the real one.

## Results

| Check | Run v0 (first) | Current |
|---|---|---|
| Frozen cases T01 to T12 | 10 / 12 (T01, T08 failed) | 12 / 12 |
| Property runs (95 titles × 5 presets × filter combos) | 1,900 | 1,900 |
| Property checks: never over budget, story links before lower picks, value never drops as time grows, every skip has a spoiler-free reason, deterministic, never worse than cutting the Essentials in order, seen and filtered titles never appear | all passed | all passed |
| C01 C21 (Infinity War, 8 h) | | Meets B1 to B3. 3 titles, 6.4 h. 3 of the 8 reference titles. Says the essentials need about 20 h |
| C01 C22 (Doomsday, 6 h) | | Meets B1 to B3. Brave New World, Thunderbolts*, First Steps, exactly 6 h |
| App checks / beta / public site | | 1,920 / 34 / 53 pass. No overflow on phones |

Cases are frozen in `T-CASES.json` (hash in `FROZEN.sha256`, committed before the solver existed). Results are in `results-v0.json` and `results.json`. Run with `node eval/budget/run.js`.

## Known weak spots

- **Few key-episode guides.** Only 4 shows have one. Thunderbolts* can't trade FATWS for key episodes because none exist. More guides would help the budget more than any weight change.
- **Weights are my judgment.** They're consistent, but nobody else has checked them.
- **Background filler can look odd.** At 4 hours for Multiverse of Madness, the leftover half hour gets X-Men (2000). It's labeled "background only" in its own group, but some people may find it strange. Turning filler off is a one-line change.
- **Unreleased targets.** Doomsday and Secret Wars plans rest on guessed links, and the panel says so.

## Before release (from the design)

1. At least 5 people try it for their own target and time. At least 4 of 5 say the cuts make sense.
2. Your call on filler, and on whether the panel should replace the list or sit beside it as now.

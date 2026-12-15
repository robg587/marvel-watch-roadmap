# C01 competitive benchmark: method

Written and hashed on 15 Dec 2026, before any C01 result was collected. The hashes are in `FROZEN.sha256`. If this file or `C01_CASES.json` changes after that, the change and its reason go in the report.

## What is compared

| Product | Address | Why it's included |
|---|---|---|
| Marvel watch roadmap 8.1.0-beta.1 (ours) | `baseline/app-8.1.0-beta.1.html`, the same file as the live artifact | Baseline, engine v8 |
| Loom Timeline | loom-timeline.specy.app | Closest competitor. Per-title prerequisites with reasons |
| MCU Companion | marvel.martinkova.dev | Closest competitor. Per-title "watch before" lists and a Doomsday prep page |
| Marvel Watchlist by Nicolfo | marvel.nicolfo.it | Closest competitor. Must, should and could tiers from a community chart |
| Avengers Countdown | avengerscountdown.com/watchlist | Time-based planning. Doomsday only |

Our baseline is frozen in `baseline/BASELINE.json` (repo commit 84ff378, engine v8 unchanged since c64804d). Competitors are live sites and can change at any time. Every competitor result is saved with the date, a screenshot and the raw page text.

## Cases

25 cases in `C01_CASES.json`.

- 20 list cases. 12 take their reference from R03, and those references were visible while our engine was being developed, which favors us. The other 8 take their reference from R04, which an outside evaluator wrote. Results are reported for both groups separately.
- 2 time-budget cases and 3 behavior cases. These use written criteria.
- No reference was written or edited for C01. List references are copied unchanged from R03 and R04. The script is `make-cases.js`.

Disclosure. During the earlier hands-on research I saw competitor output for Thunderbolts\* and Avengers: Doomsday before these cases were chosen. Those two cases keep their R04 and R03 references unchanged.

## Settings mapping (fixed before collection)

Each product's closest equivalent to "the essentials for this target" is the primary result.

| Product | Primary result | Strict-tier variant | All-tiers variant |
|---|---|---|---|
| Ours | Essentials, release order, TV on, other universes on | Crash course | Full context |
| Loom Timeline | Required + Recommended | Required only | Required + Recommended + Bonus |
| MCU Companion | Required + Recommended | Required only | Required + Recommended + Helpful |
| Nicolfo | Must + Should | Must only | Must + Should + Could |
| Avengers Countdown | Not a per-title tool. Used for C22 and C23 only | — | — |

The variants are reported so that a product isn't marked down just because its tiers are cut in a different place.

## Scoring

- **Title matching.** Names are matched after removing case and punctuation. Known aliases count as the same title, for example "Spider-Man (2002)" and "Spider-Man", or "X2" and "X2: X-Men United". A series named without a season counts as its first season unless the product names a later one. Alias decisions are logged in the results.
- **TP, FP and FN.** True positive means a required title was listed. False positive means a listed title is neither required nor permitted. False negative means a required title is missing. Permitted titles are neutral. Non-film items such as games or comics count as false positives when they appear in the primary result, since they add to the work.
- **Precision, recall and F1** per case, plus micro totals. A correct empty list scores 1.
- **Strict pass** for a list case means no false negatives and no false positives.
- **Total hours** is the runtime of everything in the primary result. **Unnecessary hours** is the runtime of the false positives. All products use our catalog's runtimes so the numbers compare fairly. Whole seasons are counted for series. An item that isn't in our catalog uses the runtime the product shows, if any. Otherwise it's left out of the hours and noted.
- **Not supported.** If a product can't express a case, such as a target that isn't in its catalog or a feature it lacks, the case is marked "not supported". It is not scored as a failure, and it's left out of that product's precision and recall. Coverage, meaning how many cases a product could run, is reported on its own.
- **Behavior and budget cases** pass or fail on their written criteria. Each criterion's evidence is quoted from the page text or screenshot.

## Measures and their nature

| Measure | Kind | How |
|---|---|---|
| Precision, recall, F1, strict pass | Measured against frozen references | Script plus logged alias decisions |
| Total and unnecessary hours | Measured | Our catalog runtimes |
| Interactions to the list | Measured | Fewest clicks and typed entries on the scripted path from the landing page |
| Time to a useful recommendation | Measured, machine only | Median of 3 scripted runs from navigation to list visible, desktop, same machine and network. This is load and render speed, not human time |
| Personalization | Observed feature check | Seen tracking, depth levels, filters, time input |
| Spoiler prevention | Judged against written criteria | C24 |
| Time-budget adherence | Judged against written criteria | C21, C22 |
| Mobile | Measured | C25 at 393 x 852 |
| Ease of use | Editorial judgment | One reviewer (Claude). Labelled as opinion. A blind human panel is recommended later |

## Things this benchmark can't show

- Whether real people prefer one product. That needs the beta and human testing.
- Whether the references are right. They are editorial, and 12 of them were visible to us during development.
- Competitor features that need an account or that we didn't reach. Those are marked unverified.

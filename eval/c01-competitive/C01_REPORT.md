# C01 competitive benchmark: report

Run on 15 Dec 2026. Our app is the frozen 8.1.0-beta.1 build with engine v8 (repo commit 84ff378). The cases, method and baseline were hashed and committed (local commit de40a0a) before any result was collected. Competitor sites are live and may change.

## The short version

- **On the independent references (R04), we aren't ahead.** Loom Timeline passed 7 of 8 with its default tiers and 8 of 8 when its bonus tier is included. MCU Companion passed 4 of 5 and 5 of 5. We passed 6 of 8.
- **Our lead is on the R03 references, which we developed against.** We passed 12 of 12 there and Loom passed 5 of 12. That gap is real output, but it can't count as a fair accuracy win, because we saw those answers while building the engine.
- **No product handles a hard time budget.** All five failed both budget cases. We and Avengers Countdown take a time input, but both just spread a fixed list over days. Nobody picks titles to fit the time. The gap we hoped to fill is confirmed.
- **Sony and Fox coverage isn't unique to us.** Loom covers every target in this benchmark, including the X-Men, Venom and Amazing Spider-Man films. MCU Companion and Nicolfo are MCU-only.
- **Nicolfo shows every upstream title.** Its default list averages over 20 titles, and 228 of its 366 hours were outside the reference. It's thorough, but it's the opposite of "less homework".
- **We did well on the phone, previously-watched and unreleased-movie checks.** We were the only product to pass the phone check, but that criterion is strict. Spoiler handling is good across the board. Loom handles it best.

## List cases (C01 to C20)

Primary results use each product's closest equivalent to "essentials". That means our Essentials, Loom and MCU Companion's Required + Recommended, and Nicolfo's default Must + Should. "Strict pass" means no missing and no unneeded titles. Hours use our catalog runtimes for every product.

| Product | Cases it can run | Strict pass | Precision | Recall | F1 | Total hours | Unneeded hours |
|---|---|---|---|---|---|---|---|
| Ours | 20/20 | 18/20 | 0.94 | 0.98 | 0.96 | 163.4 | 5.7 |
| Loom Timeline | 20/20 | 12/20 | 1.00 | 0.71 | 0.83 | 93.9 | 0.0 |
| MCU Companion | 15/20 | 9/15 | 1.00 | 0.68 | 0.81 | 88.5 | 0.0 |
| Nicolfo | 16/20 | 3/16 | 0.25 | 0.76 | 0.37 | 366.3 | 228.4 |

### Split by where the reference came from

| Product | R03 refs (seen by us) | R04 refs (independent) |
|---|---|---|
| Ours | 12/12, F1 1.00 | 6/8, F1 0.83, 5.7 unneeded hours |
| Loom Timeline | 5/12, F1 0.81 | 7/8, F1 0.90 |
| MCU Companion | 5/10, F1 0.79 | 4/5, F1 0.91 |
| Nicolfo | 1/11, F1 0.39 | 2/5, F1 0.29 |

### Other tier cut-offs

So no product is marked down for where it draws its tier lines.

| Product | Strictest tier only | Every tier shown |
|---|---|---|
| Ours (Crash course / Full context) | 6/19, F1 0.63 | 4/19, F1 0.62, 125.5 unneeded hours |
| Loom (Required / + Bonus) | 3/20, F1 0.43 | **15/20, F1 0.92**, 2.6 unneeded hours |
| MCU Companion (Required / + Helpful) | 3/15, F1 0.57 | 9/15, F1 0.81 |
| Nicolfo (Must / + Could) | 2/14, F1 0.54 | 1/14, F1 0.27 |

Loom with its bonus tier is the closest match to our references overall (15 of 20), and it's perfect on R04. Its bonus tier behaves a lot like our Essentials.

### Where each product missed

| Case | Ours | Loom (primary) | MCU Companion | Nicolfo |
|---|---|---|---|---|
| C03 Thunderbolts\* | Missing Ant-Man and the Wasp | Missing FATWS, AmtW (both in bonus) | Missing AmtW (helpful) | Missing FATWS, AmtW |
| C04 Brave New World | Pass | Missing The Incredible Hulk (bonus) | Pass | 13 extra titles |
| C06 Infinity War | Pass | Missing 3 (shows only direct links by default) | Missing 3 | 3 missing, 3 extra |
| C09 Love and Thunder | Pass | Missing 3 | Missing 3 | 11 extra |
| C11 No Way Home | Pass | Missing Homecoming (bonus) | Missing Homecoming | 14 extra |
| C12 Deadpool & Wolverine | Pass | Missing Logan (bonus) | Missing all 3. Its catalog has no Fox films | Pass |
| C15 X-Men: Apocalypse | 3 extra (original trilogy), known backlog item B4 | Pass | Can't run | Can't run |

Full per-case data is in `C01_RAW_RESULTS.csv` and `scores.json`. Competitor page text and screenshots are held privately, because they're the competitors' content. Their hashes are in `PRIVATE-EVIDENCE.sha256`.

### Previously watched (C20)

We and Loom both removed the three seen titles. We kept all five remaining required titles. Loom left out Guardians Vol. 2 and Black Panther, and Nicolfo left out three. MCU Companion needs an account to track titles, so it couldn't run this case.

## Time budget (C21, C22)

| Product | Takes a time input | Fits or explains | Picks titles for the time | Result |
|---|---|---|---|---|
| Ours | Yes, days and hours a day | Says it needs 3 days and marks the overflow | No, it schedules the fixed list | Fail |
| Avengers Countdown | Hours per week only | Says the plan runs past release and offers a shorter path | No, 41h 30m spread over sessions | Fail |
| Loom Timeline | No | — | — | Fail |
| MCU Companion | No. Has Minimum, Recommended and Complete levels plus a written recap | — | — | Fail |
| Nicolfo | No | — | — | Fail |

## Behavior cases

| Case | Ours | Loom | MCU Companion | Nicolfo | Avengers Countdown |
|---|---|---|---|---|---|
| C23 Unreleased Doomsday | Pass. Marked provisional, each card labelled confirmed or inferred | Pass. Sources named | Fail (editorial). Header says "Released Dec 18, 2026" and the list isn't marked provisional | Pass | Pass |
| C24 Spoilers (Winter Soldier) | Pass, borderline. The "Bucky… comes back in a big way" hint | Pass. Even the Winter Soldier's actor is hidden | Fail. The default cast list shows "Bucky Barnes / Winter Soldier" | Pass | — |
| C25 Phone (393 px) | Pass. 2 interactions, smallest text 13 px | Fail on text size (9 px tags). 3 interactions | Fail on text size (10 px badges). 2 taps and a scroll | Fail on text size (10 px). 1 tap and a scroll | — |

No product had sideways scrolling on the phone. The text-size failures are all small labels, not body text.

## Speed and effort

| Product | Load to list (median of 15 runs) | Interactions from landing page |
|---|---|---|
| Loom Timeline | 0.77 s | 3 (open search, type, Enter) |
| MCU Companion | 0.91 s | 2 taps and a scroll |
| Nicolfo | 1.05 s | 1 tap and a scroll |
| Ours | Not measured comparably | 2 (type, tap a suggestion) |

Our timing isn't comparable. Our test loads a local file, while the real app loads inside the Claude artifact viewer and may need a sign-in. That sign-in is a real barrier the competitors don't have.

## Feature comparison (observed 15 Dec 2026)

| Capability | Ours | Loom | MCU Companion | Nicolfo | Avengers Countdown |
|---|---|---|---|---|---|
| Per-title prerequisites with reasons | Yes | Yes | Yes | Yes, but no reasons | Doomsday only |
| Depth levels or tiers | 3 levels | 3 tiers | 3 tiers + prep levels | Adjustable threshold | 3 routes |
| Sony and Fox films | Yes | Yes | No | Partly (X-Men, Deadpool) | X-Men only |
| Previously watched | Yes, no account | Yes, no account | Account needed | Yes, no account | Yes, no account |
| Time input | Days × hours | No | No | No | Hours per week |
| Picks titles to fit a time budget | **No** | No | No | No | No |
| Recaps or briefings | No | Per-title briefings, spoiler-gated | Story-so-far recap | Full plot summaries | No |
| Target-specific briefings | No | No | No | No | No |
| Group progress | Yes (inside Claude) | Share a list | Unverified (account) | No | No |
| Unreleased titles marked provisional | Yes | Partly (Upcoming + named sources) | Weak | Upcoming badge | Yes |
| Works without any sign-in | **No** (Claude account) | Yes | Yes, except tracking | Yes | Yes |
| Searchable public pages | No | Yes | Yes | Yes | Yes |
| Published accuracy evaluation | Yes | Has an /audit page (not reviewed) | Unverified | Cites its source chart | Cites sources |

## What this changes in the strategy

1. **Drop "more accurate" as a headline claim.** On independent references, Loom and MCU Companion are at least as accurate, and they list nothing extra. Our measured lead is on references we tuned to.
2. **Drop "Sony and Fox in one engine" as a differentiator.** Loom already does it.
3. **Hard time budgets and target-specific briefings are still open.** Nobody in this test does either.
4. **Precision matters as much as recall.** Loom and MCU Companion had zero unneeded titles. Our R04 misses were one missing film and three unneeded X-Men films, both already in the backlog.
5. **The sign-in barrier is now our biggest disadvantage** for anyone outside the beta. The standalone site matters more than I first ranked it.

## Limits

- The references are editorial, and 12 of the 20 list references were visible to us during development.
- One reviewer (Claude) made the judgment calls. They're marked and the evidence is saved.
- Competitor features behind accounts weren't tested.
- The C25 text-size rule is strict, and we wrote it.
- Loom also offers deeper "background steps". Those weren't part of the frozen mapping and weren't scored.
- This doesn't measure what real people prefer. The beta has to answer that.

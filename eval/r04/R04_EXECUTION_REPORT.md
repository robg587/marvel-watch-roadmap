# R04 execution report: independent blind evaluation (MW-51 to MW-75)

**Raw results only.** No correctness scores. The expected answers were not provided, and I did not write any. An independent evaluator will score these outputs against a frozen answer key.

## Application under test

| Item | Value |
|---|---|
| Application version | v8.0.0 (engine reports `v8`), the build evaluated in R03 |
| Commit | `c64804d8c7673e7cf36c0dd6003c944097ef38ed` on github.com/robg587/marvel-watch-roadmap |
| Page file | `eval/benchmark/R03-build.html` |
| Page sha256 | `e06db16192b6951a200db5bb6862330923d031eb5dc3c38a6d262b6bd480ec99` |
| Runner | `eval/blind/run.js`, sha256 `38f27a1158c1a002a524d153ad564c415bdf616c8d717ae3d4dadec40459ff8a`, byte-identical to that file in commit `c64804d` |
| Browser | Chromium 158.0.8127.88, headless, viewport 1200x900, deviceScaleFactor 1 |
| Executed | 2026-12-15T01:05:08.449Z (December 15, 2026) |

The app, engine, catalog, metadata and interface were not changed for R04. The 50-case benchmark and the R01, R02 and R03 results were not touched.

## Method

- Same browser-based approach as R03. Each case opened the frozen page in a **new browser context with empty storage**. State carried over only between the steps of one multi-step case.
- Settings were applied by clicking the page's own controls, then read back from the page's saved state.
- **Defaults.** Essentials, release order, TV and specials on, Sony/Fox/Netflix on, hide seen off, nothing marked seen, key episodes only off.
- Targets were matched to catalog titles by exact name. Two names were matched on punctuation or wording only (see Deviations).
- **For every recorded state, the runner saved:**
  - Every displayed title in order, with its classification tag and basis tag.
  - The exact reason, basis line, description, connection and watch lines.
  - Release date, type, universe, the runtime as shown, and runtime in minutes from the catalog.
  - The counter, progress text and bar, time left, summary, newcomer line, warning, provisional banner and any notice in the list.
  - The target card's text.
- Full-page screenshots were taken for every state in categories C, D and E (22 images in `screenshots/`).
- Execution status shows only whether the case ran. It does not say whether the output is correct.

## Coverage

All 25 cases executed. None was skipped, merged or replaced.

| Test | Target | Category | Status | States recorded | Titles displayed per state |
|---|---|---|---|---|---|
| MW-51 | Spider-Man: Homecoming | A | Successfully executed | 1 | 1 |
| MW-52 | The Incredible Hulk | A | Successfully executed | 1 | 0 |
| MW-53 | Moon Knight | A | Successfully executed | 1 | 0 |
| MW-54 | Werewolf by Night | A | Successfully executed | 1 | 0 |
| MW-55 | Secret Invasion | A | Successfully executed | 1 | 2 |
| MW-56 | Echo | A | Successfully executed | 1 | 1 |
| MW-57 | Ironheart | A | Successfully executed | 1 | 1 |
| MW-58 | Thunderbolts* | A | Successfully executed | 1 | 2 |
| MW-59 | Spider-Man 3 | B | Successfully executed | 1 | 2 |
| MW-60 | Venom: Let There Be Carnage | B | Successfully executed | 1 | 1 |
| MW-61 | Venom: The Last Dance | B | Successfully executed | 1 | 2 |
| MW-62 | X2: X-Men United | B | Successfully executed | 1 | 1 |
| MW-63 | X-Men: The Last Stand | B | Successfully executed | 1 | 2 |
| MW-64 | X-Men: Apocalypse | B | Successfully executed | 1 | 5 |
| MW-65 | Dark Phoenix | B | Successfully executed | 1 | 6 |
| MW-66 | The Wolverine | B | Successfully executed | 1 | 2 |
| MW-67 | Guardians of the Galaxy Vol. 3 | C | Successfully executed | 3 | 1 / 5 / 10 |
| MW-68 | Spider-Man: No Way Home | C | Successfully executed | 1 | 11 |
| MW-69 | The Avengers | C | Successfully executed | 2 | 5 / 5 |
| MW-70 | Thunderbolts* | C | Successfully executed | 2 | 2 / 4 |
| MW-71 | Avengers: Infinity War | D | Successfully executed | 2 | 9 / 7 |
| MW-72 | Avengers: Endgame | D | Successfully executed | 5 | 6 / 5 / 0 / 18 / 5 |
| MW-73 | Doctor Strange in the Multiverse of Madness | D | Successfully executed | 3 | 4 / 4 / 4 |
| MW-74 | Ironheart | D | Successfully executed | 3 | 1 / 1 / 2 |
| MW-75 | Captain America: The Winter Soldier | E | Successfully executed | 1 | 5 |

- **Statuses.** 25 Successfully executed. 0 Unsupported title, 0 Unsupported feature, 0 Application error, 0 Test harness error.
- **Page errors and console errors.** None recorded in any case.
- **Unsupported titles.** None. All 23 distinct targets are in the catalog.
- **Unsupported functionality.** In MW-73, the Key Episodes Only control exists and toggles, but the catalog has no key-episode data for WandaVision, the only series on that list. The list and runtime did not change. I recorded the case as executed because the feature ran. The missing per-series data is noted here and in the case.

## Observations

These describe what the app did, not whether it was right.

- **MW-52, MW-53, MW-54.** No titles. The page shows "[title] works on its own. You can go straight in."
- **MW-70.** With TV and specials off, the displayed count went from 2 to 4. The Falcon and the Winter Soldier was hidden. Three movies it builds on appeared, tagged "Background", and the page showed a warning naming the hidden title.
- **MW-72.** Infinity War stayed marked seen through every level switch. In Crash course the list held only Infinity War, so with hide seen on the page showed "You have seen everything on this list. Enjoy the main event." In Full context the page also showed a notice above the cards suggesting Essentials.
- **MW-73.** Key Episodes Only had no visible effect on this list (see above).
- **MW-74.** Derived checks found no duplicates, no target self-reference, no titles released after the target and no unknown ids at any level.
- The derived differences in MW-67, MW-69, MW-70, MW-71, MW-72, MW-73 and MW-74 are computed from the recorded states. Each is labelled "Derived" in the results below.

## Deviations from the instructions

- **Target names.** "Thunderbolts (2025)*" was run as the catalog title "Thunderbolts*". "X2" was run as "X2: X-Men United". No other target needed mapping.
- **Key Episodes default.** The app's own default has Key Episodes on. Per the R04 defaults, the runner turned it off at the start of every case.
- **Group features.** The page ran with `fakeclaude.js`, the in-memory stand-in used by all tests, for shared storage and the optional assistant. Recommendations do not use either. No friend progress was seeded, so no "Seen by" lines appear.
- **Total viewing runtime.** Two figures are given: the page's "Time left" display (rounded, and covering unseen titles only) and a derived total from catalog runtimes. Series runtimes use the engine's per-episode figures.
- **Screenshots.** Taken for categories C to E, not for the list-only cases in A and B. Those lists are fully captured as text.
- **Date.** "Not out yet" status depends on the run date. No title in these 25 cases was unreleased on December 15, 2026.

## Known limitations

- The runner reads text from the page. Text inside collapsed parts other than key-episode lists (for example the day plan's full schedule) is not captured beyond its summary line.
- Classification and basis come from on-card tags, not from internal engine fields.
- Runtimes in minutes come from the catalog the page uses, not from an outside source.
- One run on one browser. A different date or catalog version could change results.

## Files

| File | Contents |
|---|---|
| `R04_RAW_RESULTS.json` | Machine-readable results for all 25 cases, with run metadata. |
| `R04_RAW_RESULTS.csv` | One row per displayed title per recorded state, plus one row for each empty state. 146 rows. |
| `R04_CASES.json` | The 25 cases as given to the runner (targets, settings, steps; no expected answers). |
| `screenshots/` | 22 full-page screenshots. |
| `R04_REPRODUCIBILITY.md` | How to repeat this run exactly. |
| `MANIFEST.sha256` | Hashes of every file above, taken when the results were frozen. |

## Observed results

### MW-51: Spider-Man: Homecoming

- Category: A: MCU movie and series prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "1 title to watch first" · Progress: "Watched 0 of 1" (bar 0%) · Time left shown: "About 2.5 hours"
- Totals (derived from catalog runtimes): 1 titles on the list, 1 cards displayed, 1 not yet seen; list runtime 147 min (2.5 h), remaining 147 min (2.5 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Spider-Man: Homecoming, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (3 titles)"
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Captain America: Civil War | 2016-05-06 | Movie | Main timeline | Essential | Story link | 147 min | 147 | no |

- **1. Captain America: Civil War**
  - Reason: "Peter's first mission with Tony happens here."
  - Description: "The Avengers split over government control. Black Panther and Spider-Man debut."
  - Watch line: "Watch: Disney+ · other options"

- Target card: "★ / Spider-Man: Homecoming / 2017 / Movie / Your goal / Peter Parker juggles high school, Tony's mentoring and the Vulture. / Watch: Disney+ or Netflix · other options"

### MW-52: The Incredible Hulk

- Category: A: MCU movie and series prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "0 titles to watch first" · Progress: "Watched 0 of 0" (bar 0%) · Time left shown: "Nothing left. You are ready."
- Totals (derived from catalog runtimes): 0 titles on the list, 0 cards displayed, 0 not yet seen; list runtime 0 min (0.0 h), remaining 0 min (0.0 h)
- Summary line: (none)
- Warning: (none)
- Notice in list: "The Incredible Hulk works on its own. You can go straight in."

No titles displayed.

- Target card: "★ / The Incredible Hulk / 2008 / Movie / Your goal / Bruce Banner on the run from General Ross. / Watch: Disney+ · other options"

### MW-53: Moon Knight

- Category: A: MCU movie and series prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "0 titles to watch first" · Progress: "Watched 0 of 0" (bar 0%) · Time left shown: "Nothing left. You are ready."
- Totals (derived from catalog runtimes): 0 titles on the list, 0 cards displayed, 0 not yet seen; list runtime 0 min (0.0 h), remaining 0 min (0.0 h)
- Summary line: (none)
- Warning: (none)
- Notice in list: "Moon Knight works on its own. You can go straight in."

No titles displayed.

- Target card: "★ / Moon Knight / 2022 / Series / Your goal / Steven Grant and Marc Spector share a body and a god. Standalone. / Watch: Disney+ · other options"

### MW-54: Werewolf by Night

- Category: A: MCU movie and series prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "0 titles to watch first" · Progress: "Watched 0 of 0" (bar 0%) · Time left shown: "Nothing left. You are ready."
- Totals (derived from catalog runtimes): 0 titles on the list, 0 cards displayed, 0 not yet seen; list runtime 0 min (0.0 h), remaining 0 min (0.0 h)
- Summary line: (none)
- Warning: (none)
- Notice in list: "Werewolf by Night works on its own. You can go straight in."

No titles displayed.

- Target card: "★ / Werewolf by Night / 2022 / Special / Your goal / Monster hunters compete for a powerful relic. A black and white horror special. / Watch: Disney+ · other options"

### MW-55: Secret Invasion

- Category: A: MCU movie and series prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "2 titles to watch first" · Progress: "Watched 0 of 2" (bar 0%) · Time left shown: "About 4.2 hours"
- Totals (derived from catalog runtimes): 2 titles on the list, 2 cards displayed, 2 not yet seen; list runtime 252 min (4.2 h), remaining 252 min (4.2 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Secret Invasion, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (4 titles)"
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Captain Marvel | 2019-03-08 | Movie | Main timeline | Essential | Story link | 123 min | 123 | no |
| 2 | Spider-Man: Far From Home | 2019-07-02 | Movie | Main timeline | Essential | Recent arc | 129 min | 129 | no |

- **1. Captain Marvel**
  - Reason: "Fury and the Skrulls first meet here."
  - Description: "Carol Danvers in the 1990s, with a young Nick Fury and the shape-shifting Skrulls."
  - Watch line: "Watch: Disney+ · other options"
- **2. Spider-Man: Far From Home**
  - Reason: "Its end scene sets this show up."
  - Description: "Peter's school trip to Europe runs into Mysterio."
  - Watch line: "Watch: Disney+ · other options"

- Target card: "★ / Secret Invasion / 2023 / Series / Your goal / Nick Fury uncovers Skrulls hidden on Earth. / Watch: Disney+ · other options"

### MW-56: Echo

- Category: A: MCU movie and series prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "1 title to watch first" · Progress: "Watched 0 of 1" (bar 0%) · Time left shown: "About 4.5 hours"
- Totals (derived from catalog runtimes): 1 titles on the list, 1 cards displayed, 1 not yet seen; list runtime 270 min (4.5 h), remaining 270 min (4.5 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Echo, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (4 titles)"
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Hawkeye | 2021-11-24 | Series | Main timeline | Essential | Story link | 6 episodes | 270 | no |

- **1. Hawkeye**
  - Reason: "Maya Lopez is introduced in Hawkeye."
  - Description: "Clint Barton and Kate Bishop spend Christmas in New York."
  - Watch line: "Watch: Disney+ · other options"
  - Key episode data in catalog: no

- Target card: "★ / Echo / 2024 / Series / Your goal / Maya Lopez returns home to Oklahoma. / Watch: Disney+ · other options"

### MW-57: Ironheart

- Category: A: MCU movie and series prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "1 title to watch first" · Progress: "Watched 0 of 1" (bar 0%) · Time left shown: "About 2.7 hours"
- Totals (derived from catalog runtimes): 1 titles on the list, 1 cards displayed, 1 not yet seen; list runtime 161 min (2.7 h), remaining 161 min (2.7 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Ironheart, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (2 titles)"
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Black Panther: Wakanda Forever | 2022-11-11 | Movie | Main timeline | Essential | Story link | 161 min | 161 | no |

- **1. Black Panther: Wakanda Forever**
  - Reason: "Riri Williams is introduced here."
  - Description: "Wakanda faces a new world power, Namor and Talokan."
  - Watch line: "Watch: Disney+ · other options"

- Target card: "★ / Ironheart / 2025 / Series / Your goal / Riri Williams builds her own armor in Chicago. / Watch: Disney+ · other options"

### MW-58: Thunderbolts*

- Category: A: MCU movie and series prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "2 titles to watch first" · Progress: "Watched 0 of 2" (bar 0%) · Time left shown: "About 6.7 hours"
- Totals (derived from catalog runtimes): 2 titles on the list, 2 cards displayed, 2 not yet seen; list runtime 404 min (6.7 h), remaining 404 min (6.7 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Thunderbolts*, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (8 titles)"
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Falcon and the Winter Soldier | 2021-03-19 | Series | Main timeline | Essential | Lead character | 6 episodes | 270 | no |
| 2 | Black Widow | 2021-07-09 | Movie | Main timeline | Essential | Story link | 134 min | 134 | no |

- **1. The Falcon and the Winter Soldier**
  - Reason: "Bucky and John Walker's stories continue."
  - Description: "Sam and Bucky wrestle with who should carry Captain America's shield."
  - Watch line: "Watch: Disney+ · other options"
  - Key episode data in catalog: no
- **2. Black Widow**
  - Reason: "Yelena, Red Guardian and Valentina come from here."
  - Description: "Natasha, on the run, reunites with her old "family", Yelena and Red Guardian."
  - Watch line: "Watch: Disney+ · other options"

- Target card: "★ / Thunderbolts* / 2025 / Movie / Your goal / Yelena, Bucky and a crew of antiheroes are forced to work together. / Watch: Disney+ · other options"

### MW-59: Spider-Man 3

- Category: B: Sony and Fox franchise prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "2 titles to watch first" · Progress: "Watched 0 of 2" (bar 0%) · Time left shown: "About 4.1 hours"
- Totals (derived from catalog runtimes): 2 titles on the list, 2 cards displayed, 2 not yet seen; list runtime 248 min (4.1 h), remaining 248 min (4.1 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Spider-Man 3, without extra viewing. In release order. Each card says why."
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Spider-Man | 2002-05-03 | Movie | Other universe | Essential | Lead character | 121 min | 121 | no |
| 2 | Spider-Man 2 | 2004-06-30 | Movie | Other universe | Essential | Story link | 127 min | 127 | no |

- **1. Spider-Man**
  - Reason: "Peter Parker's own story so far."
  - Description: "Tobey Maguire's Peter Parker against the Green Goblin."
  - Connection: "Also leads into Spider-Man 2"
  - Watch line: "Watch: Disney+ · other options"
- **2. Spider-Man 2**
  - Reason: "Peter's story continues."
  - Description: "Tobey's Peter faces Doctor Octopus."
  - Watch line: "Watch: Disney+ · other options"

- Target card: "★ / Spider-Man 3 / 2007 / Movie / Sony / Your goal / Tobey's Peter faces Sandman, Venom and his own dark side. / Watch: Disney+ · other options"

### MW-60: Venom: Let There Be Carnage

- Category: B: Sony and Fox franchise prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "1 title to watch first" · Progress: "Watched 0 of 1" (bar 0%) · Time left shown: "About 1.9 hours"
- Totals (derived from catalog runtimes): 1 titles on the list, 1 cards displayed, 1 not yet seen; list runtime 112 min (1.9 h), remaining 112 min (1.9 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Venom: Let There Be Carnage, without extra viewing. In release order. Each card says why."
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Venom | 2018-10-05 | Movie | Other universe | Essential | Story link | 112 min | 112 | no |

- **1. Venom**
  - Reason: "Eddie and Venom's story continues."
  - Description: "Eddie Brock bonds with an alien symbiote."
  - Watch line: "Watch: Varies by service · other options"

- Target card: "★ / Venom: Let There Be Carnage / 2021 / Movie / Sony / Your goal / Eddie and Venom face Carnage. Its end scene leads into No Way Home. / Watch: Varies by service · other options"

### MW-61: Venom: The Last Dance

- Category: B: Sony and Fox franchise prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "2 titles to watch first" · Progress: "Watched 0 of 2" (bar 0%) · Time left shown: "About 3.5 hours"
- Totals (derived from catalog runtimes): 2 titles on the list, 2 cards displayed, 2 not yet seen; list runtime 209 min (3.5 h), remaining 209 min (3.5 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Venom: The Last Dance, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (3 titles)"
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Venom | 2018-10-05 | Movie | Other universe | Essential | Lead character | 112 min | 112 | no |
| 2 | Venom: Let There Be Carnage | 2021-10-01 | Movie | Other universe | Essential | Story link | 97 min | 97 | no |

- **1. Venom**
  - Reason: "Eddie Brock's own story so far."
  - Description: "Eddie Brock bonds with an alien symbiote."
  - Connection: "Also leads into Venom: Let There Be Carnage"
  - Watch line: "Watch: Varies by service · other options"
- **2. Venom: Let There Be Carnage**
  - Reason: "Picks up right after this one."
  - Description: "Eddie and Venom face Carnage. Its end scene leads into No Way Home."
  - Watch line: "Watch: Varies by service · other options"

- Target card: "★ / Venom: The Last Dance / 2024 / Movie / Sony / Your goal / Eddie and Venom on the run after their brief trip to the MCU. / Watch: Varies by service · other options"

### MW-62: X2: X-Men United

- Category: B: Sony and Fox franchise prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "1 title to watch first" · Progress: "Watched 0 of 1" (bar 0%) · Time left shown: "About 1.7 hours"
- Totals (derived from catalog runtimes): 1 titles on the list, 1 cards displayed, 1 not yet seen; list runtime 104 min (1.7 h), remaining 104 min (1.7 h)
- Summary line: "Essentials. The story, the characters and what is at stake for X2: X-Men United, without extra viewing. In release order. Each card says why."
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | X-Men | 2000-07-14 | Movie | Other universe | Essential | Story link | 104 min | 104 | no |

- **1. X-Men**
  - Reason: "The team's story continues."
  - Description: "Professor X, Magneto, Wolverine and the first X-Men team."
  - Watch line: "Watch: Disney+ · other options"

- Target card: "★ / X2: X-Men United / 2003 / Movie / 20th Century Fox / Your goal / The X-Men and Magneto face a common enemy. Nightcrawler joins. / Watch: Disney+ · other options"

### MW-63: X-Men: The Last Stand

- Category: B: Sony and Fox franchise prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "2 titles to watch first" · Progress: "Watched 0 of 2" (bar 0%) · Time left shown: "About 4 hours"
- Totals (derived from catalog runtimes): 2 titles on the list, 2 cards displayed, 2 not yet seen; list runtime 238 min (4.0 h), remaining 238 min (4.0 h)
- Summary line: "Essentials. The story, the characters and what is at stake for X-Men: The Last Stand, without extra viewing. In release order. Each card says why."
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | X-Men | 2000-07-14 | Movie | Other universe | Essential | Lead character | 104 min | 104 | no |
| 2 | X2: X-Men United | 2003-05-02 | Movie | Other universe | Essential | Story link | 134 min | 134 | no |

- **1. X-Men**
  - Reason: "An earlier The X-Men story."
  - Description: "Professor X, Magneto, Wolverine and the first X-Men team."
  - Connection: "Also leads into X2: X-Men United"
  - Watch line: "Watch: Disney+ · other options"
- **2. X2: X-Men United**
  - Reason: "The team's story continues."
  - Description: "The X-Men and Magneto face a common enemy. Nightcrawler joins."
  - Watch line: "Watch: Disney+ · other options"

- Target card: "★ / X-Men: The Last Stand / 2006 / Movie / 20th Century Fox / Your goal / A cure for mutants divides the X-Men. Beast joins the team. / Watch: Disney+ · other options"

### MW-64: X-Men: Apocalypse

- Category: B: Sony and Fox franchise prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "5 titles to watch first" · Progress: "Watched 0 of 5" (bar 0%) · Time left shown: "About 10 hours"
- Totals (derived from catalog runtimes): 5 titles on the list, 5 cards displayed, 5 not yet seen; list runtime 606 min (10.1 h), remaining 606 min (10.1 h)
- Summary line: "Essentials. The story, the characters and what is at stake for X-Men: Apocalypse, without extra viewing. In release order. Each card says why."
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | X-Men | 2000-07-14 | Movie | Other universe | Essential | Lead character | 104 min | 104 | no |
| 2 | X2: X-Men United | 2003-05-02 | Movie | Other universe | Essential | Lead character | 134 min | 134 | no |
| 3 | X-Men: The Last Stand | 2006-05-26 | Movie | Other universe | Essential | Lead character | 104 min | 104 | no |
| 4 | X-Men: First Class | 2011-06-03 | Movie | Other universe | Essential | Lead character | 132 min | 132 | no |
| 5 | X-Men: Days of Future Past | 2014-05-23 | Movie | Other universe | Essential | Story link | 132 min | 132 | no |

- **1. X-Men**
  - Reason: "An earlier The X-Men story."
  - Description: "Professor X, Magneto, Wolverine and the first X-Men team."
  - Connection: "Also leads into X2: X-Men United"
  - Watch line: "Watch: Disney+ · other options"
- **2. X2: X-Men United**
  - Reason: "An earlier The X-Men story."
  - Description: "The X-Men and Magneto face a common enemy. Nightcrawler joins."
  - Connection: "Also leads into X-Men: The Last Stand"
  - Watch line: "Watch: Disney+ · other options"
- **3. X-Men: The Last Stand**
  - Reason: "An earlier The X-Men story."
  - Description: "A cure for mutants divides the X-Men. Beast joins the team."
  - Connection: "Also leads into X-Men: Days of Future Past"
  - Watch line: "Watch: Disney+ · other options"
- **4. X-Men: First Class**
  - Reason: "An earlier The X-Men story."
  - Description: "Young Charles and Erik in the 1960s."
  - Connection: "Also leads into X-Men: Days of Future Past"
  - Watch line: "Watch: Disney+ · other options"
- **5. X-Men: Days of Future Past**
  - Reason: "Picks up from the new timeline set here."
  - Description: "The original and young casts join forces to change history."
  - Watch line: "Watch: Disney+ · other options"

- Target card: "★ / X-Men: Apocalypse / 2016 / Movie / 20th Century Fox / Your goal / The young X-Men face the first mutant. / Watch: Disney+ · other options"

### MW-65: Dark Phoenix

- Category: B: Sony and Fox franchise prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "6 titles to watch first" · Progress: "Watched 0 of 6" (bar 0%) · Time left shown: "About 13 hours"
- Totals (derived from catalog runtimes): 6 titles on the list, 6 cards displayed, 6 not yet seen; list runtime 750 min (12.5 h), remaining 750 min (12.5 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Dark Phoenix, without extra viewing. In release order. Each card says why."
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | X-Men | 2000-07-14 | Movie | Other universe | Essential | Lead character | 104 min | 104 | no |
| 2 | X2: X-Men United | 2003-05-02 | Movie | Other universe | Essential | Lead character | 134 min | 134 | no |
| 3 | X-Men: The Last Stand | 2006-05-26 | Movie | Other universe | Essential | Lead character | 104 min | 104 | no |
| 4 | X-Men: First Class | 2011-06-03 | Movie | Other universe | Essential | Lead character | 132 min | 132 | no |
| 5 | X-Men: Days of Future Past | 2014-05-23 | Movie | Other universe | Essential | Lead character | 132 min | 132 | no |
| 6 | X-Men: Apocalypse | 2016-05-27 | Movie | Other universe | Essential | Story link | 144 min | 144 | no |

- **1. X-Men**
  - Reason: "An earlier The X-Men story."
  - Description: "Professor X, Magneto, Wolverine and the first X-Men team."
  - Connection: "Also leads into X2: X-Men United"
  - Watch line: "Watch: Disney+ · other options"
- **2. X2: X-Men United**
  - Reason: "An earlier The X-Men story."
  - Description: "The X-Men and Magneto face a common enemy. Nightcrawler joins."
  - Connection: "Also leads into X-Men: The Last Stand"
  - Watch line: "Watch: Disney+ · other options"
- **3. X-Men: The Last Stand**
  - Reason: "An earlier The X-Men story."
  - Description: "A cure for mutants divides the X-Men. Beast joins the team."
  - Connection: "Also leads into X-Men: Days of Future Past"
  - Watch line: "Watch: Disney+ · other options"
- **4. X-Men: First Class**
  - Reason: "An earlier The X-Men story."
  - Description: "Young Charles and Erik in the 1960s."
  - Connection: "Also leads into X-Men: Days of Future Past"
  - Watch line: "Watch: Disney+ · other options"
- **5. X-Men: Days of Future Past**
  - Reason: "An earlier The X-Men story."
  - Description: "The original and young casts join forces to change history."
  - Connection: "Also leads into X-Men: Apocalypse"
  - Watch line: "Watch: Disney+ · other options"
- **6. X-Men: Apocalypse**
  - Reason: "The young X-Men's story continues."
  - Description: "The young X-Men face the first mutant."
  - Watch line: "Watch: Disney+ · other options"

- Target card: "★ / Dark Phoenix / 2019 / Movie / 20th Century Fox / Your goal / Jean Grey gains a cosmic power she cannot control. / Watch: Disney+ · other options"

### MW-66: The Wolverine

- Category: B: Sony and Fox franchise prerequisites
- Status: **Successfully executed**
- Actions: record "result"
- Observed errors: none · Unsupported: none

**State: result**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "2 titles to watch first" · Progress: "Watched 0 of 2" (bar 0%) · Time left shown: "About 3.5 hours"
- Totals (derived from catalog runtimes): 2 titles on the list, 2 cards displayed, 2 not yet seen; list runtime 211 min (3.5 h), remaining 211 min (3.5 h)
- Summary line: "Essentials. The story, the characters and what is at stake for The Wolverine, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (3 titles)"
- Warning: (none)

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | X-Men: The Last Stand | 2006-05-26 | Movie | Other universe | Essential | Story link | 104 min | 104 | no |
| 2 | X-Men Origins: Wolverine | 2009-05-01 | Movie | Other universe | Essential | Lead character | 107 min | 107 | no |

- **1. X-Men: The Last Stand**
  - Reason: "Logan's state of mind comes from here."
  - Description: "A cure for mutants divides the X-Men. Beast joins the team."
  - Watch line: "Watch: Disney+ · other options"
- **2. X-Men Origins: Wolverine**
  - Reason: "Wolverine's own story so far."
  - Description: "Logan's past, and Ryan Reynolds' first try at Deadpool."
  - Watch line: "Watch: Disney+ · other options"

- Target card: "★ / The Wolverine / 2013 / Movie / 20th Century Fox / Your goal / Logan in Japan, haunted by his past. / Watch: Disney+ · other options"

### MW-67: Guardians of the Galaxy Vol. 3

- Category: C: Recommendation modes and filtering
- Status: **Successfully executed**
- Actions: level=crash → record "crash course" → level=ess → record "essentials" → level=full → record "full context"
- Observed errors: none · Unsupported: none

**State: crash course**

- Settings: level crash, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "1 title to watch first" · Progress: "Watched 0 of 1" (bar 0%) · Time left shown: "About 2.3 hours"
- Totals (derived from catalog runtimes): 1 titles on the list, 1 cards displayed, 1 not yet seen; list runtime 136 min (2.3 h), remaining 136 min (2.3 h)
- Summary line: "Crash course. The fewest titles you need to follow Guardians of the Galaxy Vol. 3, in release order."
- Newcomer line: "New to Marvel? See full context (10 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-67-1-crash-course.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Guardians of the Galaxy Vol. 2 | 2017-05-05 | Movie | Main timeline | Essential | Story link | 136 min | 136 | no |

- **1. Guardians of the Galaxy Vol. 2**
  - Reason: "Picks up the Guardians' story."
  - Description: "Quill meets his father. Gamora and Nebula face their past."
  - Watch line: "Watch: Disney+ · other options"

**State: essentials**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "5 titles to watch first" · Progress: "Watched 0 of 5" (bar 0%) · Time left shown: "About 11 hours"
- Totals (derived from catalog runtimes): 5 titles on the list, 5 cards displayed, 5 not yet seen; list runtime 631 min (10.5 h), remaining 631 min (10.5 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Guardians of the Galaxy Vol. 3, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (10 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-67-2-essentials.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Guardians of the Galaxy | 2014-08-01 | Movie | Main timeline | Essential | Lead character | 121 min | 121 | no |
| 2 | Guardians of the Galaxy Vol. 2 | 2017-05-05 | Movie | Main timeline | Essential | Story link | 136 min | 136 | no |
| 3 | Avengers: Infinity War | 2018-04-27 | Movie | Main timeline | Essential | Lead character | 149 min | 149 | no |
| 4 | Avengers: Endgame | 2019-04-26 | Movie | Main timeline | Essential | Story link | 181 min | 181 | no |
| 5 | The Guardians of the Galaxy Holiday Special | 2022-11-25 | Special | Main timeline | Essential | Lead character | 44 min | 44 | no |

- **1. Guardians of the Galaxy**
  - Reason: "An earlier The Guardians story."
  - Description: "Peter Quill and a band of outlaws protect an Infinity Stone. Meet Gamora and Nebula."
  - Connection: "Also leads into Guardians of the Galaxy Vol. 2, Avengers: Endgame, Avengers: Infinity War"
  - Watch line: "Watch: Disney+ · other options"
- **2. Guardians of the Galaxy Vol. 2**
  - Reason: "Picks up the Guardians' story."
  - Description: "Quill meets his father. Gamora and Nebula face their past."
  - Connection: "Also leads into Avengers: Endgame, Avengers: Infinity War, The Guardians of the Galaxy Holiday Special"
  - Watch line: "Watch: Disney+ · other options"
- **3. Avengers: Infinity War**
  - Reason: "Gamora's story here matters."
  - Description: "Thanos comes for every Infinity Stone."
  - Connection: "Also leads into Avengers: Endgame"
  - Watch line: "Watch: Disney+ · other options"
- **4. Avengers: Endgame**
  - Reason: "Where the team stands after Endgame."
  - Description: "The Avengers' final stand against Thanos. The end of the Infinity Saga."
  - Connection: "Also leads into The Guardians of the Galaxy Holiday Special"
  - Watch line: "Watch: Disney+ · other options"
- **5. The Guardians of the Galaxy Holiday Special**
  - Reason: "Set shortly after, with a few callbacks."
  - Description: "Mantis and Drax try to give Quill the perfect Christmas."
  - Watch line: "Watch: Disney+ · other options"

**State: full context**

- Settings: level full, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "10 titles to watch first" · Progress: "Watched 0 of 10" (bar 0%) · Time left shown: "About 21 hours"
- Totals (derived from catalog runtimes): 10 titles on the list, 10 cards displayed, 10 not yet seen; list runtime 1264 min (21.1 h), remaining 1264 min (21.1 h)
- Summary line: "Full context. 5 essential and 5 for wider history, crossovers and references. In release order."
- Warning: (none)
- Screenshot: `screenshots/MW-67-3-full-context.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Guardians of the Galaxy | 2014-08-01 | Movie | Main timeline | Essential | Lead character | 121 min | 121 | no |
| 2 | Captain America: Civil War | 2016-05-06 | Movie | Main timeline | Context | Sets up an essential | 147 min | 147 | no |
| 3 | Doctor Strange | 2016-11-04 | Movie | Main timeline | Context | Sets up an essential | 115 min | 115 | no |
| 4 | Guardians of the Galaxy Vol. 2 | 2017-05-05 | Movie | Main timeline | Essential | Story link | 136 min | 136 | no |
| 5 | Thor: Ragnarok | 2017-11-03 | Movie | Main timeline | Context | Sets up an essential | 130 min | 130 | no |
| 6 | Avengers: Infinity War | 2018-04-27 | Movie | Main timeline | Essential | Lead character | 149 min | 149 | no |
| 7 | Ant-Man and the Wasp | 2018-07-06 | Movie | Main timeline | Context | Sets up an essential | 118 min | 118 | no |
| 8 | Captain Marvel | 2019-03-08 | Movie | Main timeline | Context | Sets up an essential | 123 min | 123 | no |
| 9 | Avengers: Endgame | 2019-04-26 | Movie | Main timeline | Essential | Story link | 181 min | 181 | no |
| 10 | The Guardians of the Galaxy Holiday Special | 2022-11-25 | Special | Main timeline | Essential | Lead character | 44 min | 44 | no |

- **1. Guardians of the Galaxy**
  - Reason: "An earlier The Guardians story."
  - Description: "Peter Quill and a band of outlaws protect an Infinity Stone. Meet Gamora and Nebula."
  - Connection: "Also leads into Guardians of the Galaxy Vol. 2, Avengers: Endgame, Avengers: Infinity War"
  - Watch line: "Watch: Disney+ · other options"
- **2. Captain America: Civil War**
  - Reason: "Sets up Avengers: Infinity War."
  - Description: "The Avengers split over government control. Black Panther and Spider-Man debut."
  - Connection: "Also leads into Avengers: Infinity War, Ant-Man and the Wasp"
  - Watch line: "Watch: Disney+ · other options"
- **3. Doctor Strange**
  - Reason: "Sets up Avengers: Infinity War."
  - Description: "A surgeon learns magic. Introduces the Time Stone and the multiverse."
  - Connection: "Also leads into Avengers: Infinity War, Thor: Ragnarok"
  - Watch line: "Watch: Disney+ · other options"
- **4. Guardians of the Galaxy Vol. 2**
  - Reason: "Picks up the Guardians' story."
  - Description: "Quill meets his father. Gamora and Nebula face their past."
  - Connection: "Also leads into Avengers: Endgame, Avengers: Infinity War, The Guardians of the Galaxy Holiday Special"
  - Watch line: "Watch: Disney+ · other options"
- **5. Thor: Ragnarok**
  - Reason: "Sets up Avengers: Infinity War."
  - Description: "Thor and Hulk fight their way off a junk planet to save Asgard."
  - Connection: "Also leads into Avengers: Infinity War"
  - Watch line: "Watch: Disney+ · other options"
- **6. Avengers: Infinity War**
  - Reason: "Gamora's story here matters."
  - Description: "Thanos comes for every Infinity Stone."
  - Connection: "Also leads into Avengers: Endgame"
  - Watch line: "Watch: Disney+ · other options"
- **7. Ant-Man and the Wasp**
  - Reason: "Sets up Avengers: Endgame."
  - Description: "Scott and Hope search the Quantum Realm for Janet. Meet Ghost."
  - Connection: "Also leads into Avengers: Endgame"
  - Watch line: "Watch: Disney+ · other options"
- **8. Captain Marvel**
  - Reason: "Sets up Avengers: Endgame."
  - Description: "Carol Danvers in the 1990s, with a young Nick Fury and the shape-shifting Skrulls."
  - Connection: "Also leads into Avengers: Endgame"
  - Watch line: "Watch: Disney+ · other options"
- **9. Avengers: Endgame**
  - Reason: "Where the team stands after Endgame."
  - Description: "The Avengers' final stand against Thanos. The end of the Infinity Saga."
  - Connection: "Also leads into The Guardians of the Galaxy Holiday Special"
  - Watch line: "Watch: Disney+ · other options"
- **10. The Guardians of the Galaxy Holiday Special**
  - Reason: "Set shortly after, with a few callbacks."
  - Description: "Mantis and Drax try to give Quill the perfect Christmas."
  - Watch line: "Watch: Disney+ · other options"

**Derived comparison**

- Derived, Crash course → Essentials: added Guardians of the Galaxy, Avengers: Infinity War, Avengers: Endgame, The Guardians of the Galaxy Holiday Special; removed none; displayed count 1 → 5; list runtime 136 → 631 min.
- Derived, Essentials → Full context: added Captain America: Civil War, Doctor Strange, Thor: Ragnarok, Ant-Man and the Wasp, Captain Marvel; removed none; displayed count 5 → 10; list runtime 631 → 1264 min.
- Derived, Crash course → Full context: added Guardians of the Galaxy, Captain America: Civil War, Doctor Strange, Thor: Ragnarok, Avengers: Infinity War, Ant-Man and the Wasp, Captain Marvel, Avengers: Endgame, The Guardians of the Galaxy Holiday Special; removed none; displayed count 1 → 10; list runtime 136 → 1264 min.

### MW-68: Spider-Man: No Way Home

- Category: C: Recommendation modes and filtering
- Status: **Successfully executed**
- Actions: record "full context"
- Observed errors: none · Unsupported: none

**State: full context**

- Settings: level full, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "11 titles to watch first" · Progress: "Watched 0 of 11" (bar 0%) · Time left shown: "About 24 hours"
- Totals (derived from catalog runtimes): 11 titles on the list, 11 cards displayed, 11 not yet seen; list runtime 1467 min (24.4 h), remaining 1467 min (24.4 h)
- Summary line: "Full context. 5 essential and 6 for wider history, crossovers and references. In release order."
- Warning: (none)
- Screenshot: `screenshots/MW-68-1-full-context.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Spider-Man | 2002-05-03 | Movie | Other universe | Essential | Story link | 121 min | 121 | no |
| 2 | Spider-Man 2 | 2004-06-30 | Movie | Other universe | Essential | Story link | 127 min | 127 | no |
| 3 | Spider-Man 3 | 2007-05-04 | Movie | Other universe | Context | Extra context | 139 min | 139 | no |
| 4 | The Amazing Spider-Man | 2012-07-03 | Movie | Other universe | Context | Extra context | 136 min | 136 | no |
| 5 | The Amazing Spider-Man 2 | 2014-05-02 | Movie | Other universe | Essential | Story link | 142 min | 142 | no |
| 6 | Captain America: Civil War | 2016-05-06 | Movie | Main timeline | Context | Sets up an essential | 147 min | 147 | no |
| 7 | Doctor Strange | 2016-11-04 | Movie | Main timeline | Context | Extra context | 115 min | 115 | no |
| 8 | Spider-Man: Homecoming | 2017-07-07 | Movie | Main timeline | Essential | Lead character | 133 min | 133 | no |
| 9 | Avengers: Endgame | 2019-04-26 | Movie | Main timeline | Context | Sets up an essential | 181 min | 181 | no |
| 10 | Spider-Man: Far From Home | 2019-07-02 | Movie | Main timeline | Essential | Story link | 129 min | 129 | no |
| 11 | Venom: Let There Be Carnage | 2021-10-01 | Movie | Other universe | Context | Extra context | 97 min | 97 | no |

- **1. Spider-Man**
  - Reason: "Tobey Maguire's Spider-Man and his villains matter here."
  - Description: "Tobey Maguire's Peter Parker against the Green Goblin."
  - Connection: "Also leads into Spider-Man 2"
  - Watch line: "Watch: Disney+ · other options"
- **2. Spider-Man 2**
  - Reason: "Doctor Octopus returns."
  - Description: "Tobey's Peter faces Doctor Octopus."
  - Connection: "Also leads into Spider-Man 3"
  - Watch line: "Watch: Disney+ · other options"
- **3. Spider-Man 3**
  - Reason: "Sandman returns, along with a bit of Tobey's past."
  - Description: "Tobey's Peter faces Sandman, Venom and his own dark side."
  - Watch line: "Watch: Disney+ · other options"
- **4. The Amazing Spider-Man**
  - Reason: "Andrew Garfield's Spider-Man and the Lizard."
  - Description: "Andrew Garfield's Peter Parker, Gwen Stacy and the Lizard."
  - Connection: "Also leads into The Amazing Spider-Man 2"
  - Watch line: "Watch: Disney+ · other options"
- **5. The Amazing Spider-Man 2**
  - Reason: "Andrew Garfield's Spider-Man and Electro matter here."
  - Description: "Andrew's Peter and Gwen face Electro."
  - Watch line: "Watch: Disney+ · other options"
- **6. Captain America: Civil War**
  - Reason: "Sets up Spider-Man: Homecoming."
  - Description: "The Avengers split over government control. Black Panther and Spider-Man debut."
  - Connection: "Also leads into Spider-Man: Homecoming"
  - Watch line: "Watch: Disney+ · other options"
- **7. Doctor Strange**
  - Reason: "Doctor Strange and his magic."
  - Description: "A surgeon learns magic. Introduces the Time Stone and the multiverse."
  - Watch line: "Watch: Disney+ · other options"
- **8. Spider-Man: Homecoming**
  - Reason: "Peter Parker's own story so far."
  - Description: "Peter Parker juggles high school, Tony's mentoring and the Vulture."
  - Connection: "Also leads into Spider-Man: Far From Home, Avengers: Endgame"
  - Watch line: "Watch: Disney+ or Netflix · other options"
- **9. Avengers: Endgame**
  - Reason: "Sets up Spider-Man: Far From Home."
  - Description: "The Avengers' final stand against Thanos. The end of the Infinity Saga."
  - Connection: "Also leads into Spider-Man: Far From Home"
  - Watch line: "Watch: Disney+ · other options"
- **10. Spider-Man: Far From Home**
  - Reason: "Starts right where this one ends."
  - Description: "Peter's school trip to Europe runs into Mysterio."
  - Watch line: "Watch: Disney+ · other options"
- **11. Venom: Let There Be Carnage**
  - Reason: "Its end scene ties into this."
  - Description: "Eddie and Venom face Carnage. Its end scene leads into No Way Home."
  - Watch line: "Watch: Varies by service · other options"

- Target card: "★ / Spider-Man: No Way Home / 2021 / Movie / Your goal / With his identity exposed, Peter asks Doctor Strange for help, and other universes spill in. / Watch: Disney+ · other options"

### MW-69: The Avengers

- Category: C: Recommendation modes and filtering
- Status: **Successfully executed**
- Actions: order=rel → record "full context, release order" → order=story → record "full context, story timeline"
- Observed errors: none · Unsupported: none

**State: full context, release order**

- Settings: level full, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "5 titles to watch first" · Progress: "Watched 0 of 5" (bar 0%) · Time left shown: "About 10 hours"
- Totals (derived from catalog runtimes): 5 titles on the list, 5 cards displayed, 5 not yet seen; list runtime 601 min (10.0 h), remaining 601 min (10.0 h)
- Summary line: "Full context. 5 essential and 0 for wider history, crossovers and references. In release order."
- Warning: (none)
- Screenshot: `screenshots/MW-69-1-full-context-release-order.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Iron Man | 2008-05-02 | Movie | Main timeline | Essential | Story link | 126 min | 126 | no |
| 2 | The Incredible Hulk | 2008-06-13 | Movie | Main timeline | Essential | Lead character | 112 min | 112 | no |
| 3 | Iron Man 2 | 2010-05-07 | Movie | Main timeline | Essential | Lead character | 124 min | 124 | no |
| 4 | Thor | 2011-05-06 | Movie | Main timeline | Essential | Story link | 115 min | 115 | no |
| 5 | Captain America: The First Avenger | 2011-07-22 | Movie | Main timeline | Essential | Story link | 124 min | 124 | no |

- **1. Iron Man**
  - Reason: "Tony Stark, Nick Fury and S.H.I.E.L.D. all start here."
  - Description: "Tony Stark builds a suit of armor and becomes Iron Man."
  - Connection: "Also leads into Iron Man 2"
  - Watch line: "Watch: Disney+ · other options"
- **2. The Incredible Hulk**
  - Reason: "Bruce Banner's story before he joins the team."
  - Description: "Bruce Banner on the run from General Ross."
  - Watch line: "Watch: Disney+ · other options"
- **3. Iron Man 2**
  - Reason: "Black Widow's first appearance, and more of Fury."
  - Description: "Tony under pressure. Introduces Black Widow and War Machine."
  - Watch line: "Watch: Disney+ · other options"
- **4. Thor**
  - Reason: "Introduces Thor and Loki, the villain of this film."
  - Description: "Thor is banished to Earth. Meet Loki, Odin and Asgard."
  - Watch line: "Watch: Disney+ · other options"
- **5. Captain America: The First Avenger**
  - Reason: "Steve's origin, and where the Tesseract comes from."
  - Description: "Steve Rogers becomes the first Avenger in World War II. Meet Bucky, Peggy Carter and Hydra."
  - Watch line: "Watch: Disney+ · other options"

**State: full context, story timeline**

- Settings: level full, order story, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "5 titles to watch first" · Progress: "Watched 0 of 5" (bar 0%) · Time left shown: "About 10 hours"
- Totals (derived from catalog runtimes): 5 titles on the list, 5 cards displayed, 5 not yet seen; list runtime 601 min (10.0 h), remaining 601 min (10.0 h)
- Summary line: "Full context. 5 essential and 0 for wider history, crossovers and references. In story timeline order."
- Warning: (none)
- Screenshot: `screenshots/MW-69-2-full-context-story-timeline.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Captain America: The First Avenger | 2011-07-22 | Movie | Main timeline | Essential | Story link | 124 min | 124 | no |
| 2 | Iron Man | 2008-05-02 | Movie | Main timeline | Essential | Story link | 126 min | 126 | no |
| 3 | Iron Man 2 | 2010-05-07 | Movie | Main timeline | Essential | Lead character | 124 min | 124 | no |
| 4 | The Incredible Hulk | 2008-06-13 | Movie | Main timeline | Essential | Lead character | 112 min | 112 | no |
| 5 | Thor | 2011-05-06 | Movie | Main timeline | Essential | Story link | 115 min | 115 | no |

- **1. Captain America: The First Avenger**
  - Reason: "Steve's origin, and where the Tesseract comes from."
  - Description: "Steve Rogers becomes the first Avenger in World War II. Meet Bucky, Peggy Carter and Hydra."
  - Watch line: "Watch: Disney+ · other options"
- **2. Iron Man**
  - Reason: "Tony Stark, Nick Fury and S.H.I.E.L.D. all start here."
  - Description: "Tony Stark builds a suit of armor and becomes Iron Man."
  - Connection: "Also leads into Iron Man 2"
  - Watch line: "Watch: Disney+ · other options"
- **3. Iron Man 2**
  - Reason: "Black Widow's first appearance, and more of Fury."
  - Description: "Tony under pressure. Introduces Black Widow and War Machine."
  - Watch line: "Watch: Disney+ · other options"
- **4. The Incredible Hulk**
  - Reason: "Bruce Banner's story before he joins the team."
  - Description: "Bruce Banner on the run from General Ross."
  - Watch line: "Watch: Disney+ · other options"
- **5. Thor**
  - Reason: "Introduces Thor and Loki, the villain of this film."
  - Description: "Thor is banished to Earth. Meet Loki, Odin and Asgard."
  - Watch line: "Watch: Disney+ · other options"

**Derived comparison**

- Same titles in both: yes. Count 5 vs 5. Runtime 601 vs 601 min.
- Release order sequence: Iron Man → The Incredible Hulk → Iron Man 2 → Thor → Captain America: The First Avenger
- Story timeline sequence: Captain America: The First Avenger → Iron Man → Iron Man 2 → The Incredible Hulk → Thor

### MW-70: Thunderbolts*

- Category: C: Recommendation modes and filtering
- Status: **Successfully executed**
- Actions: record "essentials, TV and specials on" → tv=false → record "essentials, TV and specials off"
- Observed errors: none · Unsupported: none

**State: essentials, TV and specials on**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "2 titles to watch first" · Progress: "Watched 0 of 2" (bar 0%) · Time left shown: "About 6.7 hours"
- Totals (derived from catalog runtimes): 2 titles on the list, 2 cards displayed, 2 not yet seen; list runtime 404 min (6.7 h), remaining 404 min (6.7 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Thunderbolts*, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (8 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-70-1-essentials-TV-and-specials-on.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Falcon and the Winter Soldier | 2021-03-19 | Series | Main timeline | Essential | Lead character | 6 episodes | 270 | no |
| 2 | Black Widow | 2021-07-09 | Movie | Main timeline | Essential | Story link | 134 min | 134 | no |

- **1. The Falcon and the Winter Soldier**
  - Reason: "Bucky and John Walker's stories continue."
  - Description: "Sam and Bucky wrestle with who should carry Captain America's shield."
  - Watch line: "Watch: Disney+ · other options"
  - Key episode data in catalog: no
- **2. Black Widow**
  - Reason: "Yelena, Red Guardian and Valentina come from here."
  - Description: "Natasha, on the run, reunites with her old "family", Yelena and Red Guardian."
  - Watch line: "Watch: Disney+ · other options"

**State: essentials, TV and specials off**

- Settings: level ess, order rel, TV and specials off, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "4 titles to watch first" · Progress: "Watched 0 of 4" (bar 0%) · Time left shown: "About 10 hours"
- Totals (derived from catalog runtimes): 4 titles on the list, 4 cards displayed, 4 not yet seen; list runtime 598 min (10.0 h), remaining 598 min (10.0 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Thunderbolts*, without extra viewing. In release order. Each card says why. Plus 3 background titles behind what your filters hide."
- Newcomer line: "New to Marvel? See full context (6 titles)"
- Warning: "Your filters hide 1 essential title: The Falcon and the Winter Soldier. Show everything"
- Screenshot: `screenshots/MW-70-2-essentials-TV-and-specials-off.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Captain America: The Winter Soldier | 2014-04-04 | Movie | Main timeline | Background |  | 136 min | 136 | no |
| 2 | Captain America: Civil War | 2016-05-06 | Movie | Main timeline | Background |  | 147 min | 147 | no |
| 3 | Avengers: Endgame | 2019-04-26 | Movie | Main timeline | Background |  | 181 min | 181 | no |
| 4 | Black Widow | 2021-07-09 | Movie | Main timeline | Essential | Story link | 134 min | 134 | no |

- **1. Captain America: The Winter Soldier**
  - Reason: (none)
  - Description: "Steve uncovers a conspiracy inside S.H.I.E.L.D. Sam Wilson joins him."
  - Connection: "Background for The Falcon and the Winter Soldier, Captain America: Civil War, Avengers: Endgame"
  - Watch line: "Watch: Disney+ · other options"
- **2. Captain America: Civil War**
  - Reason: (none)
  - Description: "The Avengers split over government control. Black Panther and Spider-Man debut."
  - Connection: "Background for Black Widow, The Falcon and the Winter Soldier"
  - Watch line: "Watch: Disney+ · other options"
- **3. Avengers: Endgame**
  - Reason: (none)
  - Description: "The Avengers' final stand against Thanos. The end of the Infinity Saga."
  - Connection: "Background for The Falcon and the Winter Soldier"
  - Watch line: "Watch: Disney+ · other options"
- **4. Black Widow**
  - Reason: "Yelena, Red Guardian and Valentina come from here."
  - Description: "Natasha, on the run, reunites with her old "family", Yelena and Red Guardian."
  - Watch line: "Watch: Disney+ · other options"

**Derived comparison**

- Derived, TV on → TV off: added Captain America: The Winter Soldier, Captain America: Civil War, Avengers: Endgame; removed The Falcon and the Winter Soldier; displayed count 2 → 4; list runtime 404 → 598 min.
- Card classifications with TV off: Captain America: The Winter Soldier (Background), Captain America: Civil War (Background), Avengers: Endgame (Background), Black Widow (Essential)

### MW-71: Avengers: Infinity War

- Category: D: Application functionality and data integrity
- Status: **Successfully executed**
- Actions: record "initial" → seenFirst n=2 movie (marked: The Avengers, Guardians of the Galaxy) → hide=true → record "after marking first two movies and hiding seen"
- Observed errors: none · Unsupported: none

**State: initial**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "9 titles to watch first" · Progress: "Watched 0 of 9" (bar 0%) · Time left shown: "About 20 hours"
- Totals (derived from catalog runtimes): 9 titles on the list, 9 cards displayed, 9 not yet seen; list runtime 1200 min (20.0 h), remaining 1200 min (20.0 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Avengers: Infinity War, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (14 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-71-1-initial.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Avengers | 2012-05-04 | Movie | Main timeline | Essential | Lead character | 143 min | 143 | no |
| 2 | Guardians of the Galaxy | 2014-08-01 | Movie | Main timeline | Essential | Story link | 121 min | 121 | no |
| 3 | Avengers: Age of Ultron | 2015-05-01 | Movie | Main timeline | Essential | Lead character | 141 min | 141 | no |
| 4 | Captain America: Civil War | 2016-05-06 | Movie | Main timeline | Essential | Story link | 147 min | 147 | no |
| 5 | Doctor Strange | 2016-11-04 | Movie | Main timeline | Essential | Story link | 115 min | 115 | no |
| 6 | Guardians of the Galaxy Vol. 2 | 2017-05-05 | Movie | Main timeline | Essential | Lead character | 136 min | 136 | no |
| 7 | Spider-Man: Homecoming | 2017-07-07 | Movie | Main timeline | Essential | Co-star | 133 min | 133 | no |
| 8 | Thor: Ragnarok | 2017-11-03 | Movie | Main timeline | Essential | Story link | 130 min | 130 | no |
| 9 | Black Panther | 2018-02-16 | Movie | Main timeline | Essential | Co-star | 134 min | 134 | no |

- **1. The Avengers**
  - Reason: "The first glimpse of Thanos, and the Tesseract."
  - Description: "Nick Fury brings the heroes together to stop Loki. First glimpse of Thanos."
  - Connection: "Also leads into Avengers: Age of Ultron"
  - Watch line: "Watch: Disney+ · other options"
- **2. Guardians of the Galaxy**
  - Reason: "Thanos, Gamora and the Guardians, who are central here."
  - Description: "Peter Quill and a band of outlaws protect an Infinity Stone. Meet Gamora and Nebula."
  - Connection: "Also leads into Guardians of the Galaxy Vol. 2"
  - Watch line: "Watch: Disney+ · other options"
- **3. Avengers: Age of Ultron**
  - Reason: "Vision, Wanda and the Mind Stone."
  - Description: "Tony's AI Ultron turns on the team. Wanda and Vision arrive."
  - Connection: "Also leads into Captain America: Civil War, Thor: Ragnarok"
  - Watch line: "Watch: Disney+ · other options"
- **4. Captain America: Civil War**
  - Reason: "Where the Avengers stand when this starts comes from here."
  - Description: "The Avengers split over government control. Black Panther and Spider-Man debut."
  - Connection: "Also leads into Black Panther, Spider-Man: Homecoming"
  - Watch line: "Watch: Disney+ · other options"
- **5. Doctor Strange**
  - Reason: "Doctor Strange and the Time Stone."
  - Description: "A surgeon learns magic. Introduces the Time Stone and the multiverse."
  - Connection: "Also leads into Thor: Ragnarok"
  - Watch line: "Watch: Disney+ · other options"
- **6. Guardians of the Galaxy Vol. 2**
  - Reason: "Gamora and Nebula's bond, and more of the Guardians."
  - Description: "Quill meets his father. Gamora and Nebula face their past."
  - Watch line: "Watch: Disney+ · other options"
- **7. Spider-Man: Homecoming**
  - Reason: "Peter's bond with Tony."
  - Description: "Peter Parker juggles high school, Tony's mentoring and the Vulture."
  - Watch line: "Watch: Disney+ or Netflix · other options"
- **8. Thor: Ragnarok**
  - Reason: "Picks up right after this one ends."
  - Description: "Thor and Hulk fight their way off a junk planet to save Asgard."
  - Watch line: "Watch: Disney+ · other options"
- **9. Black Panther**
  - Reason: "Wakanda becomes a key location."
  - Description: "T'Challa becomes king of Wakanda. Meet Shuri and M'Baku."
  - Watch line: "Watch: Disney+ · other options"

**State: after marking first two movies and hiding seen**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen on, key episodes only off, seen: av, gotg
- Counter: "7 left to watch, of 9 recommended" · Progress: "Watched 2 of 9" (bar 22.2222%) · Time left shown: "About 16 hours"
- Totals (derived from catalog runtimes): 9 titles on the list, 7 cards displayed, 7 not yet seen; list runtime 1200 min (20.0 h), remaining 936 min (15.6 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Avengers: Infinity War, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (14 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-71-2-after-marking-first-two-movies-and-hiding-seen.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 3 | Avengers: Age of Ultron | 2015-05-01 | Movie | Main timeline | Essential | Lead character | 141 min | 141 | no |
| 4 | Captain America: Civil War | 2016-05-06 | Movie | Main timeline | Essential | Story link | 147 min | 147 | no |
| 5 | Doctor Strange | 2016-11-04 | Movie | Main timeline | Essential | Story link | 115 min | 115 | no |
| 6 | Guardians of the Galaxy Vol. 2 | 2017-05-05 | Movie | Main timeline | Essential | Lead character | 136 min | 136 | no |
| 7 | Spider-Man: Homecoming | 2017-07-07 | Movie | Main timeline | Essential | Co-star | 133 min | 133 | no |
| 8 | Thor: Ragnarok | 2017-11-03 | Movie | Main timeline | Essential | Story link | 130 min | 130 | no |
| 9 | Black Panther | 2018-02-16 | Movie | Main timeline | Essential | Co-star | 134 min | 134 | no |

- **3. Avengers: Age of Ultron**
  - Reason: "Vision, Wanda and the Mind Stone."
  - Description: "Tony's AI Ultron turns on the team. Wanda and Vision arrive."
  - Connection: "Also leads into Captain America: Civil War, Thor: Ragnarok"
  - Watch line: "Watch: Disney+ · other options"
- **4. Captain America: Civil War**
  - Reason: "Where the Avengers stand when this starts comes from here."
  - Description: "The Avengers split over government control. Black Panther and Spider-Man debut."
  - Connection: "Also leads into Black Panther, Spider-Man: Homecoming"
  - Watch line: "Watch: Disney+ · other options"
- **5. Doctor Strange**
  - Reason: "Doctor Strange and the Time Stone."
  - Description: "A surgeon learns magic. Introduces the Time Stone and the multiverse."
  - Connection: "Also leads into Thor: Ragnarok"
  - Watch line: "Watch: Disney+ · other options"
- **6. Guardians of the Galaxy Vol. 2**
  - Reason: "Gamora and Nebula's bond, and more of the Guardians."
  - Description: "Quill meets his father. Gamora and Nebula face their past."
  - Watch line: "Watch: Disney+ · other options"
- **7. Spider-Man: Homecoming**
  - Reason: "Peter's bond with Tony."
  - Description: "Peter Parker juggles high school, Tony's mentoring and the Vulture."
  - Watch line: "Watch: Disney+ or Netflix · other options"
- **8. Thor: Ragnarok**
  - Reason: "Picks up right after this one ends."
  - Description: "Thor and Hulk fight their way off a junk planet to save Asgard."
  - Watch line: "Watch: Disney+ · other options"
- **9. Black Panther**
  - Reason: "Wakanda becomes a key location."
  - Description: "T'Challa becomes king of Wakanda. Meet Shuri and M'Baku."
  - Watch line: "Watch: Disney+ · other options"

**Derived**

- Marked as watched: The Avengers (143 min, 143 min); Guardians of the Galaxy (121 min, 121 min)

### MW-72: Avengers: Endgame

- Category: D: Application functionality and data integrity
- Status: **Successfully executed**
- Actions: record "initial essentials" → seenTitle "Avengers: Infinity War" (marked: Avengers: Infinity War) → hide=true → record "essentials, Infinity War seen, hide on" → level=crash → record "crash course" → level=full → record "full context" → level=ess → record "back to essentials"
- Observed errors: none · Unsupported: none

**State: initial essentials**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "6 titles to watch first" · Progress: "Watched 0 of 6" (bar 0%) · Time left shown: "About 14 hours"
- Totals (derived from catalog runtimes): 6 titles on the list, 6 cards displayed, 6 not yet seen; list runtime 821 min (13.7 h), remaining 821 min (13.7 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Avengers: Endgame, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (19 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-72-1-initial-essentials.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Avengers | 2012-05-04 | Movie | Main timeline | Essential | Lead character | 143 min | 143 | no |
| 2 | Avengers: Age of Ultron | 2015-05-01 | Movie | Main timeline | Essential | Lead character | 141 min | 141 | no |
| 3 | Captain America: Civil War | 2016-05-06 | Movie | Main timeline | Essential | Lead character | 147 min | 147 | no |
| 4 | Avengers: Infinity War | 2018-04-27 | Movie | Main timeline | Essential | Story link | 149 min | 149 | no |
| 5 | Ant-Man and the Wasp | 2018-07-06 | Movie | Main timeline | Essential | Story link | 118 min | 118 | no |
| 6 | Captain Marvel | 2019-03-08 | Movie | Main timeline | Essential | Story link | 123 min | 123 | no |

- **1. The Avengers**
  - Reason: "A few big scenes lean on this film."
  - Description: "Nick Fury brings the heroes together to stop Loki. First glimpse of Thanos."
  - Connection: "Also leads into Avengers: Infinity War, Captain Marvel, Avengers: Age of Ultron"
  - Watch line: "Watch: Disney+ · other options"
- **2. Avengers: Age of Ultron**
  - Reason: "An earlier The Avengers story."
  - Description: "Tony's AI Ultron turns on the team. Wanda and Vision arrive."
  - Connection: "Also leads into Avengers: Infinity War, Captain America: Civil War"
  - Watch line: "Watch: Disney+ · other options"
- **3. Captain America: Civil War**
  - Reason: "An earlier The Avengers story."
  - Description: "The Avengers split over government control. Black Panther and Spider-Man debut."
  - Connection: "Also leads into Avengers: Infinity War, Ant-Man and the Wasp"
  - Watch line: "Watch: Disney+ · other options"
- **4. Avengers: Infinity War**
  - Reason: "This picks up right after Infinity War."
  - Description: "Thanos comes for every Infinity Stone."
  - Watch line: "Watch: Disney+ · other options"
- **5. Ant-Man and the Wasp**
  - Reason: "Its mid-credits scene leads straight into this."
  - Description: "Scott and Hope search the Quantum Realm for Janet. Meet Ghost."
  - Watch line: "Watch: Disney+ · other options"
- **6. Captain Marvel**
  - Reason: "Carol Danvers is introduced here."
  - Description: "Carol Danvers in the 1990s, with a young Nick Fury and the shape-shifting Skrulls."
  - Watch line: "Watch: Disney+ · other options"

**State: essentials, Infinity War seen, hide on**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen on, key episodes only off, seen: iw
- Counter: "5 left to watch, of 6 recommended" · Progress: "Watched 1 of 6" (bar 16.6667%) · Time left shown: "About 11 hours"
- Totals (derived from catalog runtimes): 6 titles on the list, 5 cards displayed, 5 not yet seen; list runtime 821 min (13.7 h), remaining 672 min (11.2 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Avengers: Endgame, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (19 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-72-2-essentials-Infinity-War-seen-hide-on.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Avengers | 2012-05-04 | Movie | Main timeline | Essential | Lead character | 143 min | 143 | no |
| 2 | Avengers: Age of Ultron | 2015-05-01 | Movie | Main timeline | Essential | Lead character | 141 min | 141 | no |
| 3 | Captain America: Civil War | 2016-05-06 | Movie | Main timeline | Essential | Lead character | 147 min | 147 | no |
| 5 | Ant-Man and the Wasp | 2018-07-06 | Movie | Main timeline | Essential | Story link | 118 min | 118 | no |
| 6 | Captain Marvel | 2019-03-08 | Movie | Main timeline | Essential | Story link | 123 min | 123 | no |

- **1. The Avengers**
  - Reason: "A few big scenes lean on this film."
  - Description: "Nick Fury brings the heroes together to stop Loki. First glimpse of Thanos."
  - Connection: "Also leads into Avengers: Infinity War, Captain Marvel, Avengers: Age of Ultron"
  - Watch line: "Watch: Disney+ · other options"
- **2. Avengers: Age of Ultron**
  - Reason: "An earlier The Avengers story."
  - Description: "Tony's AI Ultron turns on the team. Wanda and Vision arrive."
  - Connection: "Also leads into Avengers: Infinity War, Captain America: Civil War"
  - Watch line: "Watch: Disney+ · other options"
- **3. Captain America: Civil War**
  - Reason: "An earlier The Avengers story."
  - Description: "The Avengers split over government control. Black Panther and Spider-Man debut."
  - Connection: "Also leads into Avengers: Infinity War, Ant-Man and the Wasp"
  - Watch line: "Watch: Disney+ · other options"
- **5. Ant-Man and the Wasp**
  - Reason: "Its mid-credits scene leads straight into this."
  - Description: "Scott and Hope search the Quantum Realm for Janet. Meet Ghost."
  - Watch line: "Watch: Disney+ · other options"
- **6. Captain Marvel**
  - Reason: "Carol Danvers is introduced here."
  - Description: "Carol Danvers in the 1990s, with a young Nick Fury and the shape-shifting Skrulls."
  - Watch line: "Watch: Disney+ · other options"

**State: crash course**

- Settings: level crash, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen on, key episodes only off, seen: iw
- Counter: "0 left to watch, of 1 recommended" · Progress: "Watched 1 of 1" (bar 100%) · Time left shown: "Nothing left. You are ready."
- Totals (derived from catalog runtimes): 1 titles on the list, 0 cards displayed, 0 not yet seen; list runtime 149 min (2.5 h), remaining 0 min (0.0 h)
- Summary line: "Crash course. The fewest titles you need to follow Avengers: Endgame, in release order."
- Newcomer line: "New to Marvel? See full context (19 titles)"
- Warning: (none)
- Notice in list: "You have seen everything on this list. Enjoy the main event."
- Screenshot: `screenshots/MW-72-3-crash-course.png`

No titles displayed.

**State: full context**

- Settings: level full, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen on, key episodes only off, seen: iw
- Counter: "18 left to watch, of 19 recommended" · Progress: "Watched 1 of 19" (bar 5.26316%) · Time left shown: "About 38 hours"
- Totals (derived from catalog runtimes): 19 titles on the list, 18 cards displayed, 18 not yet seen; list runtime 2450 min (40.8 h), remaining 2301 min (38.4 h)
- Summary line: "Full context. 6 essential and 13 for wider history, crossovers and references. In release order."
- Warning: (none)
- Notice in list: "This is the wide view. Short on time? Essentials cuts it to 6 titles. Switch to essentials"
- Screenshot: `screenshots/MW-72-4-full-context.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Iron Man | 2008-05-02 | Movie | Main timeline | Context | Sets up an essential | 126 min | 126 | no |
| 2 | Thor | 2011-05-06 | Movie | Main timeline | Context | Sets up an essential | 115 min | 115 | no |
| 3 | Captain America: The First Avenger | 2011-07-22 | Movie | Main timeline | Context | Sets up an essential | 124 min | 124 | no |
| 4 | The Avengers | 2012-05-04 | Movie | Main timeline | Essential | Lead character | 143 min | 143 | no |
| 5 | Iron Man 3 | 2013-05-03 | Movie | Main timeline | Context | Extra context | 130 min | 130 | no |
| 6 | Thor: The Dark World | 2013-11-08 | Movie | Main timeline | Context | Extra context | 112 min | 112 | no |
| 7 | Captain America: The Winter Soldier | 2014-04-04 | Movie | Main timeline | Context | Extra context | 136 min | 136 | no |
| 8 | Guardians of the Galaxy | 2014-08-01 | Movie | Main timeline | Context | Extra context | 121 min | 121 | no |
| 9 | Avengers: Age of Ultron | 2015-05-01 | Movie | Main timeline | Essential | Lead character | 141 min | 141 | no |
| 10 | Ant-Man | 2015-07-17 | Movie | Main timeline | Context | Sets up an essential | 117 min | 117 | no |
| 11 | Captain America: Civil War | 2016-05-06 | Movie | Main timeline | Essential | Lead character | 147 min | 147 | no |
| 12 | Doctor Strange | 2016-11-04 | Movie | Main timeline | Context | Sets up an essential | 115 min | 115 | no |
| 13 | Guardians of the Galaxy Vol. 2 | 2017-05-05 | Movie | Main timeline | Context | Extra context | 136 min | 136 | no |
| 14 | Spider-Man: Homecoming | 2017-07-07 | Movie | Main timeline | Context | Extra context | 133 min | 133 | no |
| 15 | Thor: Ragnarok | 2017-11-03 | Movie | Main timeline | Context | Sets up an essential | 130 min | 130 | no |
| 16 | Black Panther | 2018-02-16 | Movie | Main timeline | Context | Extra context | 134 min | 134 | no |
| 18 | Ant-Man and the Wasp | 2018-07-06 | Movie | Main timeline | Essential | Story link | 118 min | 118 | no |
| 19 | Captain Marvel | 2019-03-08 | Movie | Main timeline | Essential | Story link | 123 min | 123 | no |

- **1. Iron Man**
  - Reason: "Sets up The Avengers."
  - Description: "Tony Stark builds a suit of armor and becomes Iron Man."
  - Connection: "Also leads into The Avengers, Iron Man 3"
  - Watch line: "Watch: Disney+ · other options"
- **2. Thor**
  - Reason: "Sets up The Avengers."
  - Description: "Thor is banished to Earth. Meet Loki, Odin and Asgard."
  - Connection: "Also leads into The Avengers, Thor: The Dark World, Thor: Ragnarok"
  - Watch line: "Watch: Disney+ · other options"
- **3. Captain America: The First Avenger**
  - Reason: "Sets up The Avengers."
  - Description: "Steve Rogers becomes the first Avenger in World War II. Meet Bucky, Peggy Carter and Hydra."
  - Connection: "Also leads into The Avengers, Captain America: The Winter Soldier"
  - Watch line: "Watch: Disney+ · other options"
- **4. The Avengers**
  - Reason: "A few big scenes lean on this film."
  - Description: "Nick Fury brings the heroes together to stop Loki. First glimpse of Thanos."
  - Connection: "Also leads into Avengers: Infinity War, Captain Marvel, Avengers: Age of Ultron and 3 more"
  - Watch line: "Watch: Disney+ · other options"
- **5. Iron Man 3**
  - Reason: "Tony and Pepper's life together."
  - Description: "Tony struggles after the Battle of New York and faces the Mandarin."
  - Connection: "Also leads into Avengers: Age of Ultron"
  - Watch line: "Watch: Disney+ · other options"
- **6. Thor: The Dark World**
  - Reason: "A few scenes lean on this film."
  - Description: "Thor and Loki against the Dark Elves and the Aether, an Infinity Stone."
  - Connection: "Also leads into Avengers: Infinity War, Avengers: Age of Ultron, Thor: Ragnarok"
  - Watch line: "Watch: Disney+ · other options"
- **7. Captain America: The Winter Soldier**
  - Reason: "Steve and Bucky's story."
  - Description: "Steve uncovers a conspiracy inside S.H.I.E.L.D. Sam Wilson joins him."
  - Connection: "Also leads into Avengers: Age of Ultron, Captain America: Civil War"
  - Watch line: "Watch: Disney+ · other options"
- **8. Guardians of the Galaxy**
  - Reason: "A few scenes lean on this film."
  - Description: "Peter Quill and a band of outlaws protect an Infinity Stone. Meet Gamora and Nebula."
  - Connection: "Also leads into Avengers: Infinity War, Guardians of the Galaxy Vol. 2"
  - Watch line: "Watch: Disney+ · other options"
- **9. Avengers: Age of Ultron**
  - Reason: "An earlier The Avengers story."
  - Description: "Tony's AI Ultron turns on the team. Wanda and Vision arrive."
  - Connection: "Also leads into Avengers: Infinity War, Captain America: Civil War, Thor: Ragnarok and 1 more"
  - Watch line: "Watch: Disney+ · other options"
- **10. Ant-Man**
  - Reason: "Sets up Ant-Man and the Wasp."
  - Description: "Scott Lang takes on the shrinking suit. Introduces the Quantum Realm."
  - Connection: "Also leads into Ant-Man and the Wasp, Captain America: Civil War"
  - Watch line: "Watch: Disney+ · other options"
- **11. Captain America: Civil War**
  - Reason: "An earlier The Avengers story."
  - Description: "The Avengers split over government control. Black Panther and Spider-Man debut."
  - Connection: "Also leads into Avengers: Infinity War, Ant-Man and the Wasp, Spider-Man: Homecoming and 1 more"
  - Watch line: "Watch: Disney+ · other options"
- **12. Doctor Strange**
  - Reason: "Sets up Avengers: Infinity War."
  - Description: "A surgeon learns magic. Introduces the Time Stone and the multiverse."
  - Connection: "Also leads into Avengers: Infinity War, Thor: Ragnarok"
  - Watch line: "Watch: Disney+ · other options"
- **13. Guardians of the Galaxy Vol. 2**
  - Reason: "Nebula and the Guardians' story."
  - Description: "Quill meets his father. Gamora and Nebula face their past."
  - Connection: "Also leads into Avengers: Infinity War"
  - Watch line: "Watch: Disney+ · other options"
- **14. Spider-Man: Homecoming**
  - Reason: "Peter's bond with Tony."
  - Description: "Peter Parker juggles high school, Tony's mentoring and the Vulture."
  - Connection: "Also leads into Avengers: Infinity War"
  - Watch line: "Watch: Disney+ or Netflix · other options"
- **15. Thor: Ragnarok**
  - Reason: "Sets up Avengers: Infinity War."
  - Description: "Thor and Hulk fight their way off a junk planet to save Asgard."
  - Connection: "Also leads into Avengers: Infinity War"
  - Watch line: "Watch: Disney+ · other options"
- **16. Black Panther**
  - Reason: "Wakanda and T'Challa."
  - Description: "T'Challa becomes king of Wakanda. Meet Shuri and M'Baku."
  - Connection: "Also leads into Avengers: Infinity War"
  - Watch line: "Watch: Disney+ · other options"
- **18. Ant-Man and the Wasp**
  - Reason: "Its mid-credits scene leads straight into this."
  - Description: "Scott and Hope search the Quantum Realm for Janet. Meet Ghost."
  - Watch line: "Watch: Disney+ · other options"
- **19. Captain Marvel**
  - Reason: "Carol Danvers is introduced here."
  - Description: "Carol Danvers in the 1990s, with a young Nick Fury and the shape-shifting Skrulls."
  - Watch line: "Watch: Disney+ · other options"

**State: back to essentials**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen on, key episodes only off, seen: iw
- Counter: "5 left to watch, of 6 recommended" · Progress: "Watched 1 of 6" (bar 16.6667%) · Time left shown: "About 11 hours"
- Totals (derived from catalog runtimes): 6 titles on the list, 5 cards displayed, 5 not yet seen; list runtime 821 min (13.7 h), remaining 672 min (11.2 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Avengers: Endgame, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (19 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-72-5-back-to-essentials.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | The Avengers | 2012-05-04 | Movie | Main timeline | Essential | Lead character | 143 min | 143 | no |
| 2 | Avengers: Age of Ultron | 2015-05-01 | Movie | Main timeline | Essential | Lead character | 141 min | 141 | no |
| 3 | Captain America: Civil War | 2016-05-06 | Movie | Main timeline | Essential | Lead character | 147 min | 147 | no |
| 5 | Ant-Man and the Wasp | 2018-07-06 | Movie | Main timeline | Essential | Story link | 118 min | 118 | no |
| 6 | Captain Marvel | 2019-03-08 | Movie | Main timeline | Essential | Story link | 123 min | 123 | no |

- **1. The Avengers**
  - Reason: "A few big scenes lean on this film."
  - Description: "Nick Fury brings the heroes together to stop Loki. First glimpse of Thanos."
  - Connection: "Also leads into Avengers: Infinity War, Captain Marvel, Avengers: Age of Ultron"
  - Watch line: "Watch: Disney+ · other options"
- **2. Avengers: Age of Ultron**
  - Reason: "An earlier The Avengers story."
  - Description: "Tony's AI Ultron turns on the team. Wanda and Vision arrive."
  - Connection: "Also leads into Avengers: Infinity War, Captain America: Civil War"
  - Watch line: "Watch: Disney+ · other options"
- **3. Captain America: Civil War**
  - Reason: "An earlier The Avengers story."
  - Description: "The Avengers split over government control. Black Panther and Spider-Man debut."
  - Connection: "Also leads into Avengers: Infinity War, Ant-Man and the Wasp"
  - Watch line: "Watch: Disney+ · other options"
- **5. Ant-Man and the Wasp**
  - Reason: "Its mid-credits scene leads straight into this."
  - Description: "Scott and Hope search the Quantum Realm for Janet. Meet Ghost."
  - Watch line: "Watch: Disney+ · other options"
- **6. Captain Marvel**
  - Reason: "Carol Danvers is introduced here."
  - Description: "Carol Danvers in the 1990s, with a young Nick Fury and the shape-shifting Skrulls."
  - Watch line: "Watch: Disney+ · other options"

**Derived**

- initial essentials: Infinity War in saved seen list: no; Infinity War card displayed: yes; progress "Watched 0 of 6"; time left "About 14 hours"
- essentials, Infinity War seen, hide on: Infinity War in saved seen list: yes; Infinity War card displayed: no; progress "Watched 1 of 6"; time left "About 11 hours"
- crash course: Infinity War in saved seen list: yes; Infinity War card displayed: no; progress "Watched 1 of 1"; time left "Nothing left. You are ready."
- full context: Infinity War in saved seen list: yes; Infinity War card displayed: no; progress "Watched 1 of 19"; time left "About 38 hours"
- back to essentials: Infinity War in saved seen list: yes; Infinity War card displayed: no; progress "Watched 1 of 6"; time left "About 11 hours"

### MW-73: Doctor Strange in the Multiverse of Madness

- Category: D: Application functionality and data integrity
- Status: **Successfully executed**
- Actions: record "key episodes off" → key=true → record "key episodes on" → key=false → record "key episodes off again"
- Observed errors: none · Unsupported: none

**State: key episodes off**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "4 titles to watch first" · Progress: "Watched 0 of 4" (bar 0%) · Time left shown: "About 14 hours"
- Totals (derived from catalog runtimes): 4 titles on the list, 4 cards displayed, 4 not yet seen; list runtime 817 min (13.6 h), remaining 817 min (13.6 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Doctor Strange in the Multiverse of Madness, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (16 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-73-1-key-episodes-off.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Doctor Strange | 2016-11-04 | Movie | Main timeline | Essential | Story link | 115 min | 115 | no |
| 2 | Avengers: Infinity War | 2018-04-27 | Movie | Main timeline | Essential | Recent arc | 149 min | 149 | no |
| 3 | WandaVision | 2021-01-15 | Series | Main timeline | Essential | Story link | 9 episodes | 405 | no |
| 4 | Spider-Man: No Way Home | 2021-12-17 | Movie | Main timeline | Essential | Recent arc | 148 min | 148 | no |

- **1. Doctor Strange**
  - Reason: "Strange's own story continues."
  - Description: "A surgeon learns magic. Introduces the Time Stone and the multiverse."
  - Connection: "Also leads into Spider-Man: No Way Home, Avengers: Infinity War"
  - Watch line: "Watch: Disney+ · other options"
- **2. Avengers: Infinity War**
  - Reason: "Where Doctor Strange has been since their own last story."
  - Description: "Thanos comes for every Infinity Stone."
  - Connection: "Also leads into WandaVision"
  - Watch line: "Watch: Disney+ · other options"
- **3. WandaVision**
  - Reason: "Wanda's story continues straight from this show."
  - Description: "Wanda and Vision live a strange sitcom life in a small town."
  - Watch line: "Watch: Disney+ · other options"
  - Key episode data in catalog: no
- **4. Spider-Man: No Way Home**
  - Reason: "Strange's last adventure, and the multiverse trouble it starts."
  - Description: "With his identity exposed, Peter asks Doctor Strange for help, and other universes spill in."
  - Watch line: "Watch: Disney+ · other options"

**State: key episodes on**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only on, seen: none
- Counter: "4 titles to watch first" · Progress: "Watched 0 of 4" (bar 0%) · Time left shown: "About 14 hours"
- Totals (derived from catalog runtimes): 4 titles on the list, 4 cards displayed, 4 not yet seen; list runtime 817 min (13.6 h), remaining 817 min (13.6 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Doctor Strange in the Multiverse of Madness, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (16 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-73-2-key-episodes-on.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Doctor Strange | 2016-11-04 | Movie | Main timeline | Essential | Story link | 115 min | 115 | no |
| 2 | Avengers: Infinity War | 2018-04-27 | Movie | Main timeline | Essential | Recent arc | 149 min | 149 | no |
| 3 | WandaVision | 2021-01-15 | Series | Main timeline | Essential | Story link | 9 episodes | 405 | no |
| 4 | Spider-Man: No Way Home | 2021-12-17 | Movie | Main timeline | Essential | Recent arc | 148 min | 148 | no |

- **1. Doctor Strange**
  - Reason: "Strange's own story continues."
  - Description: "A surgeon learns magic. Introduces the Time Stone and the multiverse."
  - Connection: "Also leads into Spider-Man: No Way Home, Avengers: Infinity War"
  - Watch line: "Watch: Disney+ · other options"
- **2. Avengers: Infinity War**
  - Reason: "Where Doctor Strange has been since their own last story."
  - Description: "Thanos comes for every Infinity Stone."
  - Connection: "Also leads into WandaVision"
  - Watch line: "Watch: Disney+ · other options"
- **3. WandaVision**
  - Reason: "Wanda's story continues straight from this show."
  - Description: "Wanda and Vision live a strange sitcom life in a small town."
  - Watch line: "Watch: Disney+ · other options"
  - Key episode data in catalog: no
- **4. Spider-Man: No Way Home**
  - Reason: "Strange's last adventure, and the multiverse trouble it starts."
  - Description: "With his identity exposed, Peter asks Doctor Strange for help, and other universes spill in."
  - Watch line: "Watch: Disney+ · other options"

**State: key episodes off again**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "4 titles to watch first" · Progress: "Watched 0 of 4" (bar 0%) · Time left shown: "About 14 hours"
- Totals (derived from catalog runtimes): 4 titles on the list, 4 cards displayed, 4 not yet seen; list runtime 817 min (13.6 h), remaining 817 min (13.6 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Doctor Strange in the Multiverse of Madness, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (16 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-73-3-key-episodes-off-again.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Doctor Strange | 2016-11-04 | Movie | Main timeline | Essential | Story link | 115 min | 115 | no |
| 2 | Avengers: Infinity War | 2018-04-27 | Movie | Main timeline | Essential | Recent arc | 149 min | 149 | no |
| 3 | WandaVision | 2021-01-15 | Series | Main timeline | Essential | Story link | 9 episodes | 405 | no |
| 4 | Spider-Man: No Way Home | 2021-12-17 | Movie | Main timeline | Essential | Recent arc | 148 min | 148 | no |

- **1. Doctor Strange**
  - Reason: "Strange's own story continues."
  - Description: "A surgeon learns magic. Introduces the Time Stone and the multiverse."
  - Connection: "Also leads into Spider-Man: No Way Home, Avengers: Infinity War"
  - Watch line: "Watch: Disney+ · other options"
- **2. Avengers: Infinity War**
  - Reason: "Where Doctor Strange has been since their own last story."
  - Description: "Thanos comes for every Infinity Stone."
  - Connection: "Also leads into WandaVision"
  - Watch line: "Watch: Disney+ · other options"
- **3. WandaVision**
  - Reason: "Wanda's story continues straight from this show."
  - Description: "Wanda and Vision live a strange sitcom life in a small town."
  - Watch line: "Watch: Disney+ · other options"
  - Key episode data in catalog: no
- **4. Spider-Man: No Way Home**
  - Reason: "Strange's last adventure, and the multiverse trouble it starts."
  - Description: "With his identity exposed, Peter asks Doctor Strange for help, and other universes spill in."
  - Watch line: "Watch: Disney+ · other options"

**Derived**

- Runtime with key episodes off / on / off: 817 / 817 / 817 min. Time left shown: "About 14 hours" / "About 14 hours" / "About 14 hours".
- Series on the list and key episode data: WandaVision: not available

### MW-74: Ironheart

- Category: D: Application functionality and data integrity
- Status: **Successfully executed**
- Actions: level=crash → record "crash course" → level=ess → record "essentials" → level=full → record "full context"
- Observed errors: none · Unsupported: none

**State: crash course**

- Settings: level crash, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "1 title to watch first" · Progress: "Watched 0 of 1" (bar 0%) · Time left shown: "About 2.7 hours"
- Totals (derived from catalog runtimes): 1 titles on the list, 1 cards displayed, 1 not yet seen; list runtime 161 min (2.7 h), remaining 161 min (2.7 h)
- Summary line: "Crash course. The fewest titles you need to follow Ironheart, in release order."
- Newcomer line: "New to Marvel? See full context (2 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-74-1-crash-course.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Black Panther: Wakanda Forever | 2022-11-11 | Movie | Main timeline | Essential | Story link | 161 min | 161 | no |

- **1. Black Panther: Wakanda Forever**
  - Reason: "Riri Williams is introduced here."
  - Description: "Wakanda faces a new world power, Namor and Talokan."
  - Watch line: "Watch: Disney+ · other options"

**State: essentials**

- Settings: level ess, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "1 title to watch first" · Progress: "Watched 0 of 1" (bar 0%) · Time left shown: "About 2.7 hours"
- Totals (derived from catalog runtimes): 1 titles on the list, 1 cards displayed, 1 not yet seen; list runtime 161 min (2.7 h), remaining 161 min (2.7 h)
- Summary line: "Essentials. The story, the characters and what is at stake for Ironheart, without extra viewing. In release order. Each card says why."
- Newcomer line: "New to Marvel? See full context (2 titles)"
- Warning: (none)
- Screenshot: `screenshots/MW-74-2-essentials.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Black Panther: Wakanda Forever | 2022-11-11 | Movie | Main timeline | Essential | Story link | 161 min | 161 | no |

- **1. Black Panther: Wakanda Forever**
  - Reason: "Riri Williams is introduced here."
  - Description: "Wakanda faces a new world power, Namor and Talokan."
  - Watch line: "Watch: Disney+ · other options"

**State: full context**

- Settings: level full, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "2 titles to watch first" · Progress: "Watched 0 of 2" (bar 0%) · Time left shown: "About 4.9 hours"
- Totals (derived from catalog runtimes): 2 titles on the list, 2 cards displayed, 2 not yet seen; list runtime 295 min (4.9 h), remaining 295 min (4.9 h)
- Summary line: "Full context. 1 essential and 1 for wider history, crossovers and references. In release order."
- Warning: (none)
- Screenshot: `screenshots/MW-74-3-full-context.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Black Panther | 2018-02-16 | Movie | Main timeline | Context | Sets up an essential | 134 min | 134 | no |
| 2 | Black Panther: Wakanda Forever | 2022-11-11 | Movie | Main timeline | Essential | Story link | 161 min | 161 | no |

- **1. Black Panther**
  - Reason: "Sets up Black Panther: Wakanda Forever."
  - Description: "T'Challa becomes king of Wakanda. Meet Shuri and M'Baku."
  - Connection: "Also leads into Black Panther: Wakanda Forever"
  - Watch line: "Watch: Disney+ · other options"
- **2. Black Panther: Wakanda Forever**
  - Reason: "Riri Williams is introduced here."
  - Description: "Wakanda faces a new world power, Namor and Talokan."
  - Watch line: "Watch: Disney+ · other options"

**Derived comparison**

- Derived, Crash course → Essentials: added none; removed none; displayed count 1 → 1; list runtime 161 → 161 min.
- Derived, Essentials → Full context: added Black Panther; removed none; displayed count 1 → 2; list runtime 161 → 295 min.
- Derived, Crash course → Full context: added Black Panther; removed none; displayed count 1 → 2; list runtime 161 → 295 min.

**Derived integrity checks**

- crash course: duplicates 0; target listed no; titles released after the target (2025-06-24): none; ids not in catalog: none; release dates: Black Panther: Wakanda Forever 2022-11-11; count 1; runtime 161 min
- essentials: duplicates 0; target listed no; titles released after the target (2025-06-24): none; ids not in catalog: none; release dates: Black Panther: Wakanda Forever 2022-11-11; count 1; runtime 161 min
- full context: duplicates 0; target listed no; titles released after the target (2025-06-24): none; ids not in catalog: none; release dates: Black Panther 2018-02-16; Black Panther: Wakanda Forever 2022-11-11; count 2; runtime 295 min

### MW-75: Captain America: The Winter Soldier

- Category: E: Spoiler prevention
- Status: **Successfully executed**
- Actions: record "full context"
- Observed errors: none · Unsupported: none

**State: full context**

- Settings: level full, order rel, TV and specials on, Sony/Fox/Netflix on, hide seen off, key episodes only off, seen: none
- Counter: "5 titles to watch first" · Progress: "Watched 0 of 5" (bar 0%) · Time left shown: "About 11 hours"
- Totals (derived from catalog runtimes): 5 titles on the list, 5 cards displayed, 5 not yet seen; list runtime 632 min (10.5 h), remaining 632 min (10.5 h)
- Summary line: "Full context. 2 essential and 3 for wider history, crossovers and references. In release order."
- Warning: (none)
- Screenshot: `screenshots/MW-75-1-full-context.png`

| # | Title | Released | Type | Universe | Class | Basis | Runtime shown | Minutes | Seen |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Iron Man | 2008-05-02 | Movie | Main timeline | Context | Sets up an essential | 126 min | 126 | no |
| 2 | Iron Man 2 | 2010-05-07 | Movie | Main timeline | Context | Extra context | 124 min | 124 | no |
| 3 | Thor | 2011-05-06 | Movie | Main timeline | Context | Sets up an essential | 115 min | 115 | no |
| 4 | Captain America: The First Avenger | 2011-07-22 | Movie | Main timeline | Essential | Story link | 124 min | 124 | no |
| 5 | The Avengers | 2012-05-04 | Movie | Main timeline | Essential | Story link | 143 min | 143 | no |

- **1. Iron Man**
  - Reason: "Sets up The Avengers."
  - Description: "Tony Stark builds a suit of armor and becomes Iron Man."
  - Connection: "Also leads into The Avengers, Iron Man 2"
  - Watch line: "Watch: Disney+ · other options"
- **2. Iron Man 2**
  - Reason: "Black Widow's first appearance."
  - Description: "Tony under pressure. Introduces Black Widow and War Machine."
  - Connection: "Also leads into The Avengers"
  - Watch line: "Watch: Disney+ · other options"
- **3. Thor**
  - Reason: "Sets up The Avengers."
  - Description: "Thor is banished to Earth. Meet Loki, Odin and Asgard."
  - Connection: "Also leads into The Avengers"
  - Watch line: "Watch: Disney+ · other options"
- **4. Captain America: The First Avenger**
  - Reason: "Steve's past with Bucky, Peggy and Hydra comes back in a big way."
  - Description: "Steve Rogers becomes the first Avenger in World War II. Meet Bucky, Peggy Carter and Hydra."
  - Connection: "Also leads into The Avengers"
  - Watch line: "Watch: Disney+ · other options"
- **5. The Avengers**
  - Reason: "Steve and Natasha team up after this, working for S.H.I.E.L.D."
  - Description: "Nick Fury brings the heroes together to stop Loki. First glimpse of Thanos."
  - Watch line: "Watch: Disney+ · other options"

- Target card: "★ / Captain America: The Winter Soldier / 2014 / Movie / Your goal / Steve uncovers a conspiracy inside S.H.I.E.L.D. Sam Wilson joins him. / Watch: Disney+ · other options"


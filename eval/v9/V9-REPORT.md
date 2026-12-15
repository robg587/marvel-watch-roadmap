# Engine v9 vs v8

**Status.** v9 is on the `engine/v9` branch. It is **not** live. The claude.ai beta and the public site still run v8 (interface 8.3.1). Merging is your call.

**Scope.** Only changes 1 and 2 from ENGINE-V9-PLAN.md: continuity lines, and an own-story rule that respects them. No cast changes, no new titles, no reference answers touched, no rule written for one title.

## What changed in the engine

Each title can carry a continuity line. A character's earlier film only counts as "their own story" (and as a "recent arc") if the target can see that film's line.

| Line | Titles | Can see |
|---|---|---|
| foxPre | X-Men: First Class | nothing else |
| foxA (original timeline) | X-Men, X2, The Last Stand, Origins: Wolverine, The Wolverine | foxPre |
| foxBridge | Days of Future Past | foxA, foxPre |
| foxB (revised timeline) | Apocalypse, Dark Phoenix | foxBridge, foxPre |

- Only resets that happen on screen are marked. Days of Future Past rewrites the timeline in the film itself. Logan's place is disputed, so it has no line and isn't limited.
- Written story links still cross lines. That's why Days of Future Past keeps both timelines (R03 MW-43 needs that).
- Titles the rule leaves out aren't lost. In Full context they come back as "Other timeline" with a reason, for example "From the earlier timeline. Helpful background, not needed."
- Spider-Man and the Fantastic Four were already split by character (Raimi, Amazing, MCU; 2005 vs 2025), so they didn't need lines.
- `src/engine.js` gains about 15 lines. Crash course is unchanged, because it uses written links only.

## Every list that changed

Of 2,280 lists (95 titles, 3 levels, 2 orders, TV on or off, other studios on or off), 48 changed. All are for three targets.

| Target | Level | v8 | v9 | Reason |
|---|---|---|---|---|
| X-Men: First Class | Essentials | X-Men, X2, The Last Stand | nothing | It's a prequel. Those films are set after it |
| X-Men: First Class | Full context | same three as essential | same three as context, "Made earlier but set later" | Same |
| X-Men: Apocalypse | Essentials | X-Men, X2, The Last Stand, First Class, Days of Future Past | First Class, Days of Future Past | The original trilogy's events were undone |
| X-Men: Apocalypse | Full context | all five essential | the trilogy as context, "From the earlier timeline" | Same |
| Dark Phoenix | Essentials | X-Men, X2, The Last Stand, First Class, Days of Future Past, Apocalypse | First Class, Days of Future Past, Apocalypse | Same |
| Dark Phoenix | Full context | all six essential | the trilogy as context | Same |

With other studios turned off, these Fox targets show an empty list either way. The engine then lists the trilogy as "background" through the written link from Days of Future Past to The Last Stand. Since 8.2.0 the app shows background titles only if the viewer asks.

Saving: about 5 hours 42 minutes off each of the Apocalypse and Dark Phoenix essentials, and about 5 hours 30 minutes off First Class.

## Results

| Check | v8 | v9 | Notes |
|---|---|---|---|
| R03, 44 list cases (engine scorer) | 42 / 44 | 42 / 44 | Same two misses (MW-06, MW-35). R03 was seen during development |
| R03 overall, with 6 behavior cases | 48 / 50 | 48 / 50, behavior part not rerun | The 6 behavior targets (Winter Soldier, Multiverse of Madness, No Way Home, Doomsday, Secret Wars) have the same lists in v8 and v9, and the 2,280-list diff confirms it |
| **R04 list cases (regression, not blind)** | 13 / 16, 6 extra, 1 missing | **15 / 16, 0 extra, 1 missing** | My rescoring with the evaluator's frozen key. It reproduces the evaluator's v8 numbers exactly (20 right, 6 extra, 1 missing) |
| R04 behavior cases | 7 / 9 (evaluator) | 8 or 9 / 9 (my reading) | MW-73 now shows the note. MW-70 no longer grows the list and shows the warning, but Ant-Man and the Wasp was never in it (that's MW-58). Not scored by the evaluator |
| R04 still failing | | MW-58 Thunderbolts* misses Ant-Man and the Wasp | Waits on the cast review (B2, B3). Not fixed with a one-off edit |
| C01, our 20 list cases | 18 / 20, 5.7 h unneeded | 19 / 20, 0 h unneeded | Same cases, method and tier mapping. Competitor captures from the same day (15 Dec) reused |
| C01, R04-based cases only | ours 6/8, Loom 7/8, Companion 4/5 | ours 7/8, Loom 7/8, Companion 4/5 | With all tiers, Loom is 8/8 and Companion 5/5 |
| Acceptance checks for B1 and B4 | | 50 / 50 | eval/v9/acceptance.js |
| App checks | 1,915 | 1,915 | tests.js |
| Beta regression | | 34 / 34 | Lists equal v8 except the 48 reviewed ones |
| Public site | | 52 / 52 | tests-public.js |
| Phones (6 sizes) | | No overflow, no errors | eval/v9/mobile/results.json |

## How to read this

- **R04 is no longer a fair test.** Its two continuity failures are why v9 exists. 15 of 16 is a regression result. Only a new blind set (R05) can say whether v9 is better in general.
- **One rule, one franchise.** The gain all comes from the X-Men reset. The rule is general, but it has only been needed once in this catalog.
- **The risk is a missed title across a reset.** Nothing in R03, R04 or C01 shows that, and written links still cross lines. R05 should include resets and recasts on purpose.
- **C01 doesn't make us "more accurate".** On the R04-based cases we now tie Loom's default view, and Loom's full view still scores higher. On my own R03 references we do better, but I wrote those.

## Files

- `lists-v8.json`, `lists-v9.json`: all 2,280 lists from each engine. `dump-lists.js` makes them.
- `run-R03-v9.json`, `run-v8-recheck.json`: R03 engine scores.
- `r04-key-extract.json`: the R04 key copied from the evaluator's workbook, unedited. `score-r04.js`, `run-R04-v8.json`, `run-R04-v9.json`.
- `r04-behavior-v9/`: the nine R04 behavior cases rerun with the original blind runner on the v9 build, with screenshots and a manifest.
- `c01-rerun/`: C01 rescored with our v9 outputs. Competitor files are copies of the frozen C01 ones.
- `acceptance.js`, `mobile/`.

Nothing in `eval/benchmark`, `eval/r04`, `eval/r04-independent` or `eval/c01-competitive` was changed.
